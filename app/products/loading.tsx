// Shown while the product list is loading.
export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-12">
      <div className="skeleton mb-3 h-4 w-16 rounded-full" />
      <div className="skeleton mb-10 h-14 w-72 rounded-2xl" />
      <div className="grid grid-cols-1 gap-x-7 gap-y-12 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div key={index}>
            <div className="skeleton aspect-[4/5] rounded-[28px]" />
            <div className="skeleton mt-4 h-5 w-2/3 rounded-full" />
            <div className="skeleton mt-2 h-4 w-1/3 rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}
