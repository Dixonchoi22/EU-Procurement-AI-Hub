# EU Procurement AI Hub

Sci-fi HUD console for gategroup EU Procurement — specialist Copilot Agents,
everyday productivity tips, practical use cases, responsible-use checks and the
licence request route.

**Live site:** https://dixonchoi22.github.io/EU-Procurement-AI-Hub/

---

## Two ways to use it

| | |
|---|---|
| **Online** | Open the live URL above. |
| **Offline** | Download [`EU-Procurement-AI-Hub.html`](EU-Procurement-AI-Hub.html) — one self-contained file (CSS, JS, logo and hero video all inlined). Double-click it; it runs from any folder with no server and no internet. There is also a **Download offline copy** button in the site footer. |

---

## Configuring the agent and portal links

Every launch button is a placeholder until a real URL is supplied. All five live
in **one place** at the top of `app.js`:

```js
var LINKS = {
  contractReview:       "#",
  supplierFinder:       "#",
  halalChecker:         "#",
  negotiationAssistant: "#",
  licenceRequest:       "#"
};
```

Replace a `"#"` with the real URL and that button activates itself on the next
page load — it becomes clickable, opens in a new tab, and its label changes from
*"Launch link coming soon"* to *"Launch Agent"* (or *"Request an AI licence"* for
the licence portal). No other edit is needed.

After editing, rebuild the offline copy so it stays in sync:

```bash
node build-standalone.js
```

---

## Files

```
index.html               the page
styles.css               all styling
app.js                   interactions + LINKS config
assets/
  gategroup-logo.png
  hero-loop.mp4          scroll-scrubbed hero footage
build-standalone.js      bundles everything into the single-file offline copy
EU-Procurement-AI-Hub.html   the generated offline copy (committed, downloadable)
.nojekyll                tells GitHub Pages to serve files as-is
project/, chats/         original Claude Design handoff bundle (source of truth)
```

---

## Deployment

GitHub Pages serves the `main` branch root. Any push to `main` redeploys within
a minute or two. Settings → Pages → *Deploy from a branch* → `main` / `/ (root)`.

The files must sit **unpacked at the root**. Pages serves `index.html` as it
finds it and does not extract archives, so a root holding only a `.zip` gives
Pages nothing to serve and every URL returns 404.

The build is queued, not immediate, and has been seen to start several minutes
after the push — a site still serving the old version a minute later has not
necessarily failed. If it has not caught up after that, check Settings → Pages
for a repository setup error; an invalid custom domain raises a banner there and
needs clearing before the site will behave.
