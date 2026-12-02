# Working in this repo

Interactive components for semarchy.com. Everything in `site/` is published to GitHub Pages, and WordPress pages embed each component with an iframe in a Content with Script → Custom Code block. README.md covers setup and the WordPress side.

## Rules

- Only `site/` is published. Keep drafts, notes and snippets outside it.
- Each component lives in `site/components/<lowercase-hyphenated-name>/` with its own `index.html`, CSS and JS. Start from `templates/component/`.
- Every component page has `<html lang="en">`, a viewport meta tag and `<meta name="robots" content="noindex, indexifembedded">`. It loads `../../shared/brand.css` before its own CSS, and `../../shared/embed.js` before its own script.
- Use the tokens in `site/shared/brand.css` for colors and fonts, not new hard-coded colors. Orange is an accent only, never for negatives.
- Links to semarchy.com use absolute URLs with `target="_top"`. No `#` placeholder links.
- Plain HTML, CSS and vanilla JavaScript. No build step, no frameworks, and no external scripts. Google Fonts is the only outside resource.
- Components must work from 360px to 1296px wide. The iframe is as wide as the WordPress column, so media queries follow the column width.
- Accessibility basics: real `<button>`s for anything clickable, `aria-pressed` and `aria-controls` on toggles, visible focus, and arrow-key support where it makes sense.
- Copy: take it from the approved design canvas. Don't invent claims, statistics, customer names or quotes. Label anything not shipped yet "Direction". No em dashes.
- Run `node scripts/check.mjs` before every commit. It must pass.

## Workflow

- Work on a branch and open a pull request with the checklist filled in. Merging to `main` publishes within a minute or two.
- Preview locally with `python3 -m http.server --directory site`, then open http://localhost:8000. Check full width (1296px), a narrow column (840px) and a phone (375px).
- When you add a component, also add it to the gallery (`site/index.html`) and add a WordPress snippet in `wordpress-snippets/`: a one-line version plus a readable copy in `src/`. Copy the maturity explorer's.
- Never paste anything into WordPress, and never change Cloudflare or DNS. Hand those steps back to a person.
