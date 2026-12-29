# Kampong Ayer in 3D

An interactive 3D map of Kampong Ayer, Brunei's water village, with a comic water taxi game inside it. It runs in a browser on a laptop or a phone.

- Start from a title screen: new game, continue, three saved games, races, workshop, explore, settings. Name your boat and the name is painted on it.
- The first trip teaches the controls one step at a time.
- Explore the village, change the time of day, and read about the landmarks.
- Take a guided boat tour with seven stops.
- Drive a water taxi. Passengers wait at 60 stops across the village. Each group shows where it wants to go and what it will pay: $3 a kilometre, $1.50 minimum, per person. They complain in Brunei Malay, fall in, and need rescuing. Forget their life jackets and the marine police will fine you.
- Point the bow at the middle of the jetty and nose in slowly, the way it is done in Kampong Ayer. People step on and off over the front, then you back away. Come in sideways, off to one side or too short and they fall in the river. A small picture shows how the boat lies. Settings can turn this off.
- People, handbags, chickens and broken planks fall and float with real physics. Boats that get rammed spin away.
- Damage shows on the boat: scrapes, holes, a torn roof, smoke. Five floating workshops fix it.
- Speeds follow the engine: horsepower and weight decide how fast a boat goes. The first boat does 48 km/h with 40 hp, 57 with 60 hp, 67 with 90 hp and 96 with twin 115s. The workshop shows the figure for every engine and hull.
- Spend your money on two more boats, engines, armour, balance, paint, roofs and extras. Each saved game keeps its own boat, money and parts in the browser.
- Share the river with other taxi drivers: Nini Nitro, Abang Kopi and Si Ayam Turbo pick people up all day. Kapten Potong steals the passengers you were heading for. Beat him there, or catch him and win them back. Settings can send him on holiday.
- Passengers leave star reviews, and each saved game keeps its rating.
- Race three rivals on four courses for prize money.
- Village life: you have your own stilt house, Rumah Kitani, across the river from the city. Tie up at its landing, walk up the steps, and go through the front door into the living room, kitchen, bedroom, bathroom and storage room. There is no loading screen.
- Live in it: cook on the stove, keep food in the refrigerator, sleep in the bed, watch television, take a bucket bath, change clothes at the wardrobe, switch each lamp on and off, and sit on every sofa, chair and bench.
- Go fishing from your platform, any jetty or your boat: cast, wait for the float to go under, strike in time, and reel without snapping the line. Eleven kinds, from belanak to siakap, each with its own hours and places. Look for dark shapes that circle near the surface.
- Cook eight Bruneian dishes, among them ambuyat, nasi katok, ikan bakar, soto, penyaram and selurut. Each is a few small games of timing, rhythm and memory, and earns up to three stars.
- Gather food: water and pick four plants, lower a crab pot from the landing, dry fish in the sun before the rain comes, and scoop coconuts out of the river.
- Meet eight people of the village, each with a place, hours, favourite gifts and something to do for a friend. Buy from Haji Salleh over the counter, sell your catch to Pak Daud, answer Cikgu Rina's question of the day, or race Amin to the yellow flag.
- Do eight jobs for them: find a cat, bring back floating crates, deliver breakfast against the clock, collect old stories, and more.
- Win the trust of stray cats and take up to three home. They eat from the bowls you fill, sleep, play, watch the river, sit with you and come to ask for food. Pet them, name them, and throw a ball.
- Run a stall on your platform where passing boats buy your fish and dishes. Prices change every day, and there is an electricity and water bill every week.
- Cross the river to the city: tie up at the Yayasan landing or the Royal Wharf, and walk along the waterfront, through the streets and under the colonnades of the Yayasan complex. Inside are a supermarket, a clothes shop and a food court; outside, benches, a cendol cart and the view to the golden dome.
- Walk into four buildings of the village: Nini Siti's house, Haji Salleh's shop, Mak Limah's warung, and the gallery, where the photos you sent hang on the walls. Weave songket with gold thread on Nini's loom, serve customers from memory in the shop, or cook for the guests of the warung.
- Make the house your own: nine kinds of furniture that you carry in and put where you like, among them an aquarium with the fish you have caught, a radio, a bookshelf and frames for your photos. Paint the walls, doors and shutters.
- Invite friends to eat with you. They come to your house, sit at your table, and remember what you served.
- Hear the water under the planks, birds in the morning and crickets at night. All sounds are made in the browser; there are no recordings.
- A phone in your pocket with ten apps: Maps shows the way on foot through the walkways, the Notebook keeps your catches and recipes, the Marketplace delivers to your landing by boat, Cik Lina at the gallery buys photos you take with the Camera, and there are Messages, a Bank with savings, Weather, Contacts, Tasks and Settings.
- Write to anybody in the phone, in English or Malay. “2 eggs and rice” orders from the shop, “bring my boat” brings it, “where is Yayasan” sets a pin, “save $5” does just that, and small talk gets an answer too. The Marketplace and Maps have a search field.
- Days pass, one minute for each second you play, with sun, clouds, rain and thunderstorms. The forecast on the phone is what really comes.
- A bag, a refrigerator and a shelf for food, ingredients, clothes and an umbrella. Fresh food goes off unless it is kept cold. Running and swimming cost energy; food, a seat and sleep bring it back.
- Step ashore at 54 public jetties and explore the walkways on foot. Walk, run, jump, swim, and climb back out or into your boat. Set a pin and let your feet find the way, or let Abang Kopi drive you home.
- After the first visit the game also opens without internet. A saved game can be kept as a small file and opened on another device: Settings, Save or load a copy.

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

