// Self-check for the upload rules. Run: npx tsx apps/admin/src/lib/media.check.ts
import assert from "node:assert/strict";
import { checkImage, imageExtension, MAX_IMAGE_BYTES } from "./media";

assert.equal(checkImage({ type: "image/png", size: 1000 }), null);
assert.equal(checkImage({ type: "image/jpeg", size: MAX_IMAGE_BYTES }), null);
assert.match(checkImage({ type: "image/jpeg", size: MAX_IMAGE_BYTES + 1 }) ?? "", /MB or smaller/);
assert.match(checkImage({ type: "image/png", size: 0 }) ?? "", /Choose an image/);
// Script-capable or non-image types are refused.
for (const type of ["image/svg+xml", "text/html", "application/pdf", ""]) {
  assert.match(checkImage({ type, size: 1000 }) ?? "", /JPEG, PNG/, type);
}
// Forged types that name Object.prototype members must not pass.
for (const type of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
  assert.equal(imageExtension(type), undefined, type);
  assert.notEqual(checkImage({ type, size: 1000 }), null, type);
}
assert.equal(imageExtension("image/webp"), "webp");

console.log("media checks: ok");
