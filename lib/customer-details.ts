// File: lib/customer-details.ts
// Owner: Users   Stories: U6
// The customer's saved delivery details ("Your details" in the checkout).
//
// - getSavedDetails(userId): the details from the last order, or the name from the profile for a first order
// - saveDetails(userId, delivery): called after an order is made, so the next checkout is filled in
// - Read and written on the server only, for the logged-in user's own profile

import { sql } from "@/lib/db";

export type Delivery = { fullName: string; address: string; postcode: string; city: string };

export async function getSavedDetails(userId: string): Promise<{ delivery: Delivery; saved: boolean }> {
  const [row] = await sql<
    { full_name: string | null; delivery_name: string | null; address: string | null; postcode: string | null; city: string | null }[]
  >`
    select full_name, delivery_name, address, postcode, city
    from public.profiles
    where id = ${userId}
  `;

  return {
    delivery: {
      fullName: row?.delivery_name ?? row?.full_name ?? "",
      address: row?.address ?? "",
      postcode: row?.postcode ?? "",
      city: row?.city ?? "",
    },
    saved: Boolean(row?.address),
  };
}

export async function saveDetails(userId: string, delivery: Delivery) {
  await sql`
    update public.profiles
    set delivery_name = ${delivery.fullName},
        address = ${delivery.address},
        postcode = ${delivery.postcode},
        city = ${delivery.city}
    where id = ${userId}
  `;
}
