// File: app/orders/[id]/page.tsx
// Owner: Person C (Orders)   Tickets: 13
// The order confirmation page.
//
// - Server Component. Not logged in -> redirect to /login
// - Read the order where id AND user_id match the logged-in user. No match (someone else's order, or it does not exist) -> notFound()
// - Show number, date, delivery details, the items and the total

export default function Page() {
  return <p>TODO</p>;
}