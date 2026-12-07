# Chophim for iOS

A native iOS/iPadOS client for the Chophim streaming backend, rebuilt from the
Android TV APK because APK → IPA conversion is not possible.

The app is a React Native + Expo Router project written in TypeScript. It talks
to the same live backend as the Android app (`https://tv.chophim-cdn.fun`) and
uses `expo-video` for HLS playback.

## Features

- Dark cinema-style home screen with hero carousel and movie rails.
- Browse with type, country, genre, year filters and infinite pagination.
- Debounced search with recent and popular suggestions.
- Movie detail with server switching, episode grid, ratings and metadata.
- HLS playback with native controls, resume position, ±10s seek, replay and an
  in-app full-screen mode.
- A loopback HLS proxy that adds browser request headers, follows redirects,
  honors byte ranges and corrects the CDN's PNG-disguised MPEG-TS segments.
- Image fallbacks that use direct `phimimg.com` URLs and `wsrv.nl` for other
  hosts, with a branded placeholder when every candidate fails.
- External WebVTT subtitles fetched and rendered by the app, with a CC toggle.
- Favorites and watch history stored locally with `expo-sqlite/kv-store`.
- iPhone and iPad layouts (`supportsTablet: true`, all orientations).

## Requirements

- Node.js 20 or newer.
- An iPhone or iPad with [Expo Go](https://expo.dev/go) for JS-only testing, or
  a development/production build for the native HLS proxy.
- For a signed installable build: a free or paid Expo account and an Apple
  Developer account for signing. No Mac is required; builds run on EAS.
- For a free unsigned build: a GitHub account. GitHub's macOS runners compile
  the IPA; Sideloadly or AltStore signs it with a free Apple ID on your PC.

## Run locally

```bash
npm install
npx expo start
```

Scan the QR code with Expo Go to browse the UI. The HLS proxy lives in a local
native module, so playback of the protected movie CDN needs a development or
production build. Without that module the player falls back to plain native HLS
and may fail on sources that require browser headers.

To point the app at another backend, set `EXPO_PUBLIC_API_BASE` before starting:

```bash
EXPO_PUBLIC_API_BASE=https://example.com npx expo start
```

On Windows PowerShell use `$env:EXPO_PUBLIC_API_BASE = "https://example.com"`
before `npx expo start`.

## Quality checks

```bash
npx tsc --noEmit
npx expo lint
npx expo-doctor
```

## Build an IPA with EAS (from Windows)

1. Create a free Expo account at <https://expo.dev> and log in:

   ```bash
   npx eas-cli@latest login
   ```

2. Link this folder to an EAS project (creates the project ID in `app.json`):

   ```bash
   npx eas-cli@latest init
   ```

3. Build an internal-distribution IPA:

   ```bash
   npx eas-cli@latest build --platform ios --profile preview
   ```

   EAS asks for Apple credentials the first time. For `preview` (ad hoc
   distribution) you must register each test device:

   ```bash
   npx eas-cli@latest device:create
   ```

   When the build finishes, EAS prints an install link. Open it on the device.

4. For App Store/TestFlight distribution, use the production profile:

   ```bash
   npx eas-cli@latest build --platform ios --profile production
   npx eas-cli@latest submit --platform ios --profile production
   ```

   Production builds and App Store Connect submission require a paid Apple
   Developer Program membership (99 USD/year). EAS can create and manage the
   certificates and provisioning profiles for you.

If you prefer to build only in the cloud and never maintain credentials locally,
accept the EAS-managed signing prompts. Do not create an `ios/` folder by hand;
this project uses Continuous Native Generation.

## Build a free unsigned IPA with GitHub Actions

This route needs no Mac and no paid Apple Developer account. GitHub's macOS
runner compiles an **unsigned** `.ipa`, then Sideloadly or AltStore re-signs it
on your Windows PC with your free Apple ID.

1. Create an empty GitHub repository and push this folder:

   ```bash
   git remote add origin https://github.com/<your-username>/chophim-ios.git
   git add .
   git commit -m "Build Chophim for iOS"
   git push -u origin master
   ```

2. On GitHub, open **Actions → Build unsigned iOS IPA → Run workflow**.
   The runner installs dependencies, runs `expo prebuild`, compiles with
   `xcodebuild`, and uploads `chophim-unsigned-ipa`.

3. Download the artifact and unzip it to get `Chophim-unsigned.ipa`.

4. Install it with [Sideloadly](https://sideloadly.io/) (Windows) or
   [AltStore](https://altstore.io/). The tool asks for your Apple ID, signs the
   app, and installs it over USB. Then trust the developer certificate under
   **Settings → General → VPN & Device Management**.

A free Apple ID signature expires after 7 days; re-run Sideloadly to refresh it.
The unsigned artifact is not installable by itself and cannot be submitted to
the App Store. Use the EAS route above for TestFlight or store distribution.

The latest artifact built from this checkout is
`../Chophim-unsigned.ipa` (`com.chophim.tv`).

## Configuration

- `app.json` — app name, bundle identifier (`com.chophim.tv`), iPad support,
  dark UI, splash screen, ATS/local-network permission and `expo-video`
  background/PiP options.
- `eas.json` — development, preview and production build profiles.
- `src/api/config.ts` — backend base URL, image proxy and image fallback rules.
- `modules/chophim-hls/` — local Expo module with the loopback HLS proxy. It
  registers an `expo-video` asset transport provider at startup.

Background playback and Picture-in-Picture are enabled in the `expo-video`
config plugin. They require a development or production build; Expo Go ignores
native config plugins.

## Project layout

```text
modules/
  chophim-hls/         Native HLS transport module + loopback HTTP proxy
src/
  app/                 Expo Router screens
    (tabs)/            Home, Browse, Search, Library
    movie/[slug].tsx   Movie detail and episodes
    player.tsx         HLS player and subtitle overlay
  api/                 Backend client and typed endpoints
  components/          Reusable UI, including RemoteImage fallbacks
  lib/                 Formatting, VTT parser, player params, grid helpers
  store/               Local favorites/history/search store
  types/               Backend and app models
  theme.ts             Design tokens
```

The verified backend contract lives in `../docs/api-reference.md`.

## Known limitations

- Favorites and watch history are local to the device. The backend has
  account/pairing endpoints, but they depend on the Android TV token flow and
  are intentionally not wired up yet.
- `expo-video` cannot attach external sidecar WebVTT files on iOS. The player
  parses the VTT file and draws the active cue over the video. Native controls
  still handle scrubbing; the CC button controls the overlay.
- HLS sources are not cached on iOS (platform limitation).
- Some movie segment hosts use Cloudflare hotlink/bot protection. The proxy
  sends browser-like headers, but it cannot bypass IP or TLS-fingerprint blocks.
  If native playback still fails, the error overlay's **Mở web** button opens
  the same episode in the website player.
- Some older Android TV screens or pairing features have no direct equivalent.
- This is an unofficial third-party client. Publishing it to the App Store is
  likely to require rights to the streamed content; TestFlight or private
  distribution is the safer route.
