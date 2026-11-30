## Ticket 03: Log-in

> /implement ticket 03

**The answer:** Went well. 

**Changes:** The focused auth tests and lint passed. The full test suite and build are blocked by unrelated existing issues: placeholder test files, a home test URL error, and TypeScript errors in app/page.tsx. They’re unrelated to ticket 03, but they do block the project’s full test suite and build. Also, /profile is still a placeholder.

## Ticket 06: Register

> /implement ticket 06

**The answer:** Went well. 

**Changes:** The focused tests caught two issues during the red/green cycle: duplicate signup initially returned 500 instead of 409, and an invalid email returned 500 instead of 400; both are fixed. 

## Ticket 08: Log ouy

> /implement ticket 08

**The answer:** Went well. 

**Changes:** 