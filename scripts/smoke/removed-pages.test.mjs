import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { BASE_URL, request } from "./server.mjs";

// /about (placeholder "Our Story" copy), /contact and /worship were deleted;
// next.config.mjs redirects each old link to where its content lives now.
const REDIRECTS = [
  { from: "/about", to: "/#sabbatical" },
  { from: "/contact", to: "/#contact" },
  { from: "/worship", to: "/sabbatical#worship" },
];

describe("F4 /about, /contact and /worship redirect to what replaced them", () => {
  for (const { from, to } of REDIRECTS) {
    test(`${from} redirects permanently to ${to}`, async () => {
      const res = await request(from);
      assert.equal(res.status, 308);
      const location = new URL(res.headers.get("location"), BASE_URL);
      assert.equal(location.pathname + location.hash, to);
    });
  }

  test("the home page has the sections they land on", async () => {
    const res = await request("/");
    assert.equal(res.status, 200);
    const html = await res.text();
    for (const id of ["sabbatical", "contact"]) {
      assert.match(html, new RegExp(`id="${id}"`), `no #${id} on the home page`);
    }
  });

  test("/sabbatical serves", async () => {
    assert.equal((await request("/sabbatical")).status, 200);
  });
});
