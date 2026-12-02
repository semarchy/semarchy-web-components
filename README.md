# Semarchy web components

Interactive components for semarchy.com: things like the maturity explorer that need more than WordPress can do on its own. Each component is a small standalone web page. GitHub Pages hosts them, and WordPress pages show them through an iframe in a **Content with Script → Custom Code** block, the same way the Walnut demos are embedded.

Because each component runs in its own frame, the theme's styles can't change how it looks, and it looks the same on every page.

```
Design canvas (review and comments)  →  this repo (the code)  →  GitHub Pages (public address)  →  iframe in WordPress
```

## What's in here

| Path | What it is |
|---|---|
| `site/` | Everything that gets published. Nothing outside this folder goes live |
| `site/index.html` | Gallery of every component, for reviewers. Hidden from search engines |
| `site/shared/brand.css` | Brand colors, fonts and base styles every component uses |
| `site/shared/embed.js` | Tells WordPress how tall the component is, and makes links open in the main window |
| `site/components/maturity-explorer/` | The first component |
| `wordpress-snippets/` | What to paste into WordPress, one file per component (one-line versions to paste, readable versions in `src/`) |
| `templates/component/` | Starting point for a new component |
| `scripts/check.mjs` | Automatic checks that run on every change |
| `.github/workflows/publish.yml` | Runs the checks, and publishes `site/` whenever `main` changes |

## Before you start

- [ ] **Approval for a public repo** from whoever owns Semarchy's GitHub organization. The repo and the pages are public and carry Semarchy's name.
- [ ] **Decide the address.** GitHub gives you `https://<org>.github.io/semarchy-web-components/` for free. A custom address like `components.semarchy.com` needs one DNS record from whoever manages semarchy.com's DNS (see "Custom address" below). You can start on the free address and switch later.

## One-time setup (about 15 minutes)

1. In Semarchy's GitHub organization, create a new repository called `semarchy-web-components`. Set it to **Public**, because GitHub Pages is only free for public repos.
2. Upload everything in this folder, including the hidden `.github` folder. Pushing with git or GitHub Desktop is easiest, since the web uploader can skip hidden folders.
3. In the repo, go to **Settings → Pages**, and under **Build and deployment → Source**, choose **GitHub Actions**.
4. Open the **Actions** tab. The "Check and publish" run should turn green within a minute or two. If it was waiting on step 3, click **Run workflow** to run it again.
5. **Settings → Pages** now shows your site's address. Open it to see the gallery, then add `components/maturity-explorer/` to the address to see the component on its own.

## Putting a component on a WordPress page

1. Open `wordpress-snippets/maturity-explorer.html` in a text editor.
2. Replace `YOUR-SITE` with your address without `https://`, for example `semarchy.github.io/semarchy-web-components`.
3. In WordPress, add a **Content with Script** block. Leave its Main Headline, Description and button empty, and set the background to **White**. If you want **OffWhite**, add `?bg=offwhite` to the end of the address in the snippet.
4. Paste the snippet into **Custom Code** (Text tab), save and preview. Like everything in Custom Code, it appears after you scroll or move the mouse, or after 5 seconds.

The frame sizes itself to the component, including on phones. If WordPress won't save the snippet, use `maturity-explorer-fixed-height.html` instead: it's the iframe alone, at a fixed 1150px height.

You only paste a snippet once. After that, changes to the component show up on every page that embeds it once they're published.

## Making a change

1. Make the change on a branch and open a pull request. Claude Code can do this for you: describe the change and point it at this repo.
2. The checks run automatically. Fix anything they flag.
3. Have someone review it using the checklist in the pull request, then merge.
4. Merging publishes the change. It's live within a minute or two.

## Adding a new component

1. Copy `templates/component/` to `site/components/<name>/`, using a lowercase, hyphenated name such as `speed-ladder`.
2. Build the component, and replace every `TODO`. The checks fail until they're gone.
3. Add it to the gallery in `site/index.html`.
4. Copy `wordpress-snippets/maturity-explorer.html`, change the folder name in the address and the iframe title, and save it as `wordpress-snippets/<name>.html`.

Rules the checks enforce:
- `noindex, indexifembedded` on every component page. Google won't list the page on its own, but may index its text as part of the semarchy.com page that embeds it.
- Every page loads the shared `brand.css` and `embed.js`.
- Links to semarchy.com open in the main window (`target="_top"`).
- No `#` placeholder links, `TODO`s, "Needs clearance" tags, placeholder text or em dashes.

## Custom address (optional)

1. Ask whoever manages semarchy.com's DNS for a CNAME record: `components` pointing to `<org>.github.io`.
2. In **Settings → Pages → Custom domain**, enter `components.semarchy.com`, then tick **Enforce HTTPS** once it's available.
3. Update the address in your WordPress snippets.

## Notes

- **Fonts** load from Google Fonts, the same way semarchy.com loads them today. To host them yourselves later, add the font files to `site/shared/fonts/` and swap the font link in each page.
- **Analytics:** components can report clicks to the WordPress page with `SemarchyEmbed.track(...)`, and the maturity explorer already reports which stage was opened. Nothing listens yet. Connecting it to your analytics is a later step.
- **Cloudflare Pages** is an alternative host, since the site already uses Cloudflare. Point it at this repo, set the output folder to `site`, and add a `_headers` file to allow embedding only on semarchy.com. It also gives every pull request its own preview link.
- **Checking locally:** run `node scripts/check.mjs`. To view the gallery, run `python3 -m http.server --directory site` and open `http://localhost:8000`.
