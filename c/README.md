# Creator partner pages — `recipics.app/c/<code>/`

One folder per creator. The page is a static template: `c/creator.js` renders the folder's `creator.json` with `c/creator.css`. No build step.

## Add a creator (only after they've signed the license and their offer code exists)
1. `cp -R c/_template c/<code-lowercase>`.
2. Add `creator.json` (copy `c/demo/creator.json`; drop `"demo": true`), `avatar.jpg` and one image per recipe (≤ 800 px JPEG).
3. `"code"` must equal the App Store offer code exactly. The orange button redeems it.
4. Each recipe's `"source"` is the creator's post or recipe page. "Open in ReciPics" sends it to the app's existing URL import (`recipics://import?url=…`), which reads captions, spoken recipes and on-screen text.
5. Check it locally with `python3 -m http.server 8000` → `http://localhost:8000/c/<code>/` (add `?lang=de` for German).

`c/demo/` is a placeholder (generated images, fake links, code DEMO, `noindex`). Never publish it as a real offer.

**Publishing:** GitHub Pages serves `develop`, so merging = live.