## On a slow phone or computer

The picture adjusts itself while you play: it starts simple on weak devices and gets fuller when there is time to spare. In Settings, Graphics can be fixed at one level, and the choice is remembered. If it is still slow, close other tabs, and check that hardware acceleration is on in the browser's settings.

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
| Tie up and step ashore, doors, back into the boat | E | The blue button that appears | X |

On foot:

| | Laptop | Phone | Game controller |
|---|---|---|---|
| Walk | W, A, S, D or the arrow keys | Left stick | Left stick |
| Run | Shift | Push the stick all the way | Right trigger |
| Jump | Space | Round button | A |
| Look around | Click once, then move the mouse. Escape lets go | Drag anywhere else | Right stick |
| Camera distance | C, + and −, or the mouse wheel | | Y |
| The way home | H | Home, in Maps | |
| Walk to the pin by itself | G | Walk me there, in Maps | |
| Phone | T | Phone button beside the small map | Up on the D-pad |
| Bag | B | Bag button beside the small map | Down on the D-pad |
| Fishing and cooking games | E, Space or the left mouse button. Escape stops | The big yellow button | A. B stops |

With the phone open you can keep walking or driving with W, A, S, D. The arrow keys and Enter, or the D-pad and A, choose things on it. Escape or B goes back.

You can tie up when nobody is in your boat, waiting at that jetty or in the water, and no shift, tour or race is on. Lost on foot? Pause, then Go back to the boat.

Pause, then Settings, switches a phone back to Go, Back and arrow buttons. In menus: arrow keys and Enter, Escape to go back; on a controller, the stick or D-pad, A and B.

## Files

