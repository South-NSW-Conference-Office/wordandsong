import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { postJson, request } from "./server.mjs";

// The empty body keeps this harmless against a server that still has the
// route: it fails validation there instead of mailing staff.
describe("S2 /api/register is gone", () => {
  test("POST answers 404", async () => {
    assert.equal((await postJson("/api/register", {})).status, 404);
  });

  test("GET answers 404", async () => {
    assert.equal((await request("/api/register")).status, 404);
  });
});
