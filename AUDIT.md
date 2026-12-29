# Audit

What was looked for, what was found, and what was done. "Tested" means the problem was reproduced in the old version, or the fix was checked by running the game, or both. "From reading" means it was seen in the code and fixed, but not measured.

Tools used: self-play for 28 minutes of game time, 5,000 random clicks, key presses and slider moves, scripted tests in Chrome, ESLint, html-validate, axe-core and Chrome's profiler. The test machine has no graphics chip, so nothing here is a frame rate for a real laptop or phone.

## Bugs fixed: 37

### Game rules

1. Passengers who drifted out of reach during a police chase were never rescued, so the shift could not go on. Tested: still in the water after 240 seconds before, out after 35 seconds now.
2. Leaving the boat just after a police rescue, then starting again, made a waiting passenger vanish. Tested.
3. You could drive straight through the patrolling police boat. It is solid now, and ramming it starts a chase with its own line on the ticket. Tested.
4. The police boat drove through houses. Tested: 228 of 11,352 frames before, 0 of 10,350 now.
5. The police boat's stern sank at speed and left its engines floating behind it. Tested by picture.
6. Being let off with a warning still counted as a police fine. Tested.
7. A police rescue was counted as a police fine on the end card. From reading.
8. The arrow and the distance pointed at the first person in the water, not the nearest. From reading.
9. Holding Go while the boat flipped was forgotten, so you had to lift your thumb and press again. Tested.
10. The first jobs were the same three on every visit. The third one now changes, and so do the destinations. Tested.
11. Boats hidden while you load passengers could reappear on top of you. From reading.
12. Swimming passengers under a house were hard to reach. They now paddle towards the boat when it is near. Tested in self-play.

### Controls

13. P and Escape paused the game but could not carry on. Tested.
14. Ctrl+S, Ctrl+D, Ctrl+W and Ctrl+A were swallowed while driving. Tested.
15. Ctrl and plus, for zooming the page, also zoomed the map. Tested.
16. A key event without a key name, which some browsers send on autofill, threw an error. Tested.

### Screen readers and keyboards

17. Tab left the "Plan your visit" window. Tested.
18. Tab left the game menu. Tested.
19. Tab left the postcard window. Same fix as 17 and 18.
20. The three windows were not marked as modal. Tested.
21. Closing the start menu with Escape or by clicking outside lost the keyboard position. Tested.
22. Closing the Places list with Escape did the same. Tested.
23. White text on the red buttons was 4.45 to 1. The minimum is 4.5. Tested.
24. White text on the orange life jacket button was 3.1 to 1. Tested.
25. The HD and Back buttons had spoken names that did not match their labels. Tested.
26. Parts of the page were outside any named region. Tested: axe-core now reports nothing on nine screens.
27. The page had HTML errors: styles in the body, buttons without a type, empty headings, an image without a source, and one label for two controls. Tested: html-validate now reports nothing.

### Picture and sound

28. The sun jumped across the sky at 6:00 am and 6:42 pm, and so did every shadow. Tested.
29. The tour camera turned nearly five times faster on a 144 Hz screen than on a 30 Hz one. Tested.
30. The turn while docking, the small map's zoom and floating planks also depended on the screen's speed. From reading.
31. Zooming the page, or moving it to another monitor, kept the old sharpness. Tested.
32. Speech bubbles covered the big message. Tested by picture.
33. The sound engine kept running after you left the boat. Tested.
34. Mute was forgotten between shifts. Tested.

### Loading and saving

35. If three.js did not download, the page blamed the graphics card. Tested.
36. If the map did not download, it said "Building the village…" for ever. Tested.
37. The offline file had no button to save a postcard. Tested.

## Speed and size: 16

1. Place names were measured on every frame while driving, although they are hidden then.
2. The instruments rewrote every number on every frame. They now write only what changed.
3. The small map was redrawn on every frame. It is now redrawn 20 times a second.
4. The bottom panel was measured on every frame. It is now measured when it changes size.
5. All the people on the walkways were moved on every frame. Far ones now take turns.
   Together, 1 to 5 cut script time while driving from about 0.84 to 0.21 ms a frame.
