// Self-check for the visit-recording rules. Run: npx tsx apps/web/src/lib/visits.check.ts
import assert from "node:assert/strict";
import { cleanPath, countryFrom, deviceFrom, isBot, referrerHost, campaignTag } from "./visits";

const chromeDesktop = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const iphone = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";
const androidPhone = "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36";
const androidTablet = "Mozilla/5.0 (Linux; Android 14; SM-X710) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";
const ipad = "Mozilla/5.0 (iPad; CPU OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148";

assert.equal(isBot(chromeDesktop), false);
assert.equal(isBot(null), true);
for (const ua of ["Googlebot/2.1", "Mozilla/5.0 (compatible; bingbot/2.0)", "facebookexternalhit/1.1", "curl/8.4.0", "HeadlessChrome/131"]) {
  assert.equal(isBot(ua), true, ua);
}

assert.equal(deviceFrom(chromeDesktop), "desktop");
assert.equal(deviceFrom(iphone), "mobile");
assert.equal(deviceFrom(androidPhone), "mobile");
assert.equal(deviceFrom(androidTablet), "tablet");
assert.equal(deviceFrom(ipad), "tablet");

assert.equal(countryFrom(new Headers({ "x-vercel-ip-country": "LK" })), "LK");
assert.equal(countryFrom(new Headers({ "cf-ipcountry": "gb" })), "GB");
assert.equal(countryFrom(new Headers({ "cf-ipcountry": "XX" })), null);
assert.equal(countryFrom(new Headers({ "cf-ipcountry": "T1" })), null);
assert.equal(countryFrom(new Headers()), null);

assert.equal(cleanPath("/blog/post?email=a@b.com#x"), "/blog/post");
assert.equal(cleanPath("/"), "/");
assert.equal(cleanPath("//evil.com"), null);
assert.equal(cleanPath("https://evil.com/"), null);
assert.equal(cleanPath(42), null);
assert.equal(cleanPath(`/${"a".repeat(300)}`), null);

assert.equal(referrerHost("https://www.Google.com/search?q=x", "nesturelabs.com"), "google.com");
assert.equal(referrerHost("https://nesturelabs.com/about", "nesturelabs.com"), null);
assert.equal(referrerHost("https://www.nesturelabs.com/", "nesturelabs.com:443"), null);
assert.equal(referrerHost("javascript:alert(1)", "nesturelabs.com"), null);
assert.equal(referrerHost("not a url", "nesturelabs.com"), null);
assert.equal(referrerHost("", "nesturelabs.com"), null);

assert.equal(campaignTag("/?from=fb-launch"), "fb-launch");
assert.equal(campaignTag("https://nesturelabs.com/blog/x?utm=1&from=LinkedIn-Dec"), "linkedin-dec", "lowercased, read among other params");
assert.equal(campaignTag("/blog/x"), null, "missing param");
assert.equal(campaignTag("/?from="), null, "empty");
assert.equal(campaignTag("/?from=%20%20"), null, "only stripped characters");
assert.equal(campaignTag(`/?from=${"a".repeat(40)}`), "a".repeat(32), "over-length is cut to 32");
assert.equal(campaignTag("/?from=Fb_Launch%20Post!%40me.com"), "fblaunchpostmecom", "anything outside a-z, 0-9 and - is stripped");
assert.equal(campaignTag(42), null, "not a string");
assert.equal(campaignTag("not a url ::"), null, "unparsable");

console.log("visit checks: ok");
