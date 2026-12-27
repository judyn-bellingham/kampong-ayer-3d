# Kampong Ayer in 3D

An interactive 3D map of Kampong Ayer, Brunei's water village, with a comic water taxi game inside it. It runs in a browser on a laptop or a phone.

- Explore the village, change the time of day, and read about the landmarks.
- Take a guided boat tour with seven stops.
- Drive a water taxi. Passengers walk down to the boat, complain in Brunei Malay, fall in, and need rescuing. Forget their life jackets and the marine police will fine you.

## Run it

Any web server will do. With Node 18 or newer:

```
node tools/serve.mjs
```

Then open http://localhost:8080. There is nothing to install.

To make one file that opens without internet:

```
node tools/build-offline.mjs
```

The file appears in `dist/`.

To put it online with GitHub Pages: Settings, Pages, deploy from the `main` branch, root folder.

## Controls

| | Laptop | Phone | Game controller |
|---|---|---|---|
| Go, brake | Up, Down or W, S | Go, Back | Right trigger or A, left trigger or B |
| Steer | Left, Right or A, D | Arrows | Left stick |
| Full power near houses | Shift | Full | RB |
| Life jackets, flip the boat back | J | Orange button | Y |
| Horn | Space | Horn | X |
| Camera | C | View | |
| Pause, carry on | P or Escape | Pause | Start (pause only) |
| Sound | M | Mute | |

## Files

| File | What it is |
|---|---|
| `index.html` | The page, its styles and all the text around the picture |
| `app.js` | The 3D village, the boat, the passengers and the police |
| `map-data.js` | Houses, walkways, trees and ground heights |
| `three.min.js` | three.js r160, the 3D library |
| `tools/` | A local server and the one-file builder |
| `AUDIT.md` | Bugs and speed problems found, and what was done about each |

`npm install` then `npm run lint` checks the code and the page.

## Credits

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License. Anything built from `map-data.js` has to keep this credit.
- [three.js](https://threejs.org), MIT licence, see `THREE-LICENSE.txt`.
- Colours and building styles follow photos on [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Kampong_Ayer). No photos are included. Heights, hills and individual houses are estimates.
- Fonts: Figtree and Sansita, loaded from Google Fonts.

This is an independent project, not an official tourism site. No licence has been chosen for the game's own code yet, so by default others may read it but not reuse it.