6. The ground was one 410,652-triangle object, always drawn whole. It is now in tiles, so what is behind you is skipped.
7. 27% of that ground was river bed deep under the brown water, where nobody can see it. It is gone.
8. 21,204 house stilts were drawn with closed ends hidden in the floor or under water. The ends are gone.
   Together, 6 to 8 cut the triangles drawn from 1.69 to 1.28 million in the whole view, and from 4.32 to 3.75 million on the river. Daytime pictures before and after match.
9. 90 pieces of rubbish had 90 materials. They now share three.
10. The game kept drawing at full speed while paused or behind a window. It now draws a third as often.
11. On 120 and 144 Hz screens it drew every frame. It now aims for 60 to 72 a second, unless HD is on. Measured: 143 before, 72 now.
12. Four loading steps were rewritten: the ripple picture, distances to paths, the small map and the route map. Loading fell from about 2.6 to 2.3 seconds. The route map is identical to before.
13. Surface detail pictures are half size on phones and simple graphics chips: 142 MB of textures before, 132 MB now.
14. Google's fonts held up the game on slow connections. They now load beside it.
15. three.js came from another website. It is now part of the game.
16. 24 leftovers flagged by ESLint (unused code and one test that was always true) were removed. It now reports nothing.

## Small wins: 6

1. Game controllers work.
2. Phones that can vibrate do so on crashes, flips and fines.
3. The camera view you chose is remembered.
4. The page has a tab icon.
5. Shared links have a title and a description.
6. A message appears if JavaScript is off.

## Added in version 17

- Fares, workshops, boat parts, races and visible damage.
- Phones in landscape: the page asks for the whole screen, and checks its size again for just over a second after the phone is turned. Tested in an emulated phone, not on a real one.
- Phones draw about half as much. Starting a drive in landscape: 3.45 million triangles in 689 draw calls before, 1.71 million in 573 now. Potted plants, cats, people and railing posts far away are skipped.
- Three stops had a jetty outside their pickup ring, so pulling up at the jetty did nothing. All 60 stops now board and land passengers. Tested.
- A timed shift never ended for a good driver. The extra time now shrinks with each trip. Tested.
- A damaged save starts a fresh game instead of breaking. Tested with five broken saves.

## Added in version 18

- Physics (Jolt) for falling people, what they carry, planks and rammed boats. The full browser build is 3.24 MB; `jolt.js` is 0.68 MB, and it asks for 32 MB of memory in place of 128 MB. Without it the old simple falls still work.
- Simpler shapes for far-away things (meshoptimizer), made in a worker after the village appears. Corners stored: 2.35 million before, 0.56 million now. Shape memory: 100 MB before, 40 MB now.
- Triangles drawn at the start of a drive: 4.86 million before and 2.08 million now on a laptop at high quality, 1.71 million before and 1.12 million now on a phone in landscape. Pictures from six places look the same before and after.
- About 140 MB of painted canvases are emptied once the graphics chip has its copy.
- The village builds in steps, so a loading bar moves.
- Thirteen stops floated free and two of those sat on land. Each is now a real landing or has a gangway to a walkway, wall or bank.
- Docking has to be lined up. Tested at all 59 stops: nobody fell when parked properly, everybody fell when parked 2.2 m out and 29 degrees crooked.
- Phone steering was compared with a simulated thumb that reacts 0.22 seconds late and shakes a little, 51 tries each. Parked well: rudder and lever 47, joystick 47, buttons 42. The joystick wandered furthest from the line on courses. This is a simulation, not a test with people.

## Added in version 19

- A title screen in place of the map toolbar. The game used to sit behind a small Drive button.
- Three saved games. Saves from earlier versions carry on as the first one.
- One panel for every menu, question and result. It works with a mouse, touch, keyboard and game controller, and Escape or B always goes back.
- What to do, prices, tips and messages now stack in one column, so they no longer cover each other. Checked at 12 screen sizes from 320 x 568 to 1920 x 1080.
- Found while testing: Escape opened the pause menu and closed it in the same press, and the first tour stop could put the camera inside a house. Both fixed.
- The accessibility checker axe found no problems on 16 screens, on a laptop and a phone size. It can't judge text that sits on the 3D picture.
- Lettering now comes with the game, so it also works offline.

