# Chief Smoke Shop — chiefsmokeshop.com

One-page site (Neon Night design) by Hustle Graphics. Plain HTML/CSS/JS, no build step.

```
index.html      ← all page content (address, hours, phone, brands, contact form)
css/style.css   ← styles
js/main.js      ← age gate, open/closed badge, directions links, contact form
images/         ← logo, hero sign, map, brand logos, favicons, share image
fonts/          ← Archivo Black (headline font, self-hosted)
```

## 1. Hook up the contact form (free — Formspree)
1. Sign up at https://formspree.io with the email that should receive messages.
2. **New Form** → copy the form ID (e.g. `xyzabcd`).
3. In `index.html`, search `YOUR_FORM_ID` and replace it. Also change `data-fallback-email` to the same email.

## 2. Publish on GitHub Pages (free)
1. Create a GitHub account (or use yours) → **New repository** → name `chief-smoke-shop` → **Public** → Create.
2. On the empty repo page click **uploading an existing file**, drag in **everything inside this folder**
   (index.html, css, js, images, fonts, .nojekyll, README.md) → **Commit changes**.
3. Repo **Settings → Pages** → Source: *Deploy from a branch* → Branch `main`, folder `/ (root)` → **Save**.
4. After ~1 minute it's live at `https://<username>.github.io/chief-smoke-shop/`.

## 3. Point chiefsmokeshop.com at it
1. Repo **Settings → Pages → Custom domain** → type `chiefsmokeshop.com` → Save.
2. At the domain registrar (GoDaddy, Namecheap, Squarespace, etc.) set DNS:

| Type  | Host  | Value |
|-------|-------|-------|
| A     | @     | 185.199.108.153 |
| A     | @     | 185.199.109.153 |
| A     | @     | 185.199.110.153 |
| A     | @     | 185.199.111.153 |
| CNAME | www   | `<username>.github.io` |

   Remove any old A / CNAME records for `@` and `www` that point elsewhere (e.g. a parked page).
3. Wait for DNS (minutes to a few hours). When GitHub shows the check mark, tick **Enforce HTTPS**.

## Making changes later
Edit a file on github.com (pencil icon) → Commit. The site updates in about a minute.
- **Hours:** the `#hours` table in `index.html` — change the visible text *and* `data-open` / `data-close` (24-hour time).
- **Address:** `#shopAddress` — visible text *and* `data-address` (drives the Get Directions links). Also update the JSON-LD block in `<head>`.
- **21+ age gate:** delete the `#ageGate` block to turn it off.
