// Shows where the customer is: 1 Delivery, 2 Payment, 3 Confirmation.
export default function CheckoutSteps({ step }: { step: 1 | 2 }) {
  const steps = ["Delivery", "Payment", "Confirmation"];

  return (
    <ol className="mb-10 flex flex-wrap items-center gap-3 text-sm">
      {steps.map((label, index) => {
        const number = index + 1;
        const active = number === step;
        const done = number < step;
        const circle = active
          ? "border-pink bg-pink text-cocoa"
          : done
            ? "border-mocha bg-mocha text-sand"
            : "border-line text-muted";

        return (
          <li key={label} className="flex items-center gap-3">
            <span className={`flex h-8 w-8 items-center justify-center rounded-full border text-xs font-medium ${circle}`}>
              {done ? "✓" : number}
            </span>
            <span className={active ? "font-medium" : "text-muted"}>{label}</span>
            {index < steps.length - 1 && <span className="h-px w-8 bg-line md:w-14" />}
          </li>
        );
      })}
    </ol>
  );
}