## Added in version 20

- Four taxi drivers besides you. They find their way with a search that is spread over many frames, about 2,200 steps a frame on a laptop and 700 on a phone, so it adds no pauses.
- Three of them made 15 pickups in seven simulated minutes, and none got stuck.
- Kapten Potong was tuned against simulated players at two speeds. Out of 15 finished thefts, about half succeeded. He adapts to how often you beat him. This is a simulation, not a test with people.
- Found while testing: a rival's boat could nudge you out of line at a jetty, so passengers fell in. Rivals now keep clear while you dock.
- Speech bubbles no longer cover the price card or each other.

## Added in version 21

- Docking is now bow-first, after the game's maker pointed out that boats in Kampong Ayer don't lie alongside a jetty to load. You aim the bow at the middle, and people climb on and off over the bow deck. The other drivers do the same.
- Every one of the 59 ordinary stops has room to come straight in and back out again. A simple test driver docked at all of them.
- Straight or slightly crooked, nobody fell (216 passengers). Sideways, 4 m off the middle, 3.5 m short or stern first, everybody did.
- With docking help on, the boat found its own way in from random places at all 59 stops, and never passed through a house.
- Kapten Potong won 5 of 16 thefts against a simulated player who docks perfectly.
- Found while testing: the push away from a jetty carried over into a new game, the first-ride lesson could stay open after the first delivery, and on a phone held sideways the helper picture covered your own boat. All fixed.

## Added in version 22

- On a phone the throttle lever now springs back to Stop when you let go, like the rudder. It used to stay where you left it. It also returns if your thumb slides off it, a call comes in or you switch apps.
- Because the boat no longer keeps pushing, it could stop just short of a jetty and passengers fell in after under 3 seconds. A lined-up boat now glides the last few metres, and passengers wait 7 seconds if you are only a bit short.
- With simulated thumbs letting go 1.5 to 12 m from the jetty, 22 of 24 tries docked with nobody in the water. The other two came in off-centre at about 25 km/h.

## Added in version 23

Phones.

- The rudder and the lever were pushed in from the screen edge twice on phones with a camera notch: 118 px on each side instead of 59. They now sit at the edge, and the side without the notch uses its whole width.
- Full screen was asked for once, at Set off, and never again. Now the first tap fills the screen, and so does the next tap after the phone has left full screen. The boat pauses in between. Android phones also turn sideways.
- Camera, sound and full screen buttons moved into the pause menu on phones. There is a compact layout for a short strip of screen (280 to 345 px high), where the menu used to run off the bottom.
- Script time per frame on a simulated phone, processor slowed four times, went from 38.0 to 20.6 ms. Only things that moved are repositioned (about 1,770 were, every frame), see-through sheets are drawn once, and the screen is measured when it changes instead of many times a frame. A check of 142,262 positions against a full recalculation found none wrong.
- Automatic graphics put smoothness first: a sharper picture that drops below about 46 frames a second is undone. The level that suited the phone is remembered for the next visit.
- New battery saver, and the screen stays awake while driving where the browser allows it.
- Not tested on a real phone.

## Added in version 24

Life on foot, phase 1.

- A person you can walk with, a house to live in, and the way between boat and shore. The code is in `life/`, in eight files; `app.js` got small hooks and lost nothing.
- Boat game compared before and after with the same scripted tests: driving, two fares, the whole tour, a race, the workshop with saved games, postcards and visits, and a police chase. All six gave exactly the same results.
- Tying up at home from three crooked starts: the boat slid at most 0.27 m a frame and ended exactly at its berth. Going ashore moves the figure at most 0.21 m a frame, so nothing jumps.
- All 54 public jetties with something to step on were tried: tied up, stepped ashore, walked up to the walkway or bank. The other six stops are open bank or city quays and are for passengers only.
- 520 random moves with 56 jumps, in and around the house: never through a wall, never fell through a floor. Landing on furniture can touch its side for a single frame.
- Found while testing: people on a gangway could block it for good, so they now step aside; houses and verandas that overlap a walkway on the map barred it, so their walls now leave it open, and you may brush through a corner there.
- Four low footbridges cross other walkways with about 1.5 m of room. You can't walk under those.
- Checked from a sub-folder, as on GitHub Pages, and as the one-file version, with real key presses and mouse. Phone controls and a save from an old version were tested in an emulated phone, not on a real one.
- Cost: driving draws as much as before. The house adds 10 to 85 draw calls out of about 470 to 600 when you stand at home.
- Saved games are unchanged. Village life starts from the current saved game, and money and boat are shared.

