# Skyline — Read the skyline. Run the meeting.

**On his computer (24/7, taskbar):** run `./scripts/install-autostart-macos.sh` (Mac) or `scripts\install-autostart-windows.ps1` (Windows), then open http://localhost:3100 · [public page](https://matthew-coding-165.github.io/skyline-quadreal/) · [GitHub repo](https://github.com/Matthew-Coding-165/skyline-quadreal) · tunnel demo: https://viewing-caught-electro-treo.trycloudflare.com/login

Skyline is the President&rsquo;s Desk for the **President of QuadReal Property Group** — an editorial, board-paper style workspace (warm paper, ink, brass, serif headlines) built **Microsoft-only**. There are deliberately **no Google services, scopes, variables or sign-ins anywhere in this app.**

- **Microsoft 365:** Entra ID sign-in + Microsoft Graph (read-only) — Outlook Mail, Calendar, OneDrive/SharePoint files, Microsoft To Do, Teams profile.
- **AI API key:** tested live in-app before saving (NVIDIA NIM free developer key by default; any OpenAI-compatible / Azure OpenAI endpoint works). Stored server-side, never returned to the browser.
- Anyone can open the live link and sign in with their own Microsoft account after the owner registers the Entra app once; the labelled sample preview needs no setup at all.

## What's in the app

| Tab | What it does |
| --- | --- |
| **Today** | **Now** card: one next decision + Up next. **Office** sub-tab: live Outlook mail, next-7-days calendar and recent OneDrive/SharePoint files (Sync button; sample data only in the labelled preview). |
| **Ask** | Brief me / Steps & owners / Talking points / Analyse text. Microsoft 365 context is included automatically when connected. Saved to Library. Your instructions (length, format, “just the risks”) override defaults. |
| **Drafts** | Paste your own draft → Board / Investor / Internal / Concise polish. Same facts, names and numbers; demo polisher is clearly labelled when no AI key is connected. Auto-saved locally per user. |
| **Decisions** | One week, seven day columns, undated inbox. States: To decide → In progress → Decided. |
| **Focus** | 15 / 25 / 45 / 90-minute protected blocks with a session log. No streak shaming. |
| **Library** | Saved briefings (searchable) + Office files. |
| **Connectors** | **Microsoft 365 hub** (expandable): every Graph API + scope, copyable Redirect URI, 5-step Entra wizard, Continue with Microsoft, Sync now, Disconnect. Plus the AI-key section. Roadmap: SharePoint content search, Teams messages, Outlook-draft send. |
| **Mail / Calendar / Files / To Do** | Dedicated Microsoft 365 tabs with the real Outlook, Calendar, OneDrive, Teams and To Do app icons — live synced lists (sample-labelled in preview), per-file Word/Excel/PowerPoint icons, one-tap Sync and Open-in-Microsoft links. |
| **Settings** | **You** (name/title), **Look** (Boardroom Brass, Ink & Cream, Harbour Slate, Midnight Line themes), **Usage & keys** (no billing — internal tool; daily Ask/Drafts meters), **Data** (export JSON / delete account). |

### Connection-first flow (Microsoft, start to finish)

- Landing buttons → **`/login`**. With Entra credentials configured it shows **Continue with Microsoft**; without them, **Set up Microsoft 365** (5-step wizard).
- **Sample preview is explicit only:** *Preview the sample workspace (not connected)* signs in as **Sample President** (`sample@preview.quadreal-president.ai`) with a persistent “Sample preview — not connected” banner on every page.
- **The gate:** any real account missing **either** Microsoft 365 **or** an AI provider sees only `ConnectGate` — *“Connect two things. Then you’re in.”* — with “N of 2 connected”, a highlighted next step, plain-words “Stuck connecting?’ help, and **Check again**. Nothing from the workspace renders until both are connected.
- **Phone/tablet friendly setup:** wizard progress saves in-component, every key field has a **Paste** button, `autocapitalize`/`autocorrect` are off, wizard Back/Next is sticky, inputs are 16px so iOS doesn’t zoom.

