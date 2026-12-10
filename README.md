# aravindpradee.me

Source of my portfolio site, [aravindpradee.me](https://aravindpradee.me). I am Aravind Pradeep, an AI Engineer
and M.Sc. Artificial Intelligence student at BTU Cottbus, Germany, available full-time from February 2027.

Current role: Technical Lead & AI Engineer at a pre-seed startup (since June 2026). Before that, AI Engineer at
Perinet GmbH (July 2024 to May 2026). First-author paper at Euromicro DSD 2026.

The page lists my projects with their evidence and limits, the paper, skills, experience and contact details.
Each project card says what was measured, on how many examples, and where it breaks.

## How it is built

- One page, `index.html`, with all CSS and JavaScript inline. Plain HTML, CSS and JS: no framework, no build step.
- Fonts: Archivo and Martian Mono from Google Fonts. Light and dark themes follow the OS setting or the toggle.
- `activity.json` holds the last commit and latest CI result for the featured repos. A scheduled GitHub Actions
  workflow (`.github/workflows/activity.yml`) rewrites it daily; the page reads it from the same origin.
- Visit counts use GoatCounter (no cookies). The counting script is served from this repo (`js/goatcounter-count.js`).
- An "Ask about me" chat window on the page answers from the page's own text with a small keyword matcher. It does
  not call a language model, and chat text is never sent anywhere.
- Hosted on GitHub Pages from `main`, with the custom domain in `CNAME`.

## Files

| Path | What |
|---|---|
| `index.html` | the site |
| `404.html` | not-found page, same look as the site |
| `activity.json` | repo activity, updated by the workflow |
| `Aravind_Pradeep_AI_Engineer.pdf` | résumé |
| `og.png`, `favicon.*`, `apple-touch-icon.png` | share image and icons |
| `sitemap.xml`, `robots.txt`, `CNAME` | search and domain files |

## Run it locally

Open `index.html` in a browser, or serve the folder to test the `activity.json` fetch:

```bash
python -m http.server 8000
```

## Notes

The numbers on the page come from the project repos (linked on each card). If a number there changes, the card
and the chat answers in `index.html` need the same edit.
