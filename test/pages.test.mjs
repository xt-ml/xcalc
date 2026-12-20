import test from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, readdirSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, "..");

test("site config targets the GitHub Pages xcalc kiosk", () => {
  const config = JSON.parse(
    readFileSync(resolve(ROOT, "shadow-claw.config.json"), "utf8"),
  );

  assert.equal(config.branding.siteUrl, "https://xt-ml.github.io/xcalc/");
  assert.equal(config.pwa.id, "/xcalc/");
  assert.equal(config.pwa.scope, "/xcalc/");
  assert.equal(config.pwa.startUrl, "/xcalc/");
  assert.equal(config.webvm.network.provision.netMode, "packages");
  assert.equal(
    config.webvm.network.provision.alpineCacheMirror,
    "https://xt-ml.github.io/xcalc-assets",
  );
  assert.equal(config.webvm.network.runtime.netMode, "off");
  assert.equal(config.webvm.kiosk.exposeWebMcp, true);
  assert.equal(config.theme.stylesheet, "pages/main/theme.css");
  assert.equal(config.site.themeColor, "#ffffff");
  assert.equal(config.pwa.themeColor, "#ffffff");
  assert.equal(config.pwa.backgroundColor, "#ffffff");
  assert.match(config.branding.logoSlotHtml, /fill="#365676"/);
});

test("xcalc recipe pins the supported Alpine aarch64 package versions", () => {
  const recipe = JSON.parse(
    readFileSync(
      resolve(ROOT, ".well-known/recipes/xcalc.recipe.json"),
      "utf8",
    ),
  );

  assert.equal(recipe.target.distroVersion, "v3.25");
  assert.deepEqual(recipe.target.arch, ["aarch64"]);
  assert.deepEqual(recipe.repositories, [
    "https://dl-cdn.alpinelinux.org/alpine/v3.25/main",
    "https://dl-cdn.alpinelinux.org/alpine/v3.25/community",
  ]);
  assert.equal(recipe.packages.apk.at(-1), "xcalc=1.1.3-r0");
  assert.ok(
    recipe.packages.apk.every((packageSpec) =>
      /^[a-z0-9+_.-]+=[A-Za-z0-9+_.~-]+$/.test(packageSpec),
    ),
  );
});

test("kiosk shell uses a readable cool light theme in either color mode", () => {
  const theme = readFileSync(resolve(ROOT, "pages/main/theme.css"), "utf8");

  assert.match(theme, /:root\.light-mode/);
  assert.match(theme, /:root\.dark-mode/);
  assert.match(theme, /shadow-claw\.light-mode/);
  assert.match(theme, /shadow-claw\.dark-mode/);
  assert.match(theme, /--shadow-claw-bg-primary: #ffffff/);
  assert.match(theme, /--shadow-claw-bg-secondary: #ffffff/);
  assert.match(theme, /--shadow-claw-x11-background: #ffffff/);
  assert.match(theme, /--shadow-claw-text-primary: #172433/);
  assert.doesNotMatch(theme, /color-scheme:\s*dark/);
  assert.match(theme, /shadow-claw:not\(:defined\)/);
});

test("VM and X11 tools are enabled initially", () => {
  const config = JSON.parse(
    readFileSync(resolve(ROOT, "shadow-claw.config.json"), "utf8"),
  );
  const expected = [
    "vm_status",
    "x11_list_windows",
    "x11_wait_for_window",
    "x11_screenshot",
    "x11_interact",
  ];

  assert.deepEqual(config.enabledTools, expected);
});

test("fallback page links to in-place kiosk re-entry", () => {
  const page = readFileSync(resolve(ROOT, "pages/main/index.html"), "utf8");
  assert.match(
    page,
    /<a\b(?=[^>]*\bhref\s*=\s*"\/xcalc\/\?kiosk=1")(?=[^>]*\btarget\s*=\s*"_top")[^>]*>\s*the kiosk\s*<\/a\s*>/,
  );
});

test("manifest contains xcalc metadata and raster icons", () => {
  const manifest = JSON.parse(
    readFileSync(resolve(ROOT, "pages/resources/manifest.json"), "utf8"),
  );

  assert.equal(manifest.id, "/xcalc/");
  assert.equal(manifest.scope, "/xcalc/");
  assert.equal(manifest.start_url, "/xcalc/");
  assert.equal(manifest.theme_color, "#ffffff");
  assert.equal(manifest.background_color, "#ffffff");
  assert.ok(manifest.icons.some((icon) => icon.sizes === "180x180"));
  assert.ok(manifest.icons.some((icon) => icon.sizes === "192x192"));
  assert.ok(manifest.icons.some((icon) => icon.sizes === "512x512"));
});

test("xcalc uses calculator artwork for all published icons", () => {
  const iconsDir = resolve(ROOT, "pages/resources/assets/icons");
  const names = [
    "favicon.svg",
    "favicon.ico",
    "apple-touch-icon.png",
    "48.png",
    "72.png",
    "96.png",
    "128.png",
    "152.png",
    "167.png",
    "180.png",
    "192.png",
    "512.png",
    "1024.png",
  ];

  const svg = readFileSync(resolve(iconsDir, "favicon.svg"), "utf8");
  assert.match(svg, /<path/);
  assert.ok(!svg.includes("<ellipse"), "xeyes eye artwork must be removed");
  assert.ok(!svg.includes("#f8fafc"), "xeyes eye artwork must be removed");
  assert.ok(!svg.includes("#3b82f6"), "template cube artwork must be removed");

  const hashes = new Set();
  for (const name of names) {
    const bytes = readFileSync(resolve(iconsDir, name));
    hashes.add(createHash("sha256").update(bytes).digest("hex"));
  }
  assert.ok(hashes.size >= 8, "raster icons should reflect their dimensions");
});

test("template-only content and demo assets are removed", () => {
  const mainEntries = readdirSync(resolve(ROOT, "pages/main"));
  assert.deepEqual(mainEntries.sort(), ["index.html", "theme.css"]);
  assert.deepEqual(
    readdirSync(resolve(ROOT, "pages/resources/assets/screenshots")),
    ["xcalc-screenshot.png"],
  );
});
