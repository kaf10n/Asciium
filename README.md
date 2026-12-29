# Asciium 0.8
A world made of characters.

## Desktop extension
Extract the archive into a permanent folder. In Chrome, open chrome://extensions.
Enable Developer mode, select Load unpacked and choose the folder containing manifest.json.
Open a new tab. If Chrome asks you to keep the change, choose Keep it.
Disable Asciium to undo the override. The extension uses local modules and needs no build.

## Search
Press / while the page has focus, or click the frosted field. Enter a URL or search terms.
Press Enter or the up arrow button to submit. Escape clears text, then releases focus.
Settings lets you choose Google, DuckDuckGo or Bing. No browsing history permission is needed.

## Standalone preview
If you have the separate preview, open Asciium-0.8.html in a browser that can run local JavaScript. Phone file viewers
may only show a static preview. The HTML preview does not install a new-tab override.
Browser storage and fullscreen availability depend on how you open it.

## Start here
Click the scene name at bottom left for Index. The grid at top right also opens Index. Hover to preview, click or tap to save.
Filter by subject or recommended style or select Studio to adjust the active scene.
Use stars to mark favourites. Rotation advances on a fresh page load, including reloads.
Settings control the clock, search, greeting and appearance.
Changing appearance leaves the wallpaper colours alone.
S opens Studio, F requests fullscreen, / focuses search, Space pauses,
and left/right cycle scenes while the page has keyboard focus.

Rendering is saved per scene. Other effects are shared across scenes.
Recommended rendering uses pixel art for 01, 02, 04, 10, 11, 13, 14 and 15. Scene 03 uses halftone and the others use ASCII.
Scenes 05 to 09 have a small brightness adjustment to compensate for sparse characters. Scenes 01, 02, 04, 06 and 07 generate three levels of detail at 50%, 100% and 150% Density. The square-grid scenes 03, 05 and 08 retain their source resolution and vary the ASCII sampling grid.
For scenes 11 to 17, Density changes the grid resolution in ASCII and glyph size in Classic ASCII. Elsewhere it adjusts halftone spacing, Signal Tide and the personal scene.
Some character styles look similar on sparse line art. Studio offers Auto, Fit whole scene and Fill screen. Auto fits the full composition on displays narrower than 1.52:1 or wider than 2:1. Fill can crop the edges. Signal Tide and imported media use their own sizing. Landscapes render at up to 3840 × 2160, with a maximum pixel ratio of 3.
Scene refresh is capped at 24 fps. The meter shows render calls per second.
Reduced motion defaults to paused and hidden tabs stop drawing.

## Privacy and files
The extension runs locally. Searches go to the chosen search provider on submission.
Addresses open their destinations. No analytics or remote artwork.
Studio can save one image or muted looping video up to 20 MB locally in IndexedDB.
The source file is stored on the device, including any original audio. Playback is muted.
Use media you have permission to use. Supported codecs vary by browser.
The JSON settings export includes favourites, custom colours and greeting,
but excludes personal files. Only import trusted settings. Use Remove local scene to clear media.

## Source and credits
Run `node tests/search.mjs` with Node.js 24 to check search routing.

The search design draws inspiration from [ASCII Animals](https://github.com/Pawan-webdeveloper/Ascii-Animals-extension).
The code was developed with AI assistance.

app.js handles controls, validation, settings and navigation.
letters.js renders the first eight scenes using an ASCII glyph atlas, local edge direction and highlight sampling.
scene.js handles timing, scene selection and the original Signal Tide renderer.
coast.js generates Last Light, a 320 × 180 coastal sunset with a rotating beacon.
plates.js paints the seven new pixel scenes and samples the brightness and edge direction of each character cell for ASCII. Pick a scene from 11 to 17 and open Studio → Rendering to compare Pixel art, ASCII and Classic ASCII. The older drawings are preserved in nocturnes.js.

nocturnes.js draws seven animated scenes directly on a 160 × 50 ASCII grid.
- Dark fantasy includes The Ashen Watch, Chapel of Thorns and Ember Oath.
- Cottage includes Willowmere and First Snow.
- Space includes Rings of Iona and The Last Relay.

media.js samples local media into character cells.
The eight bundled reference scenes are adapted from work by ASCII Magic, https://github.com/kailashsr38/ascii-magic-art
The renderer, toolkit and Moonlit Sea came from ascii-magic-art 1.1.0.
Other scene modules and lib/image.js came from the upstream GitHub project.
Keep vendor/LICENSE and vendor/NOTICE. Starry Ridge includes photo data by
Vincentiu Solomon under the Unsplash License, https://unsplash.com/photos/ln5drpv_ImI
The other photo scene named in the upstream notice is not included.
