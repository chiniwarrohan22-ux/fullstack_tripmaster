import assert from "node:assert/strict";
import { describe, it } from "node:test";
import User from "../models/User.js";

const validUser = () => ({
  name: "Taylor Guest",
  email: " TRIP@EXAMPLE.COM ",
  passwordHash: "hashed-password",
});

describe("User model", () => {
  it("normalizes email and defaults new accounts to customer", async () => {
    const user = new User(validUser());
    await user.validate();

    assert.equal(user.email, "trip@example.com");
    assert.equal(user.role, "customer");
  });

  it("rejects invalid roles and malformed email addresses", async () => {
    await assert.rejects(
      new User({ ...validUser(), role: "owner" }).validate(),
      (error) => Boolean(error.errors.role),
    );
    await assert.rejects(
      new User({ ...validUser(), email: "not-an-email" }).validate(),
      (error) => Boolean(error.errors.email),
    );
  });
});
