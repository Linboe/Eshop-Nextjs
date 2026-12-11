"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CheckoutSteps from "@/components/CheckoutSteps";
import ProductImage from "@/components/ProductImage";
import { formatPrice } from "@/lib/format";
import { useCartProducts } from "@/lib/useCartProducts";

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block text-sm">
      {label}
      {children}
      {error && <span className="-mt-3 mb-4 block text-sm text-red-700 dark:text-red-300">{error}</span>}
    </label>
  );
}

type Delivery = { fullName: string; address: string; postcode: string; city: string };

export default function CheckoutForm({
  initialDelivery = { fullName: "", address: "", postcode: "", city: "" },
  saved = false,
}: {
  initialDelivery?: Delivery;
  saved?: boolean;
}) {
  const router = useRouter();
  const { cart, lines, total, loading } = useCartProducts();

  // Step 1 is the delivery details, step 2 is the payment.
  const [step, setStep] = useState<1 | 2>(1);
  const [delivery, setDelivery] = useState<Delivery>(initialDelivery);
  const [error, setError] = useState("");
  const [paying, setPaying] = useState(false);

  const changeDelivery = (key: keyof typeof delivery) => (event: React.ChangeEvent<HTMLInputElement>) =>
    setDelivery({ ...delivery, [key]: event.target.value });

  function goToPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const allFilled = Object.values(delivery).every((value) => value.trim() !== "");
    if (!allFilled) {
      setError("Please fill in all fields");
      return;
    }
    setError("");
    setStep(2);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function pay(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setPaying(true);

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...delivery,
        items: cart, // only ids and quantities. The server finds the prices itself.
      }),
    });

    if (res.status === 201) {
      const data: { url?: string } = await res.json();
      if (data.url) {
        window.location.assign(data.url);
        return;
      }
    }

    if (res.status === 401) {
      router.push("/login?next=/checkout");
      return;
    }

    const data = await res.json().catch(() => null);
    setError(data?.error ?? "Something went wrong");
    setPaying(false);
  }

  if (cart.length === 0) {
    return (
      <div className="panel text-center">
        <p className="text-lg">Your cart is empty</p>
        <Link href="/products" className="btn mt-6">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div>
      <CheckoutSteps step={step} />

      <div className="grid items-start gap-8 lg:grid-cols-[1.3fr_1fr]">
        {step === 1 ? (
          <form key="delivery" id="delivery-form" onSubmit={goToPayment} className="panel anim-up">
            <p className="label-small mb-2">Your details</p>
            <p className="mb-5 text-sm text-muted">
              {saved
                ? "We filled in the details from your last order. Change them if you need to."
                : "We save your details, so next time the checkout is already filled in."}
            </p>
            <Field label="Full name">
              <input value={delivery.fullName} onChange={changeDelivery("fullName")} type="text" className="input" />
            </Field>
            <Field label="Address">
              <input value={delivery.address} onChange={changeDelivery("address")} type="text" className="input" />
            </Field>
            <div className="grid gap-x-4 sm:grid-cols-[1fr_2fr]">
              <Field label="Postcode">
                <input value={delivery.postcode} onChange={changeDelivery("postcode")} type="text" className="input" />
              </Field>
              <Field label="City">
                <input value={delivery.city} onChange={changeDelivery("city")} type="text" className="input" />
              </Field>
            </div>
            {error && <p className="text-sm text-red-700 dark:text-red-300">{error}</p>}
          </form>
        ) : (
          <div key="payment" className="anim-up space-y-6">
            <form id="payment-form" onSubmit={pay} className="panel">
              <div className="mb-6 flex items-start justify-between gap-4">
                <div>
                  <p className="label-small mb-2">Payment</p>
                  <p className="text-sm text-muted">
                    {`${delivery.fullName}, ${delivery.address}, ${delivery.postcode} ${delivery.city}`}
                  </p>
                </div>
                <button type="button" onClick={() => setStep(1)} className="chip shrink-0">
                  Edit
                </button>
              </div>

              <p className="rounded-2xl bg-sand-dark px-4 py-3 text-sm text-muted">
                You pay on Stripe&apos;s page. If you cancel, your cart is kept.
              </p>
              {error && <p className="mt-4 text-sm text-red-700 dark:text-red-300">{error}</p>}
            </form>
          </div>
        )}

        <div className="panel">
          <p className="label-small mb-4">Your order</p>
          {loading ? (
            <p className="text-muted">Loading...</p>
          ) : (
            lines.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-4 border-t border-line py-4">
                <ProductImage product={product} className="h-16 w-16 shrink-0 rounded-2xl" />
                <div className="flex-1">
                  <div className="font-medium">{product.name}</div>
                  <div className="label-small">{`Quantity: ${quantity}`}</div>
                </div>
                <span className="font-medium">{formatPrice(product.price * quantity)}</span>
              </div>
            ))
          )}
          <div className="flex items-center justify-between border-t border-line py-6">
            <span className="label-small">Total</span>
            <span className="heading text-3xl">{formatPrice(total)}</span>
          </div>
          <button
            type="submit"
            form={step === 1 ? "delivery-form" : "payment-form"}
            disabled={paying || loading}
            className="btn w-full"
          >
            {paying ? (
              <>
                <span className="mr-3 h-4 w-4 animate-spin rounded-full border-2 border-cocoa/30 border-t-cocoa" />
                Processing payment...
              </>
            ) : step === 1 ? (
              "Continue to payment"
            ) : (
              `Pay ${formatPrice(total)}`
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
