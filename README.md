# Watchfloor

A simulated CCTV control room in the browser. Pick a camera, aim it, zoom in and scrub through the timeline, without a single real camera involved.

![Watchfloor with four cameras on the left, the live monitor in the middle and the camera controls on the right](docs/screenshot.png)

## What you can do

- Switch between four cameras, search and filter them, and show them as a list or grid
- Pan, tilt and zoom the active camera up to 4×, then reset it to its home position
- Play, pause and scrub the review timeline
- Set in and out points for a clip
- Add your own cameras and rename existing ones; the list is saved in your browser

The interface mixes German and English.

## What is simulated

Everything on screen is fictional: the scenes are drawings, and signal, storage and latency values are made up. Recording, screenshots and clip export change the display but don't create files. The keyboard shortcuts shown in the interface aren't wired up yet.

The faint movement in the picture comes from a sample video that loads from MDN, so it needs an internet connection. Without one, the app still works, just without the movement and with fallback fonts.

## Run it

You need [Node.js](https://nodejs.org) and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/Finn-paulsen/cctv.git
cd cctv
pnpm install
pnpm dev --host localhost
```

Then open the address shown in the terminal. Without `--host localhost`, the development server is also reachable from other devices on your network.

## Built with

React 19, TypeScript, Vite and Tailwind CSS. The main screen is in [`client/src/pages/Home.tsx`](client/src/pages/Home.tsx).
