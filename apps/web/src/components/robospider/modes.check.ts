// Run: npx tsx apps/web/src/components/robospider/modes.check.ts
import assert from "node:assert/strict";
import { modeAfterClose, modeOnOpen } from "./modes";

// Opening the chat from the homepage nest keeps it in the nest: no walking spider next to the trace spider.
assert.equal(modeOnOpen("nest"), "nest");
assert.equal(modeOnOpen("roam"), "chat");
assert.equal(modeOnOpen("rest"), "chat");
assert.equal(modeOnOpen("follow"), "chat");

// Closing: back to the nest on the homepage while the footer (trace spider's dock) is off screen.
assert.equal(modeAfterClose({ onHome: true, footerOnScreen: false, following: true }), "nest");
assert.equal(modeAfterClose({ onHome: true, footerOnScreen: true, following: false }), "roam");
assert.equal(modeAfterClose({ onHome: false, footerOnScreen: false, following: false }), "roam");
assert.equal(modeAfterClose({ onHome: false, footerOnScreen: false, following: true }), "follow");

console.log("modes checks passed");
