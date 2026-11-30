# Users tickets (Person B: Linn)

## 03: Log in
**Owner:** Users   **User stories:** U2   **Blocked by:** 01

### What to build
A customer opens `/login`, enters email and password, and is logged in. The form is a small Client Component that calls `POST /api/auth/login`, and the Route Handler logs in with Supabase Auth and sets the session cookie. After logging in the customer goes to `/profile`, or to the page in `?next=` if there is one (for example `/checkout`).

This ticket also creates `getCurrentUser()` in `lib/auth.ts`. It returns `{ id, email }` for the logged-in user or `null`. Orders uses it, so keep that shape. The header shows a "Log in" link when nobody is logged in. The page `/profile` comes in ticket 10, so until then it shows the 404 page.

### Acceptance criteria
- [ ] `/login` with a correct email and password logs me in and sends me to `/profile`
- [ ] If the page was opened from a protected page (`?next=/checkout`), I am sent back there after logging in
- [ ] A wrong email or password shows "Wrong email or password" and I stay logged out

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (the integration test calls `POST /api/auth/login` with the test customer: 200, and with a wrong password: 401)

## 06: Register
**Owner:** Users   **User stories:** U1   **Blocked by:** 03

### What to build
`/register` has full name, email and password. A valid form creates the account in Supabase Auth, saves the name in `profiles`, logs the customer in and sends them to `/profile`. The form calls `POST /api/auth/register`. A password under 8 characters or an empty name gives 400. An email that is already registered gives 409 and the form shows "This email is already in use".

Supabase must let a new account log in straight away, so the email confirmation setting has to be off in the project. Tell the team if it is not.

### Acceptance criteria
- [ ] `/register` has full name, email and password, and a valid form creates the account and logs me in
- [ ] After registering I am sent to `/profile`
- [ ] If the email is already registered, the form shows "This email is already in use" and no second account is made

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (the integration test registers `test-…@example.com`: 201, registers it again: 409, and removes the account in `afterAll`)

## 08: Log out
**Owner:** Users   **User stories:** U3   **Blocked by:** 03

### What to build
When a customer is logged in, the header shows a "Log out" button instead of "Log in". Clicking it calls `POST /api/auth/logout`, which ends the session (204), and sends the customer to `/`.

### Acceptance criteria
- [ ] A "Log out" button is shown in the header when logged in, and a "Log in" link when not
- [ ] After logging out I am sent to `/`, and opening `/profile` sends me to `/login`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (the integration test calls `POST /api/auth/logout`: 204; the redirect from `/profile` is checked by hand and in ticket 10's test)

## 10: Profile page
**Owner:** Users   **User stories:** U4   **Blocked by:** 03

### What to build
`/profile` shows the customer's full name and email, in the card from the design. There is a place under it for the order history, which Orders adds in ticket 14. A visitor who is not logged in is sent to `/login`. The page checks the login itself with `getCurrentUser()`.

### Acceptance criteria
- [ ] `/profile` shows my full name and email
- [ ] `/profile` also shows my order history (see O4, built in ticket 14)
- [ ] If I am not logged in, `/profile` sends me to `/login`

### Done when
- [ ] Every criterion passes, checked by hand, and the tests and the build pass
  (the integration test fetches `/profile` without a login and checks the redirect to `/login`, then logs in as the test customer and checks the email on the page. The order history line is checked in ticket 14)