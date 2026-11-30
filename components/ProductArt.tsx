// File: components/ProductArt.tsx
// Owner: Person A (Products)   Tickets: 02
// Illustration that stands in for a product photo.
//
// - Props: category, tone (number), className
// - One simple SVG shape per category (lamp, chair, throw, vase, bowl)
// - Five background tones: sand-dark, sage, pink-tint, mocha, cream (use the id to pick one)

// Simple illustrations that stand in for product photos.
// Each category has its own shape, and each product gets one of five background tones.

const shapes: Record<string, React.ReactNode> = {
  lighting: (
    <svg viewBox="0 0 120 160" className="h-auto w-2/5" fill="currentColor" aria-hidden="true">
      <ellipse cx="38" cy="150" rx="26" ry="6" />
      <path d="M38 148V62Q38 24 84 26" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M68 24h40l-8 32H76z" />
    </svg>
  ),
  furniture: (
    <svg viewBox="0 0 120 120" className="h-auto w-2/5" fill="currentColor" aria-hidden="true">
      <rect x="22" y="14" width="16" height="70" rx="8" />
      <rect x="22" y="58" width="76" height="20" rx="10" />
      <path d="M32 78l-6 34M88 78l6 34" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
    </svg>
  ),
  textiles: (
    <svg viewBox="0 0 120 90" className="h-auto w-2/5" fill="currentColor" aria-hidden="true">
      <rect x="8" y="10" width="104" height="70" rx="14" />
      <path d="M8 34h104M8 56h104" className="stroke-sand" strokeWidth="3" opacity=".6" />
    </svg>
  ),
  decor: (
    <svg viewBox="0 0 100 130" className="h-auto w-1/3" fill="currentColor" aria-hidden="true">
      <path d="M38 8h24v26c26 18 30 50 14 90H24C8 84 12 52 38 34z" />
    </svg>
  ),
  tableware: (
    <svg viewBox="0 0 120 70" className="h-auto w-2/5" fill="currentColor" aria-hidden="true">
      <path d="M6 14h108a54 54 0 0 1-108 0z" />
      <rect x="40" y="62" width="40" height="6" rx="3" />
    </svg>
  ),
};

// [background, illustration color]
const tones = [
  "bg-sand-dark text-mocha",
  "bg-sage text-mocha",
  "bg-pink-tint text-mocha",
  "bg-mocha text-sand",
  "bg-cream text-mocha",
];

export default function ProductArt({
  category,
  tone,
  className = "",
}: {
  category: string;
  tone: number;
  className?: string;
}) {
  return (
    <div className={`flex items-center justify-center ${tones[tone % tones.length]} ${className}`}>
      {shapes[category] ?? shapes.decor}
    </div>
  );
}