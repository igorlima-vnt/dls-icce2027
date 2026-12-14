# Companion page of the ICCE 2027 poster

Static page that the QR code of the poster points to. It holds what did not fit on the poster:
the full table of P@5 with exact, stem and semantic matching, the gains with 95% intervals, the
weights of the 14 features, the ablation, the speech recognition results, the cost on the phone,
the limitations, the BibTeX and the contact.

## Files

| File | Content |
|---|---|
| `index.html` | text of the page |
| `style.css` | layout and colors (same blue and orange as the poster) |
| `charts.js` | the charts, drawn in SVG, with the numbers of the paper |
| `assets/pipeline.png` | the main diagram of the poster |
| `assets/poster.pdf` | the poster; copy it again after each new version |
| `.nojekyll` | tells GitHub Pages to serve the files as they are |

No build step and no external dependency: the page works offline.

## Preview on this computer

```powershell
python -m http.server 8766 --directory topic-extraction-paper/poster/site
```

Then open http://localhost:8766.

## Publish on GitHub Pages

1. Create a public repository, preferably under the Venturus organization, for example `dls-icce2027`.
2. Copy the contents of this folder to the root of the repository and push them to `main`.
3. In the repository, open Settings > Pages, choose "Deploy from a branch", branch `main`, folder `/ (root)`, and save.
4. After a minute the page is at `https://<owner>.github.io/dls-icce2027/`. This is the address of the QR code.

The address only changes if the owner or the repository name changes, so define both before printing.

## Before printing the poster

- [ ] Address defined and page online.
- [ ] QR code in `poster.tex` pointing to the address, tested with two phones.
- [ ] Check with Venturus and TPV what may be public.

## Later

- [ ] Author version of the paper in `assets/`, after confirming the IEEE posting policy, and the
      "Paper (soon)" button in `index.html` turned into a link.
- [ ] Pages and DOI in the BibTeX after publication.
