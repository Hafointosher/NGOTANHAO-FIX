# NGOTANHAO-FIX v2.4.0 — Cloudflare Workers distribution — Ngô Tấn Hào

**Endpoint:** https://ngotanhao-fix.<subdomain>.workers.dev (cập nhật sau khi deploy)

**Worker release:** `v0.5-ngotanhao`. GitHub `main` remains the source of the build. The Worker serves Text-module imports and never fetches GitHub at request time.

## Endpoints

| Route | Delivered script |
|---|---|
| `/w` | `NgoTanHaoFix.ps1` v2.4.0 (entrypoint) |
| `/phone` | `NgoTanHaoFix.PhoneActivation.ps1` v2.4.0 |
| `/repair` | `NgoTanHaoFix.Repair.ps1` v2.4.0 |
| `/convert` | `NgoTanHaoFix.OfficeConvert.ps1` v2.4.0 |
| `/version` | `NGOTANHAO FIX 2.4.0 \| Ngô Tấn Hào \| Cloudflare bundled gateway \| v0.5-ngotanhao` |

## Cloudflare settings

- GitHub: `Hafointosher/NGOTANHAO-FIX`, branch `main`.
- Root directory: repository root.
- Build command: **empty**.
- Deploy command: `npx wrangler deploy`.
- `wrangler.toml` imports `deployment/cloudflare/worker.js` and Text modules for `*.ps1`.
- No Cloudflare API token or Office license data is required to serve the Worker.

## Verification

After GitHub commits are pushed, wait until Cloudflare **Workers & Pages → ngotanhao-fix → Deployments** shows a successful deployment for the new commit.

1. Check `/version` — it must contain the exact build marker `v0.5-ngotanhao`.
2. Check `/w` — the first line must be `# NGOTANHAO-PS1: 2.4.0`.
3. Check `/convert` — the first line must be `# NGOTANHAO-OFFICE-CONVERT: 2.4.0`.
4. Check `/phone` and `/repair` version markers before allowing customer use.
5. Run read-only mode on a test PC:

       powershell -nop -c "& ([scriptblock]::Create((irm 'https://<worker>/w'))) -Mode '--dry-run'"

## Important

- An Office SKU migration through Microsoft Office Deployment Tool can uninstall/replace the current suite and may require downloading several GB. It is NOT a simple activation, and no license rights are created by changing editions.
- Never run the Office Convert apply action on a customer machine before verifying backups, Outlook data, entitlement, and installation media.
- The Worker source contains scripts readable by clients; it is **not** a secret vault. The CID API key embedded in the phone module is visible to anyone who can read the Worker bundle.
- If the gateway is outdated or unavailable, keep using the previously validated GitHub release rather than bypassing version checks.
- To revert Cloudflare, use Cloudflare's Deployment Rollback to a verified version; do not silently alter license scripts.
