# Kampong Ayer in 3D

An interactive 3D map of Kampong Ayer, Brunei's water village, with a comic water taxi game inside it. It runs in a browser on a laptop or a phone.

- Start from a title screen: new game, continue, three saved games, races, workshop, explore, settings. Name your boat and the name is painted on it.
- The first trip teaches the controls one step at a time.
- Explore the village, change the time of day, and read about the landmarks.
- Take a guided boat tour with seven stops.
- Drive a water taxi. Passengers wait at 60 stops across the village. Each group shows where it wants to go and what it will pay: $2 a kilometre, $1 minimum, per person. They complain in Brunei Malay, fall in, and need rescuing. Forget their life jackets and the marine police will fine you.
- Point the bow at the middle of the jetty and nose in slowly, the way it is done in Kampong Ayer. People step on and off over the front, then you back away. Come in sideways, off to one side or too short and they fall in the river. A small picture shows how the boat lies. Settings can turn this off.
- People, handbags, chickens and broken planks fall and float with real physics. Boats that get rammed spin away.
- Damage shows on the boat: scrapes, holes, a torn roof, smoke. Five floating workshops fix it.
- Spend your money on two more boats, engines, armour, balance, paint, roofs and extras. Each saved game keeps its own boat, money and parts in the browser.
- Share the river with other taxi drivers: Nini Nitro, Abang Kopi and Si Ayam Turbo pick people up all day. Kapten Potong steals the passengers you were heading for. Beat him there, or catch him and win them back. Settings can send him on holiday.
- Passengers leave star reviews, and each saved game keeps its rating.
- Race three rivals on four courses for prize money.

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

## Full screen on a phone

- Android browsers: the first tap fills the screen and turns the game sideways. If the phone drops out of full screen the boat pauses, and the next tap fills the screen again. Settings, Screen changes this.
- iPhone: Safari doesn't let a page hide its bars. Open the game's web address in Safari, tap Share, then Add to Home Screen, and start it from that icon.
- Settings, Frame rate has a battery saver that draws half as many pictures a second.

## Controls

| | Laptop | Phone | Game controller |
|---|---|---|---|
| Go, brake | Up, Down or W, S | Throttle lever: hold it up to go. Let go and it returns to Stop | Right trigger or A, left trigger or B |
| Steer | Left, Right or A, D | Rudder slider: let go and it returns to the middle | Left stick |
| Full power near houses | Shift | Lever all the way up | RB |
| Life jackets, flip the boat back | J | Orange button | Y |
| Win passengers back beside Kapten Potong | J or horn | Orange button or horn | Y or X |
| Horn | Space | Horn | X |
| Camera | C | View | |
| Pause, carry on | P or Escape | Pause | Start (pause only) |
| Sound | M | Mute | |

Pause, then Settings, switches a phone back to Go, Back and arrow buttons. In menus: arrow keys and Enter, Escape to go back; on a controller, the stick or D-pad, A and B.

## Files

| File | What it is |
|---|---|
| `index.html` | The page, its styles and all the text around the picture |
| `app.js` | The 3D village, the boat, the passengers and the police |
| `map-data.js` | Houses, walkways, trees and ground heights |
| `three.min.js` | three.js r160, the 3D library |
| `jolt.js` | Jolt Physics, cut down to what the game uses. Loaded when you start driving |
| `meshopt.js` | meshoptimizer's simplifier. Loaded after the village is on screen, and run in a worker |
| `fonts.css` | The lettering, cut down to the letters the game uses |
| `title-wide.jpg`, `title-tall.jpg` | The picture shown while the village loads, taken from the same camera as the title screen |
| `manifest.webmanifest`, `icon-*.png` | Let phones install the game as a full-screen app |
| `tools/` | A local server, the one-file builder, and `tools/jolt`, which makes `jolt.js` |
| `AUDIT.md` | Bugs and speed problems found, and what was done about each |

`npm install` then `npm run lint` checks the code and the page.

## Credits

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License. Anything built from `map-data.js` has to keep this credit.
- [three.js](https://threejs.org), MIT licence, see `THREE-LICENSE.txt`.
- [Jolt Physics](https://github.com/jrouwe/JoltPhysics.js), MIT licence, and [meshoptimizer](https://github.com/zeux/meshoptimizer), MIT licence. The licence text is at the top of each file.
- Colours and building styles follow photos on [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Kampong_Ayer). No photos are included. Heights, hills and individual houses are estimates.
- Lettering: [Shrikhand](https://github.com/jonpinhorn/shrikhand) by Jonny Pinhorn and [Barlow](https://github.com/jpt/barlow) by Jeremy Tribby, SIL Open Font License, see `FONTS-LICENSE.txt`. The title tune is original and made in code.

This is an independent project, not an official tourism site. No licence has been chosen for the game's own code yet, so by default others may read it but not reuse it.
