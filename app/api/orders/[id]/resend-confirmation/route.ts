// File: app/api/orders/[id]/resend-confirmation/route.ts
// Owner: Customers   Stories: C2
// POST /api/orders/[id]/resend-confirmation sends a paid order's confirmation again.

import { getCurrentUser } from "@/lib/auth";
import { EmailUnavailableError, sendOrderConfirmation } from "@/lib/integrations/email";
import { sql } from "@/lib/db";
import { orderIdSchema } from "@/lib/schemas/customers";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Not logged in" }, { status: 401 });

  const { id } = await params;
  const parsedId = orderIdSchema.safeParse(id);
  if (!parsedId.success) return Response.json({ error: "Invalid order id" }, { status: 400 });
  const orderId = parsedId.data;

  const [order] = await sql<{ id: number }[]>`
    select id from orders
    where id = ${orderId} and user_id = ${user.id} and status = ${"paid"}
  `;
  if (!order) return Response.json({ error: "Order not found" }, { status: 404 });

  const [reservation] = await sql<{ reserved_at: string }[]>`
    update orders
    set confirmation_attempted_at = now()
    where id = ${orderId}
      and user_id = ${user.id}
      and status = ${"paid"}
      and (
        confirmation_attempted_at is null
        or confirmation_attempted_at < now() - interval '1 minute'
      )
    returning confirmation_attempted_at::text as reserved_at
  `;

  if (!reservation) {
    const [existing] = await sql<{ retry_after_seconds: number }[]>`
      select greatest(
        1,
        ceil(extract(epoch from (confirmation_attempted_at + interval '1 minute' - now())))
      )::integer as retry_after_seconds
      from orders
      where id = ${orderId} and user_id = ${user.id} and status = ${"paid"}
    `;
    if (!existing) return Response.json({ error: "Order not found" }, { status: 404 });
    return Response.json(
      { retryAfterSeconds: existing.retry_after_seconds },
      { status: 429 },
    );
  }

  try {
    await sendOrderConfirmation(orderId, "resend");
  } catch (error) {
    if (!(error instanceof EmailUnavailableError)) throw error;

    console.error(error);
    if (error.outcome === "rejected") {
      await sql`
        update orders
        set confirmation_attempted_at = null
        where id = ${orderId}
          and user_id = ${user.id}
          and confirmation_attempted_at = ${reservation.reserved_at}::timestamptz
      `;
    }

    return Response.json({ error: "Could not send the confirmation email" }, { status: 502 });
  }

  const [sent] = await sql<{ confirmation_sent_at: Date | null }[]>`
    select confirmation_sent_at from orders
    where id = ${orderId} and user_id = ${user.id}
  `;
  if (!sent?.confirmation_sent_at) {
    throw new Error("The confirmation email was accepted but its sent time was not recorded");
  }

  return Response.json({ sentAt: sent.confirmation_sent_at.toISOString() });
}
