import { cardBrand } from "@/lib/card";

// A picture of a card that fills in while the customer types.
export default function CardPreview({ number, name, expiry }: { number: string; name: string; expiry: string }) {
  const digits = number.replace(/\s/g, "");
  const shown = digits.padEnd(16, "•").replace(/(.{4})/g, "$1 ").trim();

  return (
    <div className="relative aspect-[1.586] w-full max-w-sm overflow-hidden rounded-3xl bg-mocha p-6 text-sand">
      <div className="absolute -top-12 -right-12 h-44 w-44 rounded-full bg-pink/30" />
      <div className="absolute -bottom-16 -left-10 h-44 w-44 rounded-full bg-sage/20" />

      <div className="relative flex items-center justify-between">
        <svg viewBox="0 0 40 30" className="h-8 w-10" aria-hidden="true">
          <rect width="40" height="30" rx="6" fill="#fc75b4" />
          <path d="M0 10h40M0 20h40M14 0v30M26 0v30" stroke="#2b2918" strokeOpacity=".35" fill="none" />
        </svg>
        <span className="text-sm font-semibold tracking-widest">{cardBrand(number) || "CARD"}</span>
      </div>

      <div className="relative mt-8 text-xl tracking-widest tabular-nums md:text-2xl">{shown}</div>

      <div className="relative mt-6 flex items-end justify-between gap-4 text-sm">
        <div className="min-w-0">
          <div className="text-[10px] tracking-widest uppercase opacity-70">Card holder</div>
          <div className="truncate uppercase">{name || "Your name"}</div>
        </div>
        <div>
          <div className="text-[10px] tracking-widest uppercase opacity-70">Expires</div>
          <div>{expiry || "MM/YY"}</div>
        </div>
      </div>
    </div>
  );
}
