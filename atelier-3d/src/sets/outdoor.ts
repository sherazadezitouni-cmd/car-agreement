// Outdoor sets registry (owned by the outdoor-sets builder). Entries merge into SETS in index.ts.
import type { SetDef } from './index';
import { CITY_MARKS, CitySet } from './city';
import { PARK_MARKS, ParkSet } from './park';
import { FOOT_MARKS, FootSet, STADIUM_MARKS, StadiumSet } from './stadium';
import { ROOFTOP_MARKS, RooftopSet } from './rooftop';
import { APARTMENTS_MARKS, Apartments } from './apartments';
import { PARIS_MARKS, ParisSet } from './paris';
import { MONACO_MARKS, MonacoSet } from './monaco';
import { ALCATRAZ_MARKS, AlcatrazSet, GARE_MARKS, GareSet, TOWER_MARKS, TowerSet } from './period';
import { CRIQUE_MARKS, CriqueSet, DESERT_MARKS, DesertSet, DUBAI_MARKS, DubaiSet, FOND_MARKS, FondSet, PALM_MARKS, PalmSet, PORT_MARKS, PortSet } from './dubai';

export const OUTDOOR_SETS: Record<string, SetDef> = {
  dubai: {
    component: DubaiSet,
    palette: 'dubaiGolden',
    marks: DUBAI_MARKS,
    shadowBox: 30,
    description:
      'Dubai today: a stone promenade (y 0, z>0.7) with a glass railing at z 0.3, palms in planters at x ±7/±14/±24 z 4.2, lamps, benches; the Burj lake beyond (y -0.7) with 23 dancing fountains along z -70; the Downtown skyline 380–800 m away with the Burj Khalifa (596 m) at [0,0,-620] and the Burj Al Arab sail at [420,0,-560]. Palettes: dubaiGolden (sunset behind the skyline), dubaiNight (lit). Cam hero: {pos:[0.4,0.5,10.5], look up past the subject to the Burj}.',
  },
  crique: {
    component: CriqueSet,
    palette: 'creek',
    marks: CRIQUE_MARKS,
    shadowBox: 30,
    description:
      'Old Dubai creek (~1930): creek water y -0.55 between the near quay (sand y 0 for z>4.5, stone quay edge at z 4.85) and the far bank (z<-28); coral-stone houses with wind towers and palm-frond huts on both banks, the fort on the near bank at [-34,0,42], minarets, palms, a wooden jetty at x 9, sacks and baskets on the quay, a pearl merchant red cloth at [-2.4,0,7.4]; moored dhows and abras. variant 1 = 1959 dredging (dredger at [12,-0.6,-12], pipeline, sand mound), variant 2 = 1960s boom (two freighters, crates). Open sea at x 600: pearling dhow along x (deck y 0.45, rails z ±1.69) with oars and diving ropes, fleet under sail behind. Offshore oil rig at [-600,0,-40] (deck y 22, derrick to y 52, flare). Palettes: creek, creekDusk.',
  },
  fond: {
    component: FondSet,
    palette: 'underwater',
    marks: FOND_MARKS,
    shadowBox: 12,
    description:
      'Pearl bank under the sea: sand y 0, oyster beds around [0,0,-1], rocks, coral heads, swaying seaweed, fish schools, light shafts, the surface at y 16 with the dhow hull and the diver rope coming down to [0.32,1.5,0.05]; open oysters with pearls at [0.9,0,-0.5], [-1.1,0,0.4]. Palette underwater (fog 3–32 m).',
  },
  port: {
    component: PortSet,
    palette: 'portDay',
    marks: PORT_MARKS,
    shadowBox: 40,
    description:
      'Jebel Ali port: concrete quay y 0 for z>0, water y -2, a 250 m container ship along the quay (hull z -34..-2, containers to y ~25), four ship-to-shore gantry cranes at x -60/-20/20/60 (legs at x±8, z 3 and 21, boom y 46 out to z -48, A-frame to y 64), trucks along z 28–32, the container yard z 40–95, a JEBEL ALI terminal at x -170. Palette portDay.',
  },
  palm: {
    component: PalmSet,
    palette: 'aerialDay',
    marks: PALM_MARKS,
    shadowBox: 200,
    description: 'Palm Jumeirah seen from the air: sea y 0, a trunk along z (-220..200), 16 fronds with villas, the crescent breakwater (radius 330 around z -60), a pink hotel arch at z 268, the coast with towers at z -420. The whole set is drawn at half scale (numbers above ÷ 2). Cam: {pos:[0,280,310],look:[0,0,-20],fov:50}.',
  },
  desert: {
    component: DesertSet,
    palette: 'desertDay',
    marks: DESERT_MARKS,
    shadowBox: 20,
    description:
      'Desert highway: dual carriageway along x (z -17..1.5), sand shoulder z>1.5, a big green sign "ABOU DHABI →" at [9,0,3.5] (panel y 4.7–8.1), three camels walking along z 9–10.6, ghaf trees, dunes all around, pylons at z -26; nodding oil pumps and tanks on the horizon toward +x (x 150–280, z -60..-190). Variants: 1 = 1833 (no road; caravan of camels along z 1–2.5; a Bedouin tent at [0,0,-12] opening to +z, mark tent; the sea far at -z), 2 = 1960 sand airstrip (runway along x at z -10, terminal and tower at x 20 z 16, parked propeller airliner at [6,0,-8], mark strip), 3 = 1979 (road, and the World Trade Centre tower 149 m at [30,0,-70]). Palette desertDay.',
  },
  tour: {
    component: TowerSet,
    palette: 'golden',
    marks: TOWER_MARKS,
    shadowBox: 40,
    description:
      'Foot of the Eiffel Tower on the Champ-de-Mars (1920s ok): gravel square |x|,|z|<90, four iron lattice legs on stone feet at (±66, ±66) rising to the first platform (y 63, 72 m wide, gallery at the edges), leaning arches between the legs, the upper tower above (top ≈ 317 m). Champ-de-Mars lawn toward +z with tree rows at x=±27, lamps and benches at x=±9–10.5, cream Paris buildings all around 260–420 m away. Palettes: golden, afternoon, dusk, cityNight. Cams: hero looks up {pos:[0,1.6,96],look:[0,40,0]}; under the legs {pos:[30,1.7,70],look:[0,55,0]}.',
  },
  gare: {
    component: GareSet,
    palette: 'golden',
    marks: GARE_MARKS,
    shadowBox: 18,
    description:
      '1920s railway station: track along x at z=-1.5 (rails z=-0.7/-2.3; put the steamTrain prop at [x,0,-1.5]), near platform top y 0.9 for 0.5<z<6.7 (yellow line z 0.62), far platform -10.5<z<-4.3, brick back wall at z=7.1 with lit arched windows, a big clock at y 8.2 and a departure board "DÉPART 20 H 15 · VIENNE" at x=6 y 3, iron arched trusses every 8 m and a glass roof (apex y 16), gas lamps along z 5.6, benches, a luggage cart at x=4. Palettes: golden, dusk, cityNight. Cams: platform {pos:[-3,1.6,5.5],look:[3,1.4,-1.5]}; reverse to the board {pos:[2,1.6,0.5],look:[6,3,7]}.',
  },
  alcatraz: {
    component: AlcatrazSet,
    palette: 'afternoon',
    marks: ALCATRAZ_MARKS,
    shadowBox: 60,
    description:
      'Alcatraz island in the bay: rock mass x∈[-70,70], white cell house on top (y 20–30, sign ALCATRAZ facing +z), lighthouse at x=38, water tower at x=-40, landing dock top y 6.5 at z≈26, sea everywhere (y -0.2), far hills at z=-520. Palettes: afternoon, dusk. Cam: from the water {pos:[30,6,140],look:[0,20,0]}.',
  },
  monaco: {
    component: MonacoSet,
    palette: 'afternoon',
    marks: MONACO_MARKS,
    shadowBox: 30,
    description:
      'Monte-Carlo Casino square: paved square y 0 (|x|<40, -32<z<8), two palm gardens at x=±12 z=-4, the Casino facing +z at z=-24 (canopy z≈-16.6, steps to z≈-15, towers x=±11.5 up to 22 m), Hôtel de Paris on the west side, white balustrade at z=8 and the sea beyond, the Rock with the pink palace across the bay to the south-west (-120, 0, 120), mountains far north. variant 0 = today (towers behind, yachts), 1 = 1860 (no Casino: olive plateau, three houses, fishing boats), 2 = 1868 (Casino + railway along x at z=5.6). Palettes: afternoon, golden, dusk, night. Cams: square {pos:[0,1.7,6],look:[0,6,-24]}; bay {pos:[-6,1.7,-6],look:[-80,10,90]}.',
  },
  paris: {
    component: ParisSet,
    palette: 'afternoon',
    marks: PARIS_MARKS,
    shadowBox: 24,
    description:
      'Paris street, same footprint as city: road |z|<6 (y 0, white paint only), sidewalks 6<|z|<10.5 (top y 0.15), cream Haussmann blocks (cornice 20 m, zinc mansards, iron balconies on floors 2 and 5) with a shop on every ground floor; boulangerie at `bakery`; Morris columns, métro signs, plane trees. Eiffel Tower at the far +x end (x=520, z=-30): look down-street to see it. Palettes: afternoon, golden, dusk, cityNight. Cams: street {pos:[0,1.6,2],look:[0,1.3,-8]}; down-street {pos:[-16,1.4,-3],look:[30,8,-8]}.',
  },
  city: {
    component: CitySet,
    palette: 'afternoon',
    marks: CITY_MARKS,
    shadowBox: 24,
    description:
      'Downtown street, tiles forever along x (40 m blocks). Road |z|<6 (y 0), sidewalks 6<|z|<10.5 (top y 0.15), shops+towers behind at z=-10.5; zebra crossing x=12; parking lot with cones at z 11–32 (block 0). Palettes: afternoon, golden, dusk, cityNight (night ok). Cams: street {pos:[0,1.6,2],look:[0,1.3,-8]}; down-street {pos:[-16,1.4,-3],look:[6,2.2,-6]}; lot {pos:[0,1.5,12],look:[1,1.1,21]}.',
  },
  park: {
    component: ParkSet,
    palette: 'afternoon',
    marks: PARK_MARKS,
    shadowBox: 22,
    description:
      'City park: lawn (y 0) with a round paved plaza + two-tier fountain at the origin (plaza top y 0.03), curving paths to +z, -x and +x/-z (top y 0.02), duck pond at (-17,-14), benches, park lamps, flower beds, picnic blanket at (9,9), tree line + hills. Sit on `bench` with rot 135. Palettes: afternoon, day, golden, dusk, night. Cams: plaza {pos:[0,1.6,13],look:[0,1.2,3]}; path {pos:[-1,1.5,32],look:[-2,1.1,20]}; pond {pos:[-6,1.7,-2],look:[-15,0.6,-12]}.',
  },
  foot: {
    component: FootSet,
    palette: 'stadiumNight',
    marks: FOOT_MARKS,
    shadowBox: 30,
    description:
      'Soccer stadium (World Cup final): 100×60 m pitch, goal lines x=±50, touchlines z=±30, penalty spots x=±39, white goals with nets (mouth ±3.66, crossbar 2.44 m) at x=±50; same stands/crowd/floodlights as `stadium`, French boards, scoreboard FRANCE 0 – BRÉSIL 0. Marks: keeper (east goal line, rot -90 faces the pitch), spot, shooter, ballboy (behind the east goal), box, sideline, bench. Palettes: stadiumNight (default), afternoon, golden, dusk. Cams: behind the goal {pos:[56,2.2,0],look:[38,1.2,0]}; penalty from the side {pos:[42,1.6,14],look:[46,1.2,0]}; wide {pos:[-42,17,21],look:[0,2,-4]}.',
  },
  stadium: {
    component: StadiumSet,
    palette: 'afternoon',
    marks: STADIUM_MARKS,
    shadowBox: 30,
    description:
      'American-football stadium. Field along x: end lines x=±54.86, sidelines z=±24.38, turf top y 0.02, goal posts at x=±54.86, end zones x>45.7. Stands (instanced crowd ~14k) front walls z=±33 and x=±64; floodlights at corners; scoreboard above the west (-x) stand. Palettes: afternoon, golden, dusk, stadiumNight (floodlit night). Cams: sideline {pos:[0,1.7,14],look:[0,1.4,0]}; end zone {pos:[36,1.6,5],look:[52,2.5,0]}; wide {pos:[-42,17,21],look:[0,2,-4]}.',
  },
  apartments: {
    component: Apartments,
    palette: 'golden',
    marks: APARTMENTS_MARKS,
    shadowBox: 22,
    description:
      'Apartment street for the fire set piece: five-storey sand-coloured block (front z=-9.5, x∈[-14,14], floors every 3 m from y 0.15) with balconies on bays x=-8,0,8 (levels 1–4; slab 3 m wide, front rail z=-8.1). The 4th-floor flat in bay 0 (floor y 9.15) burns: flames in the balcony doorway + window x=4, soot, smoke rising up the facade. Road |z|<5 (y 0), sidewalks 5<|z|<9.5 (top y 0.15), buildings across the street, towers behind. Ladder truck goes at `truck` (prop firetruck, rot 0, cab -x); a `basket` prop with from = the `pivot` mark draws the ladder to it. Cams: street up {pos:[3,1.4,6],look:[0,8.5,-9]}; balcony {pos:[2.2,10.4,-4.6],look:[0,9.9,-9]}; crowd {pos:[-2,1.6,-3],look:[1,1.4,7]}.',
  },
  rooftop: {
    component: RooftopSet,
    palette: 'rooftopNight',
    marks: ROOFTOP_MARKS,
    shadowBox: 16,
    description:
      'City rooftop 45 m up: tar roof floor y 0 inside a 1.1 m parapet (x ±12.65, z ±9.65), stair door hut + water tower + AC bank on the +z side, string lights, little lounge; lit skyline all round, big moon over the front (-z) ledge. Palettes: rooftopNight (default), night, dusk, golden. Cams: moon {pos:[-0.5,1.4,-2.5],look:[1.5,2.6,-14]} (hero at `ledge`, rot 0); roof wide {pos:[9,4.5,-8.5],look:[-3,1.2,4]}; on-the-ledge from outside {pos:[8,-1,-17],look:[4.5,1.6,-9.8]} (hero `onLedge`, rot 180).',
  },
};
