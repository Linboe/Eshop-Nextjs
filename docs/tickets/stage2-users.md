# Stage 2 Users tickets

## 28: Forgot password
**Owner:** Users   **User stories:** U5   **Blocked by:** 16

### What to build
A customer who has forgotten the password can choose a new one. Supabase sends the email and checks the link.

- `/login` has a "Forgot password?" link to `/forgot-password`
- `/forgot-password`: the customer types the email. `POST /api/auth/forgot-password` calls `resetPasswordForEmail`. The answer is always "If the email has an account, we have sent a link", so nobody can find out which emails have accounts
- The link in the email opens `GET /auth/confirm?token_hash=...&type=recovery&next=/reset-password`. It calls `verifyOtp`, which logs the customer in, and goes on to `/reset-password`. An old or used link goes to `/forgot-password?expired=1`
- `/reset-password`: the new password twice. `POST /api/auth/update-password` calls `updateUser` and the customer goes to `/profile`
- `lib/schemas/password.ts`: Zod schemas for the email and the new password (8 to 72 characters)
- Supabase dashboard: the Site URL, the redirect URL and the "Reset password" email template (see README.md)

### Acceptance criteria
- [ ] `/login` has a "Forgot password?" link
- [ ] A known email gets an email with a link (checked by hand), and an unknown email gets the same answer and no email
- [ ] A bad email gives 400
- [ ] The link opens `/reset-password`, and a new password of at least 8 characters is saved. After that I can log in with it (checked by hand)
- [ ] The passwords must be the same, and a password under 8 characters gives "The password must be at least 8 characters"
- [ ] An old or used link shows "The link has expired" with a way to ask for a new one
- [ ] `POST /api/auth/update-password` without a login gives 401

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (`tests/password-reset.test.ts`; the tests never send an email or change the test customer's password)
