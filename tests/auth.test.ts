// File: tests/auth.test.ts
// Owner: Person B (Users)   Tickets: 03, 06, 08
// Integration tests for login, register and logout.
//
// - Login: right password -> 200, wrong -> 401
// - Register a new test-...@example.com -> 201, the same again -> 409, a short password -> 400
// - Logout -> 204
// - afterAll: delete the test account with sql`delete from auth.users where email = ${email}`

export {};