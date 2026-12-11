# Deadlock Guessr

A GeoGuessr-style game for the Deadlock map. Each round shows a screenshot, players tap where it was taken, and they score up to 5,000 points by distance. A game is 5 rounds.

## Files

- `index.html`: the game
- `tag.html`: the tagging tool (not linked from the game)
- `map.js`, `style.css`: shared code and styles
- `map.png`: the map players guess on
- `shots.json`: the list of screenshots and their true locations
- `shots/`: put your screenshot images here

## Adding screenshots

1. Rename your screenshots to plain names, e.g. `01.jpg`, `02.jpg`. Avoid spaces and symbols.
2. Open `tag.html` on the live site (or locally, see below) and click **Choose screenshots**.
3. Tap each screenshot's true spot on the map. **Next untagged** jumps to the next one. Tags are saved in your browser as you go.
4. Click **Download shots.json**.
5. Put the images in the `shots/` folder and replace `shots.json` with the downloaded file. Commit and push.

To add more later, open `tag.html`, click **Load existing shots.json**, choose your current file, add the new screenshots, tag them, and download again.

## Putting it on GitHub Pages

1. Create a new public repository on GitHub.
2. Upload every file and folder in this zip to the repository root (**Add file → Upload files**, then drag them in).
3. Go to **Settings → Pages**. Under **Build and deployment**, set Source to **Deploy from a branch**, choose `main` and `/ (root)`, and save.
4. After a minute or two the site is live at `https://<your-username>.github.io/<repo-name>/`.

## Testing on your computer

Opening `index.html` straight from a folder won't load `shots.json`, because browsers block that. Run a small local server in the folder instead:

```
python -m http.server
```

Then open http://localhost:8000.

## Tweaks

- Rounds per game: `ROUNDS` in `index.html`.
- Scoring: the `score` function in `index.html`. Distance is measured as a fraction of the map's width; a larger `0.12` makes it more forgiving.