## Added in version 25

Life on foot, phase 2: the phone, the household and the inventory.

- Nine apps, and every button in them does something in the game. Tested through the same buttons and keys a player uses: ordering and paying, delivery after 42 game minutes, picking up the parcel, wearing what was in it, selling, savings, taking and selling a photo, calling for the boat, a repair, and the settings.
- The house: cooking uses up the ingredients and gives the dish; the refrigerator keeps food fresh and the bag does not; sleep moves the day on and saves. Seats, lamps, television, tap and bath tested as well.
- The weather comes from the same forecast the phone shows. Every saved game has its own. Over 200 days in two of them: half of the time sunny, a quarter to a third cloudy, about a fifth rain or thunderstorms.
- The way on foot was tried to all 54 public jetties: 28 can be reached from the house, for the other 26 the phone says to take the boat. Two routes were walked to the end by a simulated player, 1.6 and 3.4 km.
- Found while testing those routes, in version 24: it was possible to step down 62 cm but not back up; railings at some landings barred a walkway that runs through them; small holes between platforms stopped you; and you could get caught on the end of a railing. All fixed. So the four low footbridges are still the only places that are too low.
- Also from version 24: clicking while the mouse was already held caused an error in the browser's console, without harm.
- Boat game compared with the original again: driving, fares, tour, race, workshop and police gave exactly the same results.
- Saved games from before open as they are and get a fresh start at home. A badly damaged save was tried too: what makes no sense is left out, the rest is kept.
- Cost: about 0.2 ms of script for each frame on the test machine. Looking for a long way on foot takes up to 5 ms a frame for a few seconds.
- Checked from a sub-folder, as on GitHub Pages, and as one offline file, with a real mouse, keys and touches. Not tested on a real phone or with a real controller.

## Added in version 26

Life on foot, phase 3: fishing, cooking and gathering food.

- A simulated player with a reaction time of 0.3 seconds fished 60 times for each kind. Someone who lets go of the line early landed all barramundi and 56 of 60 groupers; someone who always waited until the last moment lost every one of them, but still caught all mullet. About 20 seconds pass between fish.
- Odds by the hour were counted over 16,000 bites for each part of the day: catfish and prawns come at night, barramundi at dusk and in the rain, snapper and grouper only from a boat.
- All eight dishes were cooked by a simulated cook, through the same key presses a player uses. A clean run gives three stars, one spoiled step two. Leaving half way uses nothing up.
- Plants, crab pot, drying rack and coconuts were tried from beginning to end, including rain on the rack.
- Everything a dish needs can be bought, caught or grown, and a dish sells for more than its ingredients cost.
- Boat game compared with the original again: the same results.
- Dishes, fish and seasons are simplified for the game. The recipes are not kitchen instructions.

## Added in version 27

Life on foot, phase 4: cats, people, jobs and a small economy.

- All eight people were visited by a simulated player who talked, gave gifts, traded and came back later. Each of them can be reached on foot from their own jetty; four of them also from the house.
- All eight jobs were played to the end and paid out, including the one that can fail when time runs out.
- One stray cat was fed on two days, adopted and named by typing. The cat then lived for several minutes by itself: it never left the floor and crossed walls only at the two doors, which have a cat flap.
- A day without food costs a cat a good part of its trust, never its life.
- The stall, the falling price when a lot of the same is sold, the weekly bill, dark lamps when it is not paid, and paying it in the Bank app were tried.
- Damaged and older saved games open, and the new tasks appear in them.
- The five new systems take about 0.05 ms of each frame together, with three cats at home.
- Boat game compared with the original: the same results, 12 of 12 runs of the passenger test.
- The people are made up. Old stories told in the game are fiction, not history.

