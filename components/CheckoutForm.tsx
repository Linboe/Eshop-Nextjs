"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import CardPreview from "@/components/CardPreview";
import CheckoutSteps from "@/components/CheckoutSteps";
import ProductImage from "@/components/ProductImage";
import { clearCart } from "@/lib/cart";
import { checkCard, formatCardNumber, formatExpiry, type CardErrors } from "@/lib/card";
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

export default function CheckoutForm() {
  const router = useRouter();
  const { cart, lines, total, loading } = useCartProducts();

  // Step 1 is the delivery details, step 2 is the payment.
  const [step, setStep] = useState<1 | 2>(1);
  const [delivery, setDelivery] = useState({ fullName: "", address: "", postcode: "", city: "" });
  const [card, setCard] = useState({ number: "", name: "", expiry: "", cvc: "" });
  const [cardErrors, setCardErrors] = useState<CardErrors>({});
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

    const errors = checkCard(card);
    setCardErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setPaying(true);

    // This is a demo: we only pretend to process the payment.
    // The card details stay in this component. They are never sent to the server or saved.
    await new Promise((resolve) => setTimeout(resolve, 1200));

    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...delivery,
        items: cart, // only ids and quantities. The server finds the prices itself.
      }),
    });

    if (res.status === 201) {
      const data = await res.json();
      clearCart();
      router.push(`/orders/${data.id}`);
      router.refresh();
      return;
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
            <p className="label-small mb-4">Delivery details</p>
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
            <CardPreview number={card.number} name={card.name} expiry={card.expiry} />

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

              <Field label="Card number" error={cardErrors.number}>
                <input
                  value={card.number}
                  onChange={(event) => setCard({ ...card, number: formatCardNumber(event.target.value) })}
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="1234 5678 9012 3456"
                  className="input"
                />
              </Field>
              <Field label="Name on card" error={cardErrors.name}>
                <input
                  value={card.name}
                  onChange={(event) => setCard({ ...card, name: event.target.value })}
                  autoComplete="off"
                  className="input"
                />
              </Field>
              <div className="grid gap-x-4 sm:grid-cols-2">
                <Field label="Expiry date" error={cardErrors.expiry}>
                  <input
                    value={card.expiry}
                    onChange={(event) => setCard({ ...card, expiry: formatExpiry(event.target.value) })}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="MM/YY"
                    className="input"
                  />
                </Field>
                <Field label="Security code" error={cardErrors.cvc}>
                  <input
                    value={card.cvc}
                    onChange={(event) => setCard({ ...card, cvc: event.target.value.replace(/\D/g, "").slice(0, 4) })}
                    inputMode="numeric"
                    autoComplete="off"
                    placeholder="123"
                    className="input"
                  />
                </Field>
              </div>

              <p className="rounded-2xl bg-sand-dark px-4 py-3 text-sm text-muted">
                This is a demo. No real payment is made, and your card details are never sent or saved. Test card:
                4242 4242 4242 4242, any future date and any 3 digits.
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
                  <div className="label-small">{`Qty ${quantity}`}</div>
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
