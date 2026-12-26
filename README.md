# TandemTabs website

The landing page for [TandemTabs](https://github.com/tandemtabs/TandemTabs), a free, open-source
macOS menu-bar app that tabs together windows from any Mac app.

It's one static page with no build step, no dependencies and no analytics.

```
index.html              the page
assets/style.css        styles: brand orange #FF6B00 on ink #121214, dark by default, light via prefers-color-scheme
assets/main.js          download links (direct DMG once a release exists), demo fallback, hero tab animation
assets/app-icon.png     the app icon (256 px), header and touch icon
assets/wordmark.png     the TandemTabs wordmark (footer)
assets/favicon.svg      favicon, drawn after the app icon
assets/demo-poster.svg  video poster and "coming soon" fallback
assets/og-image.png     1200×630 social preview image
.github/workflows/pages.yml  deploys the repo root to GitHub Pages on push to main
```

## Preview locally

```sh
python3 -m http.server 8000
# open http://localhost:8000
```

Use a local server rather than opening `index.html` directly, so the video and asset paths
behave as they will on GitHub Pages.

## Adding the demo video

**Option A: self-hosted MP4 (default).** Save the video as `assets/demo.mp4` (H.264, ideally
under ~20 MB) and commit it. Nothing else needs to change: the "coming soon" overlay only
appears when that file fails to load. You can also replace `assets/demo-poster.svg` with a
real frame from the video (update the `poster` attribute in `index.html` if you change the file name).

**Option B: YouTube.** In `index.html`, find the `DEMO VIDEO` comment inside the video section:

1. Delete the `<video>…</video>` element.
2. Uncomment the `<iframe>` below it and replace `VIDEO_ID` with your video's ID
   (the part after `watch?v=`).

`main.js` does nothing when there's no `<video>`, so the overlay won't appear. The embed uses
`youtube-nocookie.com`.

## Deploying (GitHub Pages)

The workflow in `.github/workflows/pages.yml` publishes the repo root whenever `main` is pushed.

- **GitHub Pages on a free plan requires the repository to be public.** Private repos
  need a paid plan (Pro, Team or Enterprise).
- Turn it on once in **Settings → Pages → Build and deployment → Source: GitHub Actions**,
  then push to `main` or run the workflow manually from the Actions tab.
- The site will be served at `https://tandemtabs.github.io/TandemTabs-site/`. If you use
  a different URL or a custom domain, update the `canonical`, `og:url` and `og:image` URLs in
  `index.html`. For a custom domain, add a `CNAME` file containing the domain.

## License

[MIT](LICENSE) © TandemTabs contributors
