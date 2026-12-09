import postgres from "postgres";
const sql = postgres(process.env.DATABASE_URL, { ssl: "require" });
const [user] = await sql`select id from auth.users where email = ${process.env.TEST_USER_EMAIL}`;
const [product] = await sql`select id, name, price from products order by id limit 1`;
const total = Number(product.price);
const [order] = await sql`
  insert into orders (user_id, full_name, address, postcode, city, total)
  values (${user.id}, ${"test-confirm"}, ${"Street 1"}, ${"12345"}, ${"Town"}, ${total})
  returning id
`;
await sql`
  insert into order_items (order_id, product_id, product_name, unit_price, quantity)
  values (${order.id}, ${product.id}, ${product.name}, ${product.price}, ${1})
`;
console.log(String(order.id));
await sql.end();
