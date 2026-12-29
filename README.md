<p align="center">
  <img src="icons/128.png" width="64" height="64" alt="">
</p>

<h1 align="center">Asciium</h1>

<p align="center">
  <strong>A world made of characters.</strong><br>
  Animated ASCII and pixel art for your new tab in Chrome and Edge.
</p>

<p align="center">
  <a href="#install">Install the preview</a> &nbsp; · &nbsp;
  <a href="#discover">Discover</a> &nbsp; · &nbsp;
  <a href="#studio">Studio</a> &nbsp; · &nbsp;
  <a href="#keyboard">Keyboard</a>
</p>

![The Ashen Watch in Asciium. A knight stands across the valley from a moonlit castle as birds and embers drift past.](docs/preview/ashen-watch.gif)

<p align="center"><em>The Ashen Watch</em> &nbsp; · &nbsp; Asciium Original &nbsp; · &nbsp; Pixel art</p>

## Install

**v0.9.3 preview** runs locally on desktop. No account or build step required.

1. [Download the ZIP](https://github.com/kaf10n/Asciium/archive/refs/heads/main.zip) and extract it somewhere you’ll keep it.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Turn on **Developer mode**, then choose **Load unpacked**.
4. Select the extracted folder that contains `manifest.json`. Open a new tab and keep the change if prompted.

To update, replace the files in that same folder and click **Reload** on Asciium’s extension card. Disable the extension to restore your previous new tab.

## Discover

Start with the **17 scenes** in Library or open the grid in the top-right corner and choose **Discover**. The full collection includes **9 Asciium originals** and **716 pieces from [ASCII Magic](https://github.com/kailashsr38/ascii-magic-art)**. All 725 work offline.

![Last Light, a lighthouse at sunset, beside the Discover panel with eight featured scenes.](docs/preview/discover.png)

- **Preview** a scene by hovering over its thumbnail. In Discover, select it and choose **Apply** or **Add & apply** to keep it.
- **Pin** brings a scene to the front of Discover on this device.
- **Star** scenes in Library and choose **On new tab → Rotate favourites** for a different favourite each time you open a tab.

## Studio

Open **Rings of Iona** in Library, close the panel, then press **S**. Switch **Rendering** between **Pixel art** and **Dense ASCII** to see how the rings and shadows change.

| Pixel art | Dense ASCII |
| :---: | :---: |
| ![Rings of Iona with solid violet bands and a small crescent moon](docs/preview/iona-pixel.png) | ![The same view of Iona with the rings and planet drawn in coloured characters](docs/preview/iona-dense.png) |

Asciium remembers the rendering style for each scene. **Auto** picks a starting style. Speed, brightness, contrast, density and palette are shared across scenes.

Under **Framing**, use **Fit whole scene** to keep every edge or **Fill screen** to cover the window. **Auto** fills scenic wallpapers when at least 85% of the frame stays visible.

To try your own artwork, open **Studio → Personal scene** and choose a PNG, JPEG, WebP, MP4 or WebM file up to 20 MB. Videos loop silently.

## Keyboard

Click the page first if your browser’s address bar has focus.

| Key | Action |
| --- | --- |
| <kbd>/</kbd> | Focus search. Enter a URL or search with Google, DuckDuckGo or Bing. |
| <kbd>Esc</kbd> | Clear the search field. Press again to leave it. |
| <kbd>←</kbd> <kbd>→</kbd> | Move through your Library |
| <kbd>Space</kbd> | Pause or resume animation |
| <kbd>S</kbd> | Open Studio |
| <kbd>F</kbd> | Toggle fullscreen |

## Privacy and security

Asciium requests no extension or host permissions. It blocks web addresses with embedded login details instead of submitting them as searches. Keep passwords, tokens and private links out of the search box. See [SECURITY.md](SECURITY.md) for reporting and limits.

Search terms go to the selected provider when you submit. Asciium has no analytics and loads its artwork locally. Dashboards and charts show sample data.

**Settings → Export settings** saves your preferences, pins, favourites and added scenes as JSON. Personal media stays in the browser. Asciium stores one original file, including any audio track, in IndexedDB. Use **Remove local scene** to delete it.

<details>
<summary><strong>Development and testing</strong></summary>

The extension uses plain JavaScript modules. After editing files, reload the unpacked extension and open a fresh tab.

- [app.js](app.js) handles the controls, settings and navigation. [search.js](search.js) routes searches and URLs.
- [selection.js](selection.js) holds the featured order and style recommendations. [catalog.js](catalog.js) maps stable IDs to local artwork. [covers.js](covers.js) renders thumbnails.
- [scene.js](scene.js) runs the animation loop and draws Signal Tide. [framing.js](framing.js) calculates the canvas size. Hidden tabs stop drawing, and reduced motion starts playback paused.
- [coast.js](coast.js) draws Last Light. [plates.js](plates.js) renders seven other originals in pixel art and samples them for character rendering. [nocturnes.js](nocturnes.js) preserves the Classic ASCII drawings.
- [letters.js](letters.js) renders coloured glyphs. [media.js](media.js) samples personal images and video.

Run these checks from the repository root with Node.js 24. The rest of the [test suite](tests) covers individual scenes, animation and resolution.

```sh
node tests/catalog.mjs
node tests/discover.mjs
node tests/search.mjs
node tests/security.mjs
```

</details>

## Credits

Built by [kaf10n](https://github.com/kaf10n) with AI assistance. The search design takes inspiration from [ASCII Animals](https://github.com/Pawan-webdeveloper/Ascii-Animals-extension).

[ASCII Magic](https://github.com/kailashsr38/ascii-magic-art) supplies the renderer, toolkit and 716 pieces, including eight adapted for the starter Library. See the [upstream license](vendor/LICENSE) and [attribution notes](vendor/NOTICE).

The photographs behind *Starry Ridge* by [Vincentiu Solomon](https://unsplash.com/photos/ln5drpv_ImI) and *Ocean Sunset* by [César Couto](https://unsplash.com/photos/ZGx6vRlEySY) remain under the [Unsplash License](https://unsplash.com/license).
