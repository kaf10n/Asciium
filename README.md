<p align="center">
  <img src="docs/preview/asciium.png" width="100%" alt="Asciium — A world made of characters. Rings of Iona rendered in ASCII.">
</p>

<p align="center">
  Animated ASCII and pixel art for every new tab in Chrome and Edge.<br>
  <strong>725 offline scenes</strong> · No account · No analytics
</p>

<p align="center">
  <a href="#install">Install RC5</a> &nbsp; · &nbsp;
  <a href="#discover">Discover</a> &nbsp; · &nbsp;
  <a href="#studio">Studio</a> &nbsp; · &nbsp;
  <a href="#keyboard">Keyboard</a>
</p>

| Rings of Iona · Dense ASCII | The Ashen Watch · Pixel art |
| :---: | :---: |
| [![A ringed planet behind the Matrix clock and Terminal search bar](docs/preview/rings-of-iona.png)](docs/preview/rings-of-iona.png) | [![A knight facing a moonlit castle behind the Swiss clock and Studio search bar](docs/preview/ashen-watch.png)](docs/preview/ashen-watch.png) |

<details>
<summary>See The Ashen Watch in motion</summary>

![Birds and embers drift across the valley between the knight and the castle.](docs/preview/ashen-watch.gif)

</details>

## Install

**1.0.0-rc.5** (package version 0.9.14) runs locally on desktop. No account or build step required.

