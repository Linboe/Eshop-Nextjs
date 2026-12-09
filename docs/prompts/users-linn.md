## Ticket 03: Log-in

> /implement ticket 03

**The answer:** Went well. 

**Changes:** The focused auth tests and lint passed. The full test suite and build are blocked by unrelated existing issues: placeholder test files, a home test URL error, and TypeScript errors in app/page.tsx. They’re unrelated to ticket 03, but they do block the project’s full test suite and build. Also, /profile is still a placeholder.

## Ticket 06: Register

> /implement ticket 06

**The answer:** Went well. 

**Changes:** The focused tests caught two issues during the red/green cycle: duplicate signup initially returned 500 instead of 409, and an invalid email returned 500 instead of 400; both are fixed. 

## Ticket 08: Log out

> /implement ticket 08

**The answer:** Went well. 

**Changes:** 

## Ticket 10: Profile page

> /implement ticket 10

**The answer:** Went ok. Some problems with test-user.

**Changes:** For customers created through /register, it works fine: registration inserts their profile row. new registrations works but the manually added test customer, and that page currently returns 500 without a matching row. Solution is to to add a profile-row. In supabase: 

    insert into public.profiles (id, full_name)
    select id, 'Test Customer'
    from auth.users
    where email = '<TEST_USER_EMAIL>'
    on conflict (id) do nothing;

    ## Ticket 10: Profile page

**STAGE 2 - CUSTOMERS**

## Ticket 25: Send the order confirmation

> /implement ticket 25

**The answer:** The full test gave time-out failures.
• Checkout (4): empty delivery validation, valid order creation, paid/cancelled order display, and someone else’s order — each timed out at 5 seconds.
• Orders (2): order page display and order history — timed out at 5 seconds.
• Sold-out (2): one test timed out at 5 seconds; another expected no order but found one with ID 403.

**Changes:** Apply only two test-harness changes: isolate the sold-out order assertion by fixture name, and give network-backed integration tests a 15-second default limit.

note: started a whole new branch and redid everything beacuse of problems in earliery branch due to other tasks not being done yet.

## Ticket 26: The resend route

> /implement ticket 26

**The answer:** went ok. The main challenge was testing Resend failures deterministically through the real Route Handler, rather than mocking internal code. That required a server-only Resend URL override and a local stub; the existing Next dev server also had to be restarted temporarily because Next wouldn’t allow a second dev server for the same worktree.

The failure handling itself was already implemented—the gap was proving it worked. The new tests cover both paths, and the full suite passed

**Changes:** I added a server-only RESEND_API_URL override, defaulting to Resend’s normal endpoint. For the integration run, Next was started with that URL pointing to http://127.0.0.1:4173/emails; the Vitest file starts a local HTTP stub there, so requests still go through the real resend route without reaching Resend.

The stub returns 422 then 200 for the definitive-rejection test, and 503 for the uncertain-outcome test. The tests check the HTTP responses, database reservation timestamps, and stub request count. I also temporarily broke the rejection-release logic and confirmed its test failed, then restored it and reran the suite successfully.

Can not confirm by hand beacuse my order payments stay at "pending" so I can't see if I get an confirmation.

## Ticket 27: The "Send again" button

> /implement ticket 27

**The answer:** went well. Btn works on other confirmed orders but since someone else did it I do not see the sent email confirmation in resend. 

**Changes:** 