## Added in version 28

Life on foot, phase 5: buildings to enter, work, furniture, paint and guests.

- All four buildings were entered and left by a simulated player, who then ran against every wall for 20 seconds: nobody got out, and the door is closed again afterwards. Closing time, going back to the boat from inside, and finding the way home from inside were tried too.
- A room stands inside the house that the boat game already draws. It is only drawn while you are in it, and its lamps are worked out like those of your own house, without real lights.
- A shift in the shop, a dish for the warung and a piece of songket were played with key presses. A perfect shift pays $6.00, a hopeless one nothing. One shift, three dishes and one cloth a day.
- All nine kinds of furniture were bought, carried, put down, used, moved and taken back. They cannot be put where they block a door or the ways through the house.
- Painting recolours the shapes that are there; nothing is loaded.
- A guest was invited, served and said goodbye; another waited for three hours and left disappointed.
- While testing, a cat was found that froze in front of its bowl. Fixed.
- Boat game compared with the original: the same results.

## Added in version 29

Real speeds for the boats, and writing on the phone.

- Every boat used to reach 180 km/h or more. Now one rule decides: horsepower against weight, as for real planing boats. First boat: 48, 57, 67 and 96 km/h with the four engines. The fastest boat with twin 115s does 117. For comparison, published figures for real boats of this size give about 40 to 64 km/h with 40 hp and 51 to 76 with 90 hp.
- Everything that was tuned to the old speeds was tuned again and measured with the game's own autopilot: a shift still fits 17 fares, taxi income is within a few percent (fares went from $2 to $3 a kilometre), and the first boat still wins three of the four races by a small margin and comes second in the longest. Races take two to three times as long. Best times from before are not kept, because no real boat could beat them.
- The passengers' patience without life jackets, the police, the other taxis, spray, engine sound, camera and damage follow the new speeds.
- Writing on the phone: 103 test messages in English and Malay, some with typing mistakes, are all understood as meant. Answers order food, fetch the boat, set pins, move savings, pay bills and invite guests. It is a list of words and rules inside the page, not an online service, and nothing that is written leaves the browser.
- While something is being written the keys are letters. Before, W, A, S and D could not be typed in a cat's name, and P paused the game.
- The city side can be explored on foot. A tool reads the game's own shapes and writes down the height of the ground and every obstacle, each half metre, for 420 by 260 m round the Yayasan complex (36 KB). A simulated player tied up at both new jetties, walked from the landing to the shopping complex, to the wharf and to the mosque end of the promenade, and ran against walls and columns for three and a half minutes without getting into a building.
- Yayasan has a room to enter with a till, a clothes shop, a food court and four people who walk about. All of it was used by the simulated player.
- Four footbridges of 4 to 9 m connect neighbourhoods that were cut off by a gap of a few metres. From home 31 of the 54 public jetties can now be reached on foot, before it was 28. The rest lie across wide water.
- On a phone the writing field stays above the keyboard. This was tried with a simulated keyboard, not on a real phone.

## Added in version 30: weak devices

Measured on a machine without a graphics chip, with the same scenes before and after. No real weak phone or laptop was at hand.

- Nothing that is smaller than one to three points on the screen is drawn. Before, villagers two kilometres away were drawn in seven pieces each. At home 355 to 392 pieces are drawn, before it was about 554. A test looked at 75,000 left-out pieces, also right after jumps and on entering buildings, at the lowest setting: the largest measured less than five points from its middle to its edge.
- The river and the sky are drawn last, so what stands behind houses is never worked out. The picture is the same.
- The lowest picture setting has a lighter way of working out shine and ripples. It draws 10 to 36% faster than the old lowest setting, depending on the place.
- Devices without a graphics chip, or with two processor cores or 2 GB of memory, start with the lowest setting and climb by themselves if they can. If even that is too slow, sharpness goes down in two more steps. Writing and buttons stay sharp.
- Memory for the game's data went from 212 to 123 MB. Heavy shapes stayed in memory after their lighter versions had replaced them.
- On the phone, “please” at the end of a sentence was read as “yes”. Orders to people who don't sell food now get a fitting answer: who has it, what it costs, and a pin if wanted. Mak Limah tells her menu.
- The picture chosen in Settings was forgotten at every start. It is kept now, and the lowest level can be chosen there too.

