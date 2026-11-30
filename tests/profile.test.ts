// File: tests/profile.test.ts
// Owner: Person B (Users)   Tickets: 10 (and 11)
// Integration tests for protected pages.
//
// - /profile without a login: status 307 and the location contains /login. Logged in: 200 and shows the email
// - /checkout without a login redirects to /login; logged in -> 200 (Orders needs this for ticket 11)

export {};