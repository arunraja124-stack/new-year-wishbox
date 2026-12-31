# New Year WishBox 🎁

A tiny personalized New Year surprise website — one static page, no build step.

## What it does

1. **Gift box** — tap to open, with confetti, a gentle chime, and a countdown to 2027.
2. **Happy New Year** — a cute party-cat greeting.
3. **Photobooth memory** — camera-flash reveal of a polaroid slideshow with your
   caption. Add many photos in Customize (saved on that device), or host photos
   in this repo with a `photos.json` manifest so every receiver sees the surprise:

   ```json
   [
     {"src": "photos/1.jpg", "caption": "First memory ✨"},
     {"src": "photos/2.jpg", "caption": "Second memory 💖"}
   ]
   ```
4. **Secret letter** — a wax-sealed envelope that opens into a personal letter.
5. **Finale** — three wishes for the year, replay, and share.

## Personalize it

Tap **✏️ Customize** on the page, fill in the recipient, sender, caption, and
letter, then copy the personal link. The personalization travels inside the
link itself, for example:

```
https://arunraja124-stack.github.io/new-year-wishbox/?to=Priya&from=Arun&caption=Our+first+memory+of+2027&letter=Happy+New+Year!
```

## Deploy (GitHub Pages)

This repo is a plain static site. In the repository settings, enable
**Settings → Pages → Deploy from a branch → `main` / (root)** and the site
goes live at `https://arunraja124-stack.github.io/new-year-wishbox/`.

Made with 💖 by Arun.