## Added in version 31: a round of bugs and improvements

121 bugs fixed and 103 small improvements. Bugs were found by reading the code, by a simulated player who presses, types and walks at random and checks the game after every step, by looking at the screens in ten sizes from 280 to 1920 points wide, and by writing about 200 new messages to the people in the phone. Another simulated player walked from home to all 46 places that the map says can be reached, up to 3.5 km away, and got there.

### Bugs fixed: 121

**House, bag, shop and money**

1. “Show me the way” stopped with an error on four tasks
2. Clothes could be bought twice in the Marketplace, also while they were on the way
3. The same at the shop counters, and for the umbrella and things for cats
4. Money and amounts that were too large in a damaged saved game became negative
5. Savings and stall money above the limit became zero
6. More than $1 million in the wallet fell back to $5
7. With five orders open, “the usual” was called “ordered” although nothing was
8. “The usual” ordered clothes again that the player already owned
9. Ingredients at home were used up while cooking somewhere else
10. Nini Siti’s loom counted gold thread that lay at home
11. Nini Siti’s message about the rain ignored an umbrella at home
12. Selling fish to Pak Daud did not lower the price, as it does everywhere else
13. The same for dishes sold to Mak Limah
14. Gifts lay unsorted in the parcel, and everything after the fortieth was lost on loading
15. Furniture was lost when the house was full
16. Furniture was lost when the game ended while it was being carried
17. “Back in your bag” was said although the thing went to the landing
18. Prawns from the crab pot were lost when the bag was full
19. A fishing rod could be given away as a present by a slip
20. “Throw away” took the whole stack at once, even the only rod, without asking
21. A bill paid partly from savings was missing in the bank’s list
22. A reduced fare of $1 was listed as “Nini, for petrol”
23. Small police fines were listed as “Flipped the boat”
24. A payment of nothing gave its name to the next payment
25. Five minutes in bed gave full energy

**Phone, tasks and people**

26. An hour saved as 24 stopped the phone’s home screen with an error
27. Friendship for the daily message could be earned again after loading
28. The same for the daily call
29. Calling Abang Kopi twice charged twice for bringing the boat
30. The same when asking him face to face
31. Money for bringing the boat was gone when the player left before it came
32. A paid repair never happened when the player left before it was done
33. The boat workshop then stayed “on its way” for ever
34. A failed job took away a pin that the player had set
35. Amin’s race pin stayed on the map after leaving the game
36. People repeated the same sentence several times in a row
37. A guest who had eaten could be served again after loading
38. Asking Comot with a fish used the one in the refrigerator at home
39. The daily visit could stop with an error when no jetty was known yet
40. “Another 1 hours”
41. “You’re at Your boat”, “There is Home”, “To Your boat”
42. The title “White with patches cat”
43. The Call button was cut off in a talk
44. Pages that are only text could not be scrolled with keys
45. The Tab key reached buttons behind the open phone
46. The map in the phone could be pushed out of the picture
47. Photos in a frame, or still wanted by the gallery, were the first to go when the album was full
48. A photo was deleted at one press, even one that hangs in the house
49. Photos of a deleted game stayed in the browser for ever
50. One failed picture blocked the camera until the page was loaded again
51. The button for a picture of oneself reset the zoom in the boat

**River, races, clock and controls**

52. The phone button stood on the screen in races, shifts and the tour, where it does nothing
53. After a race, “Other races” and then “Not now” left the river without passengers
54. Race starts on the small map were measured from the boat while walking
55. Broken best times and places in a saved game showed as “NaN”
56. The boat’s condition could be saved as zero after a race
57. The best shift was shared by all three saved games
58. The game said nothing when the browser keeps no saved games
59. Closing the page lost up to half a minute of play
60. The game was not written down when the graphics failed
61. Setting the time of day back froze the stall, orders and plants
62. Lightning left the wrong light behind
63. With rain switched off, the phone and people still talked about rain
64. The television promised a calm river before a thunderstorm
65. The television ran without electricity
66. The stove’s flame, steam and sound went on after walking away
67. The result of a dish closed at once when the key was still being pressed
68. Ctrl, Alt and Cmd shortcuts made the player walk
69. W, A, S and D did nothing on keyboards with another alphabet
70. The keys that turn the map did nothing with caps lock on
71. Many openings in the railings were 40 cm wide, too narrow to walk through, and the map led there, for one to Haji Salleh’s shop
72. Pressing twice made two postcards
73. The postcard explained a mouse to phones and fingers to computers