## Run it locally

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build && npm run start
npm run typecheck
```

Open http://localhost:3000 → **Open in your browser** → `/login`. No config needed to look around: *Preview the sample workspace (not connected)* gives the labelled sample (demo AI, sample Office data). A real account needs both the Entra app (below) and an AI key; until then the app shows only the two-step gate.

## Run it on his computer, 24/7, in the taskbar — no employer approval

Skyline is a **local-first web app**: it runs on his own Mac/PC at `http://localhost:3100`, starts automatically at logon, restarts if it crashes, and lives in the taskbar/Dock as an installed app window. No server, no tunnel and **no QuadReal IT approval** are involved — Microsoft sign-in uses an app registration under **his own personal Microsoft account** (free, instant consent), and everything (keys, tokens, decisions, briefings) stays in `data/store.json` on that computer.

**Mac (one command, then pin it):**

```bash
./scripts/install-autostart-macos.sh   # builds if needed, installs launchd KeepAlive service
open http://localhost:3100             # Chrome/Edge: Install app  ·  Safari: File -> Add to Dock
```

**Windows (one command, then pin it):**

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\install-autostart-windows.ps1
# creates: "Skyline 24x7" logon task (auto-restart) + Skyline app shortcuts
# (Start menu + Desktop) -> right-click the Desktop one -> Pin to taskbar
```

Manual either way: `scripts/start-local.sh` (Mac/Linux) or `scripts\start-local.cmd` (Windows), then open `http://localhost:3100` and use the app&rsquo;s **Install app** button — Edge/Chrome pin it to the taskbar/Dock as its own window. Stop the Mac service with `launchctl bootout gui/$(id -u) ~/Library/LaunchAgents/com.skyline.quadreal.plist`; on Windows remove the `Skyline 24x7` scheduled task.

**No employer approval, honestly:** registering the app under a personal Microsoft account and signing in with it needs nobody&rsquo;s permission — personal consent is instant. Choosing his **QuadReal work** account instead also works, but some tenants require a one-time IT admin consent before Mail/Files scopes unlock; that policy belongs to the tenant and Skyline cannot (and should not) bypass it. The wizard defaults to the personal route for exactly this reason.

## Microsoft 365 setup (about 5 minutes, 5 tiny steps)

**In the app:** gate step 1, Connectors → **Set up Microsoft 365**, or `/login` → **Set up Microsoft 365** opens the wizard. One thing at a time, copy buttons everywhere:

1. **Open App registrations with his own personal Microsoft account** — https://portal.azure.com → **App registrations** (personal account = no employer approval; sign in with outlook.com/hotmail.com/your own).
2. **Register the app** — **New registration** → Name `Skyline` → Supported account types: *Personal Microsoft accounts only* (recommended) → **Register**. (Work-account variant: a multi-tenant registration + possible IT admin consent — see step 4.)
3. **Add the redirect address** — your app → **Authentication** → **Add a platform** → **Web** → paste the exact Redirect URI from the wizard (`https://your-domain/api/auth/microsoft/callback`; `http://localhost:3000/api/auth/microsoft/callback` locally) → **Configure**. Leave implicit-grant boxes unticked.
4. **Add the permissions** — **API permissions** → **Add a permission** → **Microsoft Graph** → **Delegated permissions** → tick `User.Read`, `Mail.Read`, `Calendars.Read`, `Files.Read.All`, `Tasks.Read`, `Team.ReadBasic.All` → **Add permissions**. Personal accounts consent instantly at sign-in (no approval exists to give). Only a work tenant may require **Grant admin consent** from IT.
5. **Make the secret and paste the keys** — **Certificates & secrets** → **New client secret** → copy the **Value** (shown once). Copy the **Application (client) ID** from Overview. Paste both (+ tenant ID or `common`) into the wizard — it verifies them with Microsoft before saving, then you tap **Continue with Microsoft**.

Env-var alternative: `MICROSOFT_CLIENT_ID`, `MICROSOFT_CLIENT_SECRET`, `MICROSOFT_TENANT_ID` (see `.env.example`). Redirect URI is always `${APP_URL}/api/auth/microsoft/callback`.

**Common errors (the login page maps these in plain words):** `redirect_uri_mismatch` → URI must match exactly; `invalid_client` → re-copy ID/secret (secrets expire); consent required → QuadReal IT grants admin consent in Entra.

**What syncs:** `GET /me/messages` (recent Outlook), calendar view (next 7 days), OneDrive recent/root files, first To Do list’s tasks. Tokens refresh automatically; Disconnect clears token + cache.

## AI setup (required for real accounts)

**In the app:** gate step 2 or Settings → Usage & keys → **Connect / change AI key** — 3 steps:

