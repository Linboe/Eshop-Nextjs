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

**The answer:** 

**Changes:** 

## Ticket 27: The "Send again" button

> /implement ticket 27

**The answer:** 

**Changes:** 







