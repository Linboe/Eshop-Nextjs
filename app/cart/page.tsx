import CartList from "@/components/CartList";

export default function CartPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-12 md:px-12">
      <h1 className="heading mb-8 text-4xl md:text-5xl">Your cart</h1>
      <CartList />
    </div>
  );
}
