# Keryx Lab — G2c.0 seed

Isolated, text-only synthetic Astro target for Keryx. No credentials, no real content, no deployment or production integration. The baseline article is a control fixture; first actual Keryx test uses the new slug `keryx-lab-example`. Do not install a write-enabled App until protection and independent readback are proven.

## Bootstrap (Node >=24)

The Astro pin follows the RomanKir prototype version in Keryx's G2b audit; the registry was inaccessible in the creation environment, so lockfile and Astro build must be confirmed before enabling staging. Run `npm.cmd install --package-lock-only --ignore-scripts`, inspect the lockfile, then `npm.cmd ci`, `npm.cmd test`, `npm.cmd run build` in Windows PowerShell. Commit the lockfile. CI uses `npm ci` and does not deploy. Do not mark G2c.0 accepted until these checks actually pass.

## Profile contract

- Repository: `stratoatlas/keryx-lab`, private.
- Base: `staging`; only manual review/merge, required `astro-build`, no bypass, no force push/deletion. Verify availability on current GitHub plan.
- Markdown: `src/content/journal/<slug>.md`; private asset manifest: `src/content/keryx-journal-manifests/<publicationId>.json`.
- Canonical URL: `https://keryx-lab.invalid/journal/<slug>/` is deliberately a reserved placeholder, not a real address. Do not deploy while it remains. Set real HTTPS origin and regenerate baseline in a new directory before finalizing baseline. Keep profile and approved profile hash aligned.
- HTML: exactly one canonical and `keryx-publication-id`, `keryx-version-hash` marker; generated `_headers` contains corresponding `X-Keryx-Material`, `X-Keryx-Version`, and `Link`. Header application by the selected host must be verified independently. The current validation script matches Keryx's fixed JSON field order/hash contract. Raw HTML and media are excluded in this first text-only baseline.
- Separate trusted deployment process, scoped staging credentials only, verify exact merge SHA and artifact, no automatic production deploy. Cloudflare Access must restrict every reachable hostname before enabling serving. `noindex`/robots is not access control.
- Before live transport: require authoritative repo/ref/tree/diff/PR/check/deployment evidence; confirm a path allowlist in a trusted independent CI check (the baseline workflow is only a build check, not a complete PR policy). No deploy secrets in PR workflows. Do not use the fixture endpoint as public auth.
