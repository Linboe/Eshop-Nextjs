## Live Link
Visit our site [Cozyco](https://cozy-co.vercel.app)

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Stage 2 services

Copy `.env.example` to `.env` and fill in the values. Never commit `.env`, and never put a key in a `NEXT_PUBLIC_` variable.

`APP_URL`: `http://localhost:3000` locally, the Vercel address in production.

### Algolia (search, Products)
1. Make a free account at algolia.com
2. Settings > API Keys: copy Application ID to `ALGOLIA_APP_ID`, Search API Key to `ALGOLIA_SEARCH_API_KEY`, Write API Key to `ALGOLIA_ADMIN_API_KEY`
3. Set `ALGOLIA_INDEX_NAME=cozy_products`
4. Run `npm run index-products` to send all products to the index

### Stripe (payment, Orders)
1. Make an account at stripe.com and stay in **test mode**
2. Developers > API keys: copy the secret key (it starts with `sk_test_`) to `STRIPE_SECRET_KEY`
3. Install the Stripe CLI and run `stripe listen --events checkout.session.completed,checkout.session.expired --forward-to localhost:3000/api/webhooks/stripe`. Copy the `whsec_...` it prints to `STRIPE_WEBHOOK_SECRET`
4. Test card: 4242 4242 4242 4242, any future date, any 3 digits
5. On Vercel, add a webhook in the Stripe dashboard that points to the Vercel address. It has its own `STRIPE_WEBHOOK_SECRET`

### Resend (email, Customers)
1. Make an account at resend.com
2. API Keys: create a key and copy it to `RESEND_API_KEY`
3. Set `RESEND_FROM=Cozy Co <onboarding@resend.dev>`
4. For tests, set `EMAIL_TEST_RECIPIENT=delivered@resend.dev`. Without our own domain Resend only sends to the account's own address, so remove this line before the demo

### Forgot password (Supabase)
1. Authentication > URL Configuration: Site URL `http://localhost:3000` (the Vercel address in production). Add `http://localhost:3000/auth/confirm**` to Redirect URLs. The link only works in the same browser that asked for the email
3. The built-in email of Supabase only sends a few emails per hour. That is enough for tests and the demo
