# Stage 2 setup tickets (everyone)

## 16: Stage 2 setup
**Owner:** Everyone (Aki does it first)   **User stories:** none   **Blocked by:** nothing

### What to build
The base that the three stage 2 roles stand on. When this is done, every teammate can pull `main`, install the new libraries, fill in their own keys, and start on their own files without waiting for anyone.

This ticket needs three new libraries. Ask the group before installing each one: `zod`, `algoliasearch` and `stripe`. Resend is called with `fetch`, so it needs no library.

- Libraries: `zod`, `algoliasearch`, `stripe` in `package.json`
- Database: `db/migrate-stage2.sql` is run in Supabase (stock, the new order statuses, `stripe_session_id`, `paid_at`, `confirmation_sent_at`), and the same changes are in `db/setup.sql`, so a new database gets the same tables
- `.env.example`: the names of the new variables, with no values: `APP_URL`, `ALGOLIA_APP_ID`, `ALGOLIA_SEARCH_API_KEY`, `ALGOLIA_ADMIN_API_KEY`, `ALGOLIA_INDEX_NAME`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RESEND_API_KEY`, `RESEND_FROM`, `EMAIL_TEST_RECIPIENT`
- The three integration files have the exported function names and types from `docs/PRD.md` (Touchpoints). They can still be empty inside: `lib/integrations/search.ts`, `payment.ts`, `email.ts`
- The skeleton files for every role, each with a header that says who owns it
- `README.md`: a short section for each service: where to make the account, which keys to copy, which variable they go in, and that Stripe must be in test mode

### Acceptance criteria
- [ ] After `git pull` and `npm install`, `npm run dev` starts and the shop works as in stage 1
- [ ] In Supabase, `products.stock` exists and every order status is `pending`, `paid` or `cancelled` (no `placed`)
- [ ] `.env.example` lists every new variable name, and `.env` is still in `.gitignore`
- [ ] `npm test` passes (the todo tests count as pending, not as failed)
- [ ] `npm run build` passes with the skeleton files
- [ ] Each teammate can follow the README for their own service and get a key

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
