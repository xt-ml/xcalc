# AGENTS.md — xcalc

## Project snapshot

This repository contains a ShadowClaw WebVM appliance for the classic X11 `xcalc` application. It contains site configuration and portable recipe metadata, not ShadowClaw source.

## Important files

- `shadow-claw.config.json` — branding, PWA scope, network phases, kiosk policy, and initial X11 WebMCP tool enablement.
- `.well-known/recipes/xcalc.recipe.json` — Alpine repositories, package, health check, and `xcalc` entrypoint.
- `pages/main/index.html` — fallback page displayed when kiosk mode is bypassed.
- `pages/resources/` — PWA manifest, icons, 404 page, routes, and discovery metadata.
- `README.md` — user and developer documentation for kiosk behavior, lifecycle, security, WebMCP tools, local builds, and examples.
- `.github/workflows/deploy-pages.yml` — GitHub Pages build and deployment.

## Invariants

- Keep `branding.siteUrl`, `pwa.scope`, `pwa.startUrl`, and the workflow base path at `/xcalc/`.
- Keep provisioning network access restricted to `netMode: "packages"`.
- Keep runtime networking disabled with `netMode: "off"`.
- Keep `kiosk.exposeWebMcp: true`.
- Keep the VM/X11 tools in `enabledTools` so an agent can inspect and interact with the window:
  - `vm_status`
  - `x11_list_windows`
  - `x11_wait_for_window`
  - `xcalc` screenshots through `x11_screenshot`
  - mouse/keyboard movement through `x11_interact`
- Do not add normal Pages, Chat, Tasks, or Files content for this appliance.
- Keep the initial tool profile appliance-scoped: no `bash`, Chat, Tasks, Files, or Pages exposure.
- Keep the fallback kiosk link pointed at `/xcalc/?kiosk=1` so ShadowClaw can re-enter the kiosk without a page reload.
- Keep user docs aligned with the portable recipe and `shadow-claw.config.json`; document provisioning-only versus runtime-disabled networking explicitly.
- Preserve links to the Linux-in-browser post and the WebMCP example gist.

## Commands

```bash
npm test
npx shadow-claw recipe validate ./.well-known/recipes/xcalc.recipe.json
npx shadow-claw dev --open
npx shadow-claw build --prod \
  --origin https://xt-ml.github.io/xcalc/ \
  --base-path /xcalc/
```
