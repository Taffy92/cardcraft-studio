import test from "node:test";
import assert from "node:assert/strict";

import { parseMarkdownToSlides } from "../js/markdown-parser.js";
import { generateProKey, verifyProLicense } from "../js/license.js";
import { buildMultiPagePdfFromJpegs } from "../js/canvas-renderer.js";
import { THEMES, FORMATS } from "../js/themes.js";

test("parseMarkdownToSlides splits on --- outside fenced code blocks", () => {
  const md = `[TAG: INTRO]
# Slide One
Hello world

---

## Slide Two
\`\`\`yaml
---
key: value
---
\`\`\`
- Bullet A
- Bullet B`;

  const slides = parseMarkdownToSlides(md);
  assert.equal(slides.length, 2);
  assert.equal(slides[0].tag, "INTRO");
  assert.equal(slides[0].blocks[0].type, "h1");
  assert.equal(slides[1].blocks.some((b) => b.type === "code"), true);
  assert.equal(slides[1].blocks.some((b) => b.type === "ul"), true);
});

test("offline Pro license keys validate cleanly and reject tampered keys", () => {
  const key = generateProKey("7F4A9B2C");
  assert.match(key, /^CCPRO-7F4A-9B2C-[0-9A-F]{4}$/);
  assert.equal(verifyProLicense(key).valid, true);
  assert.equal(verifyProLicense(key.toLowerCase()).valid, true);

  // Flip 1 character -> must fail checksum
  const tampered = `${key.slice(0, -1)}${key.endsWith("0") ? "1" : "0"}`;
  assert.equal(verifyProLicense(tampered).valid, false);
  assert.equal(verifyProLicense("INVALID-KEY").valid, false);
});

test("buildMultiPagePdfFromJpegs generates valid multi-page PDF-1.4 blob", async () => {
  const fakeJpeg = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/wAALCAABAAEBAREA/8QAFAABAAAAAAAAAAAAAAAAAAAACf/EABQQAQAAAAAAAAAAAAAAAAAAAAD/2gAIAQEAAD8AVN//2Q==";
  const blob = buildMultiPagePdfFromJpegs(
    [
      { dataUrl: fakeJpeg, width: 1080, height: 1440 },
      { dataUrl: fakeJpeg, width: 1080, height: 1440 },
    ],
    540,
    720
  );
  assert.equal(blob.type, "application/pdf");
  const text = await blob.text();
  assert.ok(text.startsWith("%PDF-1.4"));
  assert.ok(text.includes("/Count 2"));
  assert.ok(text.trimEnd().endsWith("%%EOF"));
});

test("catalog contains 6 free + 6 pro themes and 4 social formats", () => {
  assert.equal(FORMATS.length, 4);
  assert.equal(THEMES.filter((t) => !t.pro).length, 6);
  assert.equal(THEMES.filter((t) => t.pro).length, 6);
});