| File | What it is |
|---|---|
| `index.html` | The page, its styles and all the text around the picture |
| `app.js` | The 3D village, the boat, the passengers and the police |
| `life/core.js` | Starts the parts below, passes them what they need from `app.js`, and carries news between them |
| `life/save.js` | What a saved game remembers about life ashore |
| `life/clock.js`, `life/energy.js` | Time of day, weather, rain; and the player's energy |
| `life/bag.js`, `life/wardrobe.js` | Everything that can be owned: food, ingredients, things, clothes |
| `life/home.js` | Bed, refrigerator, stove, seats, television, lamps and water in the house |
| `life/fish.js`, `life/fishing.js` | What lives in the river; casting, waiting, striking, reeling |
| `life/dishes.js`, `life/cooking.js` | Ingredients and recipes; the cooking games |
| `life/cats.js` | Cats: how they look, what they need, and what they do by themselves |
| `life/villagers.js`, `life/missions.js` | The people on the walkways, what they say and do for you; their jobs |
| `life/trade.js` | Prices that move, your stall, the weekly bill |
| `life/places.js` | The four buildings of the village that can be entered |
| `life/city.js` | The Yayasan complex inside, and its promenade |
| `life/town.js`, `life/town-data.js` | Where one can walk on the city side. The data is made by `node tools/bake-town.mjs` (needs Playwright) |
| `life/bridges.js` | Footbridges between walkways that almost met |
| `life/work.js` | Weaving, shifts in the shop and the warung |
| `life/decor.js` | Furniture and paint |
| `life/guests.js` | Friends who come to eat |
| `life/meet.js` | The panels for talking, gifts, the shop counter, cats and the stall |
| `life/sound.js` | Water, birds, crickets, and the small noises of the house |
| `life/garden.js` | Plants, crab pot, drying rack, grill, floating coconuts |
| `life/knack.js` | The one button that fishing and cooking are played with |
| `life/market.js`, `life/bank.js` | The shop and its deliveries; the list of payments and the savings |
| `life/chat.js` | Understands what is typed on the phone, and answers |
| `life/people.js`, `life/tasks.js` | Contacts, messages and calls; small jobs with a reward |
| `life/route.js` | Pins, and the search for a way on foot |
| `life/photos.js` | Taking, keeping and selling pictures |
| `life/ui.js`, `life/panel.js` | Opening one screen at a time, keys and controllers; the panels of the house |
| `life/phone.js`, `life/maps.js`, `life/notes.js`, `life/apps.js` | The phone, the map, the notebook, and the other apps |
| `life/life.css` | How all of that looks |
| `life/ground.js` | What can be walked on and what stops you: walkways, platforms, stairs, walls, railings |
| `life/input.js` | Keys, mouse, touch stick and game controller while on foot |
| `life/interaction.js` | The E button: picks the closest thing you can use |
| `life/house.js` | Your house: building, rooms, furniture, doors, lamps |
| `life/player.js` | Walking, running, jumping, swimming, climbing, and how the figure moves |
| `life/docking.js` | Tying up, and the steps between boat and shore |
| `life/camera.js` | The camera behind the player |
| `map-data.js` | Houses, walkways, trees and ground heights |
| `three.min.js` | three.js r160, the 3D library |
| `jolt.js` | Jolt Physics, cut down to what the game uses. Loaded when you start driving |
| `meshopt.js` | meshoptimizer's simplifier. Loaded after the village is on screen, and run in a worker |
| `fonts.css` | The lettering, cut down to the letters the game uses |
| `title-wide.jpg`, `title-tall.jpg` | The picture shown while the village loads, taken from the same camera as the title screen |
| `manifest.webmanifest`, `icon-*.png` | Let phones install the game as a full-screen app |
| `sw.js` | Keeps a copy of the files in the browser, for days without internet. The newest files always win |
| `tools/` | A local server, the one-file builder, and `tools/jolt`, which makes `jolt.js` |
| `AUDIT.md` | Bugs and speed problems found, and what was done about each |

The `life/` files are plain scripts and load before `app.js`. A new one needs a script tag in `index.html`; the one-file builder finds it there.

`npm install` then `npm run lint` checks the code and the page.

## Credits

- Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), available under the Open Database License. Anything built from `map-data.js` has to keep this credit.
- [three.js](https://threejs.org), MIT licence, see `THREE-LICENSE.txt`.
- [Jolt Physics](https://github.com/jrouwe/JoltPhysics.js), MIT licence, and [meshoptimizer](https://github.com/zeux/meshoptimizer), MIT licence. The licence text is at the top of each file.
- Colours and building styles follow photos on [Wikimedia Commons](https://commons.wikimedia.org/wiki/Category:Kampong_Ayer). No photos are included. Heights, hills and individual houses are estimates.
- Lettering: [Shrikhand](https://github.com/jonpinhorn/shrikhand) by Jonny Pinhorn and [Barlow](https://github.com/jpt/barlow) by Jeremy Tribby, SIL Open Font License, see `FONTS-LICENSE.txt`. The title tune is original and made in code.

This is an independent project, not an official tourism site. No licence has been chosen for the game's own code yet, so by default others may read it but not reuse it.
