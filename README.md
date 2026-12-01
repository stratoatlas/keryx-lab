# Keryx Lab — G2c.0 seed

Public, isolated, text-only synthetic Astro target for Keryx. No credentials, no real content, no deployment or production integration. The baseline article is a control fixture; first actual Keryx test uses the new slug `keryx-lab-example`. Do not install a write-enabled App until protection and independent readback are proven.

## Bootstrap (Node >=24)

The dependency lockfile is committed. Run `npm.cmd ci`, `npm.cmd test`, and `npm.cmd run build` in Windows PowerShell (or `npm ci`, `npm test`, and `npm run build` on Linux). CI uses `npm ci` and does not deploy. Do not mark G2c.0 accepted until these checks actually pass.

## Profile contract

- Repository: `stratoatlas/keryx-lab`, public, synthetic fixtures only. Keryx core remains private.
- Base: `staging`; only manual review/merge, required `astro-build`, no bypass, no force push/deletion. Verify availability on current GitHub plan.
- Markdown: `src/content/journal/<slug>.md`; non-served asset manifest: `src/content/keryx-journal-manifests/<publicationId>.json`.
- Canonical URL: `https://keryx-lab.royuki144.workers.dev/journal/<slug>/` is the dedicated Lab origin. Keep profile and approved profile hash aligned. Do not enable serving before Access and deployment checks.
- HTML: exactly one canonical and `keryx-publication-id`, `keryx-version-hash` marker; generated `_headers` contains corresponding `X-Keryx-Material`, `X-Keryx-Version`, and `Link`. Header application by the selected host must be verified independently. The current validation script matches Keryx's fixed JSON field order/hash contract. Raw HTML and media are excluded in this first text-only baseline.
- Separate trusted deployment process, scoped staging credentials only, verify exact merge SHA and artifact, no automatic production deploy. Cloudflare Access must restrict every reachable hostname before enabling serving. `noindex`/robots is not access control.
- Before live transport: require authoritative repo/ref/tree/diff/PR/check/deployment evidence; confirm a path allowlist in a trusted independent CI check (the baseline workflow is only a build check, not a complete PR policy). No deploy secrets in PR workflows. Do not use the fixture endpoint as public auth.


## Validation scope

Every change proposed to `staging` must pass the `astro-build` workflow on the current pull request head. The workflow runs `npm ci`, the synthetic contract tests, and the static Astro build. It does not deploy. Deployment is a separate owner-controlled step after merge and exact-SHA verification.
