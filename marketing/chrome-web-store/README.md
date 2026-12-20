# Chrome Web Store screenshots

The five primary PNGs are 1280 × 800 pixels, captured directly from the production React interface in a disposable Chromium profile. They are intended for the Chrome Web Store screenshot slots; no listing has been submitted.

| File            | Screen                                                     |
| --------------- | ---------------------------------------------------------- |
| `month.png`     | Month overview with calendars grouped by two accounts      |
| `week.png`      | Week schedule with two time zones and a shared Busy block  |
| `editor.png`    | Event editor with calendar, color, Meet and guest controls |
| `reminders.png` | Notification, sound and quiet-hours preferences            |
| `dark.png`      | Dark month calendar                                        |

All accounts, calendar names, guests and events are fictional. Addresses use the reserved `example.com` domain. No personal Chrome profile, Google token, real event, imported sound or user diagnostic is used. Fixtures live only in `tests/marketing/`, outside the extension bundle. The generator blocks network traffic and substitutes local Google responses.

Regenerate after installing the pinned dependencies and Playwright Chromium:

```sh
npm run screenshots
```

If Chromium was installed in a custom location, set `PLAYWRIGHT_BROWSERS_PATH` to that location when running the command. The same images are copied into `site/assets/screens/`; an extra 800 × 600 content-only popup capture is saved in ignored `test-results/marketing/popup-content.png`. The website’s public Popup image is the toolbar-anchored capture, so routine regeneration does not replace it with a tab screenshot.

Chrome's [image requirements](https://developer.chrome.com/docs/webstore/images) permit one to five 1280 × 800 or 640 × 400 screenshots. Upload the five PNGs, not the smaller popup capture. The root GPL-3.0 license applies to these project assets.

## Popup with the real toolbar badge

`popup-toolbar.png` is a genuine capture of the **800 × 600 floating toolbar popup**, opened by clicking the pinned extension icon over the Calendar Checker website. The actual toolbar badge is visible above it (21:35 in this capture). The website backdrop is served from local files and all calendar data is fictional; no image composition or generated toolbar is used. This native browser-frame image is separate from the five store-sized screenshot slots above.

**Upload `popup-anchored-1280x800.png` to the Chrome Web Store.** It is a 1280 × 800, 24-bit RGB PNG with no transparency or padding. It crops the original browser capture around the complete popup and toolbar icon, then scales it uniformly; the original `popup-toolbar.png` remains available at native resolution. Use this as an alternative to one of the five primary screenshots.

For this capture, run the existing fixture generator in headed mode after building:

```sh
CALENDAR_NATIVE_CAPTURE=1 npx playwright test --config playwright.marketing.config.ts
```

The generator adds a fictional meeting thirty minutes ahead of the actual capture time so the native popup and same-day badge agree. It serves the website backdrop locally with other external page traffic blocked. After the ready message, pin Calendar Checker using that disposable browser's Extensions menu, then click its icon to open the actual popup.

The ready JSON contains the isolated browser PID for identifying **only that process's main window**. On macOS, capture the main window with the built-in `screencapture -x -o -lWINDOW_ID PATH`; the default window capture includes attached windows. Do not pass `-a`, which excludes attached windows, and do not capture just the popup window: that omits the toolbar. Obtain the window ID from a PID-filtered CoreGraphics window list rather than capturing the desktop or a personal browser. No browser screen-recording or other extension permissions are added to the app.

After saving the image, create the ignored file `test-results/marketing/native-capture-done` to let the generator close its temporary profile. The optional wait is bounded. The normal `npm run screenshots` command remains noninteractive.

## Promotional tiles

Original vector artwork with calendar illustrations, the product identity and the privacy/free-use message. These are promotional compositions, not screenshots.

| Format              | Upload-ready PNG                   | Vector source                      |
| ------------------- | ---------------------------------- | ---------------------------------- |
| Small, 440 × 280    | `promo/small-promo-440x280.png`    | `promo/small-promo-440x280.svg`    |
| Marquee, 1400 × 560 | `promo/marquee-promo-1400x560.png` | `promo/marquee-promo-1400x560.svg` |

Upload the **PNG** files. Both are validated as exact-size, 24-bit RGB PNGs with no alpha. The SVGs are self-contained and include outlined lettering, so they do not require fonts or linked images. Edit the labels/layout in `scripts/generate-promos.mjs` to change the artwork. The root GPL-3.0 license applies.

Regenerate locally on macOS with Swift/CoreText and the project's installed Playwright Chromium:

```sh
node scripts/generate-promos.mjs
```

Set `PLAYWRIGHT_BROWSERS_PATH` if Chromium is installed in a custom location. `scripts/promo-outlines.swift` converts local system-font lettering to vector paths; isolated headless Chromium renders the SVGs with network requests blocked. These are authoring tools only, not extension dependencies. The generator validates PNG dimensions, bit depth and RGB color type. Use a standards-compliant SVG renderer: basic ImageMagick SVG rendering did not preserve the design's pivoted transforms and gradients during preparation.