**Screens and reading aloud**

74. How to play and Settings were hard to read upright on a light sky
75. The speed gauge covered the horn upright
76. The camera’s buttons lay under the walking stick
77. Messages ran over the time panel on a phone on its side
78. Several buttons were too small for a finger
79. The fare card was so narrow upright that names of jetties broke into many lines
80. Rows in the workshop were squeezed over each other when the list was longer than its box
81. “Whole map” was hidden under the bar on a small phone on its side
82. On very narrow phones the title ran out of the picture
83. There, rudder and throttle lay on top of each other
84. There, the mooring picture stuck out of its box
85. There, the day and the time were behind the small map
86. There, two of the camera’s buttons were outside the screen
87. There, the shop’s filter words ran into each other
88. Numbers of things were not read out in the list of gifts
89. Numbers of answers were not read out, and the Messages badge had a different name than it shows
90. A greyed-out last button let the Tab key leave a window
91. The workshop forgot where the keyboard was when a tab was chosen
92. The boat, the mood and the time slider had no value for people who listen to the page

**Messages that were taken for something else**

93. “How much is a ride?” was answered with the price of rice
94. “2 milk” ordered coconut milk
95. “I want a cat” offered a cat tree
96. “What is the cheapest food?” named today’s offer, which was not the cheapest
97. “Do you sell fishing rods?” and other plurals were not understood
98. “Can I pay later?” was taken for goodbye
99. “100 eggs” became 9 without a word
100. “How do I catch a big fish?” gave a recipe
101. Questions about one kind of fish got a general answer
102. “What is good to sell?” showed the menu
103. Asking the bank for a loan started a withdrawal
104. “How much do you pay?” to the gallery sent people to the shop
105. “How much is a new engine?” did too
106. “You suck” was comforted
107. “How old is the village?” was answered with “Old enough!”
108. “How much is a repair?” ordered the repair and paid for it
109. “How much are 3 eggs?” gave the price of one
110. “No eggs please, only rice” packed eggs
111. “2 rice 2 eggs” packed one egg
112. “I don’t want eggs” ordered eggs
113. “When will it rain?” only spoke about today
114. “The police caught me” was about fishing
115. “My line broke” was about being poor
116. “What do I need for soto?” gave its price
117. “What time should I fish?” told the time
118. “Transfer $5 to savings” showed the balance
119. “How much interest do I get?” asked how much to take out
120. Offering something for sale to the shop got “I don’t sell that”
121. In recipes, sentences began with small letters

### Improvements: 103

**Phone and shop**

1. Large amounts have separators: $12,345.67
2. The bank’s list names purchases in the workshop, prizes, fares, fines and tips
3. It shows what today brought and cost
4. It says what the savings will bring tonight
5. The shop says how many of a thing you have
6. The last order can be put into the basket again with one press
7. The basket can be emptied
8. A whole stack can be sold at once
9. An order can be called off, and the money comes back
10. A dish that lacks something can order it from the stove
11. Contacts say where somebody is now, and until when
12. Messages can all be marked as read
13. Pressing a note opens what it is about
14. Suggested questions stand above the writing field
15. Photos can be paged through
16. They can be shared, and you are told if saving did not work
17. The album says how full it is, and which photo hangs in your house
18. Tasks show how many are done
19. A job can be given up; its giver will ask again
20. The Notebook has a page of records: passengers, races, fish, friends and more
21. The list of places says what is open, who is there and which photo is still wanted
22. Number keys open the apps
23. The weather app says when the rain waters the plants

**House and village**

