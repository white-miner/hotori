import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { issuanceDownloadName, ISS_PRINTING_CLASS, ISS_PRINT_SURFACE_CLASS } from "./issuancePrint";

test("issuanceDownloadName sanitizes and adds the extension", () => {
  assert.equal(issuanceDownloadName("테스트호텔_견적서_홍길동", "png"), "테스트호텔_견적서_홍길동.png");
  assert.equal(issuanceDownloadName('a/b:c*?"<>|d', "jpg"), "a_b_c_d.jpg");
  assert.equal(issuanceDownloadName("   ", "png"), "document.png");
  assert.equal(issuanceDownloadName("x".repeat(100), "png").endsWith(".png"), true);
  assert.ok(issuanceDownloadName("x".repeat(100), "png").length <= 84);
});

test("print CSS hides non-document layout so a short quote does not add a blank page", () => {
  const css = readFileSync(new URL("./styles.css", import.meta.url), "utf8");
  assert.match(css, new RegExp(`body\\.${ISS_PRINTING_CLASS}`));
  assert.match(css, new RegExp(`\\.${ISS_PRINT_SURFACE_CLASS}`));
  assert.match(css, /iss-printing \*:not\(:has\(\.iss-print-surface\)/);
  assert.match(css, /body\.iss-printing \.iss-print-surface[^{]*\{[^}]*position:\s*static/s);
});