1. Pick a provider: **NVIDIA NIM** (default, free developer key), **OpenAI**, or a custom OpenAI-compatible/Azure endpoint.
2. Open the provider’s API-keys page (NVIDIA: https://build.nvidia.com/settings/api-keys → **Generate API Key**; key starts `nvapi-`).
3. Paste the key → **Save & test key** (live test request first; stored server-side in `data/store.json`, never sent to the browser).

Defaults (NVIDIA): base `https://integrate.api.nvidia.com/v1`, model `nvidia/nemotron-3-ultra-550b-a55b`, vision `nvidia/nemotron-3.5-super-vl-120b-a12b`; requests send `temperature > 0` and `enable_thinking: false` (the proven payload setting). Honest limits: free tiers are evaluation-only (~40 req/min for most NVIDIA models) and providers may collect prompts — use a QuadReal-approved paid/Azure endpoint for board-confidential material. Env vars: `NVIDIA_API_KEY` / `AI_API_KEY` / `OPENAI_API_KEY` (see `.env.example`).

## Project map

```text
app/
  page.tsx            landing (editorial masthead + ruled index, device-detect install CTAs, JSON-LD + FAQ)
  layout.tsx          metadata/OG/PWA, theme no-flash script
  login/              Continue with Microsoft / first-time wizard entry / explicit sample preview / OAuth error translations
  app/                Today, Ask, Drafts, Decisions, Focus, Library, Connectors, Settings (AppShell + ConnectGate)
  api/
    me/, health/
    auth/microsoft/ (+callback), auth/demo, auth/logout
    setup/microsoft/, setup/ai/        verified, server-side credential saving
    ai/ask/, ai/draft/                 metered (100 Ask / 50 Drafts per day, internal allowances)
    tasks/, tasks/[id]/, focus/, library/
    connectors/sync/, connectors/disconnect/
    account/export/, account/delete/
  privacy/, terms/    legal starting templates — review before wider use
  robots.ts, sitemap.ts   per-request from APP_URL / forwarded host (blocks /app and /api)
components/           AppShell, ConnectGate, MicrosoftSetupModal (5-step Entra wizard),
                      AiSetupModal, Dashboard/Ask/Drafts/Planner/Focus/Library/Connectors/Settings clients, …
lib/
  microsoft.ts        Entra OAuth + Graph sync (Mail/Calendar/Files/To Do) — Microsoft only, no Google code
  ai.ts               NVIDIA/OpenAI-compatible client + executive demo answers/draft polisher
  providers.ts        client-safe Microsoft 365 + AI catalog (scopes, blurbs)
  auth.ts             session cookies, demo user, daily meters
  config.ts, store.ts (QUADREAL_DATA_DIR), demo.ts (labelled sample), themes.ts, types.ts, format.ts, limits.ts, http.ts
public/               logos/ (QuadReal Quadrant + lockups), og.png, icons/, manifest.webmanifest, sw.js, screenshots/
Dockerfile, render.yaml, .env.example
```

## Deploy

One-click Render via `render.yaml`/`Dockerfile` (persistent disk at `/app/data`, ~Starter plan), or any Node host with a persistent disk — the store is a single JSON file, so serverless hosts need Postgres first. Set `APP_URL` to your public origin, register that exact origin’s `/api/auth/microsoft/callback` in Entra, and add keys either in-app or as env vars. Recommended before sharing a public instance: set `SETUP_TOKEN` so only the owner can change workspace keys.

## GitHub

Public repo: https://github.com/Matthew-Coding-165/skyline-quadreal · Public page (GitHub Pages, `docs/`): https://matthew-coding-165.github.io/skyline-quadreal/ — its buttons open the live app above.

```bash
gh repo create Matthew-Coding-165/skyline-quadreal --public --source=. --remote=origin --push
```

## Important limits before wider use

- **Storage:** single JSON file (`data/store.json`); needs one always-on container with persistent disk.
- **Sample preview is shared** and clearly labelled; in-app Entra/AI credentials are workspace-wide — prefer env vars + `SETUP_TOKEN` on shared deployments.
- **AI accuracy:** briefs/drafts can err; verify before external use. Demo mode (no key) deliberately does not invent analysis.
- **Legal:** privacy/terms are templates, not advice; replace with QuadReal-reviewed text and confirm retention rules for Board material.
- **Logos:** QuadReal Quadrant/lockups and Microsoft product names identify integrations/brand only.
