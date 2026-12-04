import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { requireAdmin, requireAuth } from "../middleware/auth.js";

function createResponse() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

describe("Authentication middleware", () => {
  it("rejects requests without a session cookie", async () => {
    const req = { cookies: {} };
    const res = createResponse();
    let nextCalled = false;

    await requireAuth(req, res, () => {
      nextCalled = true;
    });

    assert.equal(res.statusCode, 401);
    assert.equal(nextCalled, false);
  });

  it("allows only administrator accounts through the admin guard", () => {
    const customerResponse = createResponse();
    let customerPassed = false;
    requireAdmin({ user: { role: "customer" } }, customerResponse, () => {
      customerPassed = true;
    });

    const adminResponse = createResponse();
    let adminPassed = false;
    requireAdmin({ user: { role: "admin" } }, adminResponse, () => {
      adminPassed = true;
    });

    assert.equal(customerResponse.statusCode, 403);
    assert.equal(customerPassed, false);
    assert.equal(adminPassed, true);
  });
});
