# aravindpradee.me

Source of my portfolio site, [aravindpradee.me](https://aravindpradee.me). I am Aravind Pradeep, an AI Engineer
and M.Sc. Artificial Intelligence student at BTU Cottbus, Germany, available full-time from March 2027.

Current role: Technical Lead & AI Engineer at a pre-seed startup (since June 2026). Before that, AI Engineer at
Perinet GmbH (July 2024 to May 2026). First-author paper at Euromicro DSD 2026.

The page lists my projects with their evidence and limits, the paper, skills, experience and contact details.
Each project says what was measured, on how many examples, and where it breaks. Several of them can be tried on
the page itself, on recorded data: nothing on the page calls a model.

## How it is built

- One page, `index.html`, with all CSS and JavaScript inline. Plain HTML, CSS and JS: no framework, no build step.
- The page is one storyboard. `index.html` draws the frames, the line between them and the figure in each scene with the pen from `recap/recap.js`.
- Fonts: Schibsted Grotesk for text, Shantell Sans inside the drawings (both OFL), subsets served from `fonts/`. Light and dark themes follow the OS setting or the toggle.
- `activity.json` holds the last commit and latest CI result for the featured repos. A scheduled GitHub Actions
  workflow (`.github/workflows/activity.yml`) rewrites it daily; the page reads it from the same origin.
- Visit counts use GoatCounter (no cookies). The counting script is served from this repo (`js/goatcounter-count.js`).
- The photo demo below the first screen replays a recorded run of the published Fusion checkpoint on four public photos.
- `media/` holds screen recordings of the real apps. They load only when you reach or start them.
- `recap/` is the drawn half-minute recap on the first screen. It plays once, without sound, and has a pause button. The page itself
  carries its first picture as SVG, which stays when motion is off or JavaScript is missing.
- `ask/ask.js` answers questions in the "Ask me" section. It compares a question with prepared ones in the browser (BM25, typo repair,
  some German) and shows the closest prepared answer, or says it has none. No language model and no request; it loads when the section is near.
  GoatCounter gets one plain "used" count per visit, never the question.
- The conference talk loads from youtube-nocookie.com only after a click.
- Hosted on GitHub Pages from `main`, with the custom domain in `CNAME`.

## Files

| Path | What |
|---|---|
| `index.html` | the site |
| `404.html` | not-found page, same look as the site |
| `media/`, `recap/`, `fonts/` | clips, drawn recap, fonts |
| `ask/` | prepared answers and their matcher |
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

The numbers on the page come from the project repos (linked beside each one). If a number there changes, `index.html`, `ask/ask.js` and the
recap notes need the same edit.