24. The bag, the refrigerator and the shelf can be tidied
25. Everything that goes off can be put into the refrigerator at once
26. One piece or all can be thrown away, and dear things ask again
27. An ingredient says which dishes it is for
28. The stove lists first what can be cooked now
29. The wardrobe says what was hung up
30. The bed tells tomorrow’s weather
31. In the morning there is a line about yesterday’s money
32. The colours of paint have names
33. Plants say in how many days they are ready
34. The crab pot says how many hours are left
35. So does the drying rack
36. Shops say when they close in less than an hour
37. When you are tired, one press eats something from the bag
38. On any seat you can let an hour go by
39. Television has a third programme: what bites now, and what it is worth
40. A word when rain begins, and where your umbrella is
41. The cats can be called
42. A catch says what it is worth
43. You are told when the last bait is used
44. Favourite presents are remembered and marked
45. A line under the hearts shows how far the next one is
46. Everything can be put out on the stall at once
47. The shop counter says when your bag is full
48. The warung’s menu shows your money and energy

**Getting about**

49. “Walk me there”: your feet follow the way to a pin, open doors and go round people
50. G starts and stops that
51. H shows the way home
52. Abang Kopi drives you home from any jetty
53. A task in the city has its own pin
54. The small map opens the large one
55. It has an N for north
56. + and − move the camera on foot
57. Always run, without holding a key
58. Looking up and down can be turned round
59. The camera shows how far it is zoomed in
60. The figure is hidden and shown only when needed, not worked out in every frame

**Boat and races**

61. At each race gate you see how far you are ahead of your best run, or behind it
62. The result says by how much a record was beaten or missed
63. So does the timed shift
64. After a win, one press starts the next race
65. The pause menu can start a race again
66. The workshop scrolls to the chosen tab

**Everywhere**

67. The game opens without internet after the first visit
68. A saved game can be kept as a file and opened on another device
69. The list of saved games says when each was last played
70. Volume: quiet, normal or loud
71. Vibration can be switched off
72. Larger text for the phone and the panels
73. More contrast for those who ask their device for it
74. A game controller shakes when the boat hits something
75. The game pauses when the controller is gone
76. Its left stick also moves through the phone and the panels
77. Text pages scroll with keys
78. In a talk, the reading voice says who wrote each message
79. Village life and Race can be started from the icon on the home screen
80. A link to the game shows a picture
81. How to play lists the new keys

**Things people can now talk about**

82. “Take me home” to Abang Kopi
83. The price of a ride
84. Kapten Potong
85. The condition of your boat
86. What somebody likes
87. Which dish to learn next
88. What a dish is
89. What a sight is, with a pin
90. How old the village is, and how many live there
91. How to avoid the police
92. How to tie up
93. Being lost
94. Where to buy clothes
95. How to make friends
96. Percentages
97. How a word is spelled
98. Greetings on feast days
99. What there is for your cat
100. What your things would sell for
101. Fish that must not be eaten
102. Opening hours
103. Prices of engines, paint and other parts

## Known and not fixed

- People on the phone understand many everyday questions, not every sentence. When they are lost they say what they can be asked.
- Rain is not drawn while you are inside a building other than your own house.
- On the city side cars drive through you, and beyond the mapped part of town only the bigger houses are solid.
- A frame or a wall of the gallery shows only photos that are still kept in this browser. For older ones it shows the name.
- The orange-vested driver in the boat keeps the same clothes, whatever you wear ashore.
- Photos are kept in this browser, outside the saved game, 36 at most. Clearing the browser's data removes them.

- The river banks and city streets can be walked on where the ground is dry, but only buildings, the gallery and your house have walls there. Mosques and other landmarks can be walked through.

- `app.js` is still one file of about 23,000 lines. New parts go into `life/`.
- It uses the last three.js release that ships as a plain script. Moving to modules would allow upgrades.
- Textures still take about 132 MB of graphics memory. Smaller tree and roof pictures would help old phones most.
- There are no automated tests in this repository yet. The ones used here depend on the test machine.
- Scores and settings stay in one browser. There is no shared leaderboard.
- The Brunei Malay lines were written from published word lists and need checking by a native speaker.