1. [Download the ZIP](https://github.com/kaf10n/Asciium/archive/refs/heads/main.zip) and extract it somewhere you’ll keep it.
2. Open `chrome://extensions` in Chrome or `edge://extensions` in Edge.
3. Turn on **Developer mode**, then choose **Load unpacked**.
4. Select the extracted folder that contains `manifest.json`. Open a new tab and keep the change if prompted.

To update, replace the files in that same folder and click **Reload** on Asciium’s extension card. Disable the extension to restore your previous new tab.

## What’s new in RC5

- The clock greets you by time of day. In **Settings**, type your own greeting, clear the field to restore the automatic message, or switch it off.
- Studio supports arrow-key tab navigation and individual slider resets. You can reorder shortcuts and reset adjustments without losing your layout.
- Discover keeps your filters when you pin a scene. Compact search and the Swiss clock have improved alignment on smaller screens.

## New tab

Open the grid and choose **Settings** to preview Matrix, LED and Swiss. New installs pair Matrix with the Studio search bar. Retired clock styles switch to Matrix on upgrade.

![Matrix, LED and Swiss clock previews](docs/preview/clocks.png)

Press **S** to open Studio. Choose **Top**, **Middle** or **Bottom** to move the search bar and see the layout change immediately. Compact expands when focused. Turn on **Show shortcuts** to add up to six links. You can hide search and shortcuts separately without losing your links.

Press **/** to search or open a web address. The orange magnifier switches between web search and local themes. Web searches use your browser’s default provider. Older provider choices are ignored when you upgrade.

Type **:moon** to find a wallpaper locally. Use **↑** and **↓** to move through up to four matches and **Enter** to apply one. This adds it to your Library if needed. For the full list, open Discover.

<details>
<summary>See local theme search over Train at Dusk</summary>

![Searching for :moon shows four local theme suggestions.](docs/preview/theme-search.png)

</details>

Click the scene title to open Library. Hover over the scene title or focus it with Tab to reveal the playback controls. Use these controls to change scenes, pause or resume animation, and toggle fullscreen. Settings can hide the clock or search bar, switch to 12-hour time or show seconds.

Double-click empty wallpaper to hide the interface for this tab. Double-click again or press **Esc** to return. The clock and search automatically gain shading over bright artwork.

Choose **Library → On new tab → Daily favourite** to cycle through starred scenes once per local calendar day. With no stars the last scene stays in place. Manual changes apply to the current tab.

Enable **Settings → Quick rendering (A)** to switch between original artwork and Dense ASCII. This is off by default. Text-only catalogue entries, Signal Tide and personal media are excluded.

## Discover

Start with the **17 scenes** in Library or open the grid in the top-right corner and choose **Discover**. The full collection includes **9 Asciium originals** and **716 pieces from [ASCII Magic](https://github.com/kailashsr38/ascii-magic-art)**. All 725 work offline.

| Discover | Studio |
| :---: | :---: |
| [![Featured scenes beside Moonlit Sea](docs/preview/discover.png)](docs/preview/discover.png) | [![Studio controls beside Willowmere with the LED clock](docs/preview/studio.png)](docs/preview/studio.png) |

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
| <kbd>/</kbd> | Focus search. Enter a URL or use your browser’s default search. |
| <kbd>:</kbd> | Find a theme offline. Use the arrow keys and Enter to apply it. |
| <kbd>Esc</kbd> | Clear the search field. Press again to leave it. |
| <kbd>←</kbd> <kbd>→</kbd> | Move through your Library |
| <kbd>Space</kbd> | Pause or resume animation |
| <kbd>A</kbd> | Switch rendering if enabled in Settings |
| <kbd>S</kbd> | Open Studio |
| <kbd>F</kbd> | Toggle fullscreen |

## Privacy and security

Asciium requests only the **search** permission to submit searches via the browser. It requests no host access. See the [privacy policy](PRIVACY.md). It blocks web addresses with embedded login details instead of submitting them as searches. Keep passwords, tokens and private links out of the search box. See [SECURITY.md](SECURITY.md) for reporting and limits.

Submit links on their own. Searches with embedded HTTP or HTTPS links are blocked to avoid sharing private URLs. Search terms go to the browser’s default provider when you submit. Asciium has no analytics and loads its artwork locally. Dashboards and charts show sample data.

**Settings → Export settings** saves your preferences, pins, favourites and added scenes as JSON. Personal media stays in the browser. Asciium stores one original file, including any audio track, in IndexedDB. Use **Remove local scene** to delete it.

<details>
<summary><strong>Development and testing</strong></summary>

The extension uses plain JavaScript modules. After editing files, reload the unpacked extension and open a fresh tab.

- [app.js](app.js) handles the controls, settings and navigation. [home.js](home.js) draws the clock and manages theme suggestions. [search.js](search.js) routes searches and URLs.
- [selection.js](selection.js) holds the featured order and style recommendations. [catalog.js](catalog.js) maps stable IDs to local artwork. [covers.js](covers.js) renders thumbnails.
- [scene.js](scene.js) runs the animation loop and draws Signal Tide. [framing.js](framing.js) calculates the canvas size. Hidden tabs stop drawing, and reduced motion starts playback paused.
- [coast.js](coast.js) draws Last Light. [plates.js](plates.js) renders seven other originals in pixel art and samples them for character rendering. [nocturnes.js](nocturnes.js) preserves the Classic ASCII drawings.
- [letters.js](letters.js) renders coloured glyphs. [media.js](media.js) samples personal images and video.

Run these checks from the repository root with Node.js 24. The rest of the [test suite](tests) covers individual scenes, animation and resolution.

```sh
node tests/catalog.mjs
node tests/discover.mjs
node tests/search.mjs
node tests/home.mjs
node tests/greeting.mjs
node tests/ui.mjs
node tests/styles.mjs
node tests/clock.mjs
node tests/daily.mjs
node tests/layout.mjs
node tests/security.mjs
node tests/media.mjs
```

</details>

### Build a store ZIP

Run `python tests/package.py` from the repository root with Python 3. The archive contains runtime files, artwork, attribution and privacy information. It excludes development files and preview images.

## Credits

Built by [kaf10n](https://github.com/kaf10n). The first search bar was inspired by [ASCII Animals](https://github.com/Pawan-webdeveloper/Ascii-Animals-extension).

[ASCII Magic](https://github.com/kailashsr38/ascii-magic-art) supplies the renderer, toolkit and 716 pieces, including eight adapted for the starter Library. See the [upstream license](vendor/LICENSE) and [attribution notes](vendor/NOTICE).

The photographs behind *Starry Ridge* by [Vincentiu Solomon](https://unsplash.com/photos/ln5drpv_ImI) and *Ocean Sunset* by [César Couto](https://unsplash.com/photos/ZGx6vRlEySY) remain under the [Unsplash License](https://unsplash.com/license).
