// Indoor sets registry (owned by the indoor-sets builder). Entries merge into SETS in index.ts.
// All rooms: metres, y up, floor y=0, open toward +z (cameras outside a wall see straight in;
// a one-sided fourth wall at the +z edge only shows in reverse shots from inside). Pass
// time:'interiorNight' for night windows + lamps on. Building blocks live in roomkit.tsx.
import type { SetDef } from './index';
import { Home, HOME_MARKS } from './home';
import { Bedroom, BEDROOM_MARKS } from './bedroom';
import { Classroom, CLASSROOM_MARKS } from './classroom';
import { Cafeteria, CAFETERIA_MARKS } from './cafeteria';
import { VoidStage, VOID_MARKS } from './voidstage';
import { Shop, SHOP_MARKS } from './shop';
import { CELLBLOCK_MARKS, CellBlockSet, SALON_MARKS, SalonSet } from './period';

export const INDOOR_SETS: Record<string, SetDef> = {
  salon: {
    component: SalonSet,
    palette: 'interior',
    marks: SALON_MARKS,
    shadowCenter: [0, 1, -1.5],
    shadowBox: 10,
    interior: true,
    room: { min: [-8, 0, -6], max: [8, 6, 40] },
    description:
      'Grand Paris hotel salon (1920s): x∈[-8,8], back wall z=-6 (gold pilasters, two tall arched windows with red velvet drapes at x=±4.35, gilded mirror over a marble fireplace at x=0), ceiling 6 with two crystal chandeliers at x=±3.2; black-and-cream marble checkerboard, red rug. Banquet table (white cloth, two candelabras, glasses) along x at z=-1.5, 4.6 m long; chairs at back1-3 (z=-2.55, sit rot 0, faces +z) and front1-3 (z=-0.45, sit rot 180), `head` standing at the +x end. Cams: wide pos[0,2.2,7] look[0,1.6,-2.5]; table pos[1.6,1.45,1.6] look[-0.4,1.1,-2.4].',
  },
  cellblock: {
    component: CellBlockSet,
    palette: 'interior',
    marks: CELLBLOCK_MARKS,
    shadowCenter: [0, 1, 0],
    shadowBox: 10,
    interior: true,
    room: { min: [-17, 0, -2.5], max: [17, 9, 2.5] },
    description:
      'Prison cell block: 5 m corridor along x between two rows of barred cells (bars at z=±2.5, cells 2.6 m wide at x=-15+2.6k, bunk inside), a second tier at y 3.2 with a walkway, ceiling lights at y 8.6. `cell` = standing inside the +z cell at x≈0.75 behind the bars (rot 180 faces the corridor). Cams: corridor pos[-6,1.7,-1.6] look[2,1.4,1.5]; at the bars pos[0.9,1.5,0.8] look[0.8,1.4,3].',
  },
  home: {
    component: Home,
    palette: 'interior',
    marks: HOME_MARKS,
    shadowCenter: [0, 1, -0.5],
    shadowBox: 10,
    interior: true,
    room: { min: [-6, 0, -5], max: [6, 3, 40] },
    description:
      'house-style open-plan home, x∈[-6,6], back wall z=-5, ceiling 3, fourth wall z=6. Kitchen left (checker floor): fridge back-left, purple cabinets, tiled backsplash, sink under window x=-3.7, hob/oven/hood x=-2, dining table at (-3,-1.3) with chairs N/E/W (south side open to camera). Living right (wood floor, red rug): blue couch at x=1.6 facing +x toward wall TV on the right wall, coffee table, big window x=3.3, green door on right wall z=-3.6, wall clock + pin board on back wall. Marks: seat = north dining chair (sit, rot 0), couch = couch seat (sit, rot 90), tv = beside the TV console. Cams: wide pos[0,1.75,8.5] look[0,1.2,-1.5]; kitchen pos[-1.2,1.6,2.2] look[-3.4,1.2,-4]; living pos[0.2,1.55,4.2] look[3.4,1,-1.2]; reverse (inside) pos[1,1.6,-3.5] look[0,1.2,6].',
  },
  bedroom: {
    component: Bedroom,
    palette: 'interior',
    marks: BEDROOM_MARKS,
    shadowCenter: [0, 1, -0.5],
    shadowBox: 8,
    interior: true,
    room: { min: [-4.5, 0, -4], max: [4.5, 2.8, 40] },
    description:
      'Teen bedroom, x∈[-4.5,4.5], back wall z=-4, ceiling 2.8, fourth wall z=5. Blue two-tone walls, wood floor, round yellow rug. Bed (headboard on back wall) at x=-2.55 with teddy + nightstand lamp; window with pink curtains x=0.45; desk with glowing monitor, desk lamp, PC and red gaming chair at x=2.75 (sitter faces the back wall, rot 180); bookshelf on the right wall (z=-1.4), clock + wardrobe (z=1) on the left wall, door on right wall z=2.6, beanbag. Cams: wide pos[0,1.6,7.6] look[0,1.15,-1.5]; desk over-shoulder pos[1.4,1.55,-0.6] look[2.9,1.05,-3.8]; bed pos[1.4,1.45,1.8] look[-2.4,0.75,-2.6].',
  },
  classroom: {
    component: Classroom,
    palette: 'interior',
    marks: CLASSROOM_MARKS,
    shadowCenter: [0, 1, 0],
    shadowBox: 11,
    interior: true,
    room: { min: [-6, 0, -5], max: [6, 3.2, 40] },
    description:
      'School classroom in house-style colours (navy lower walls, yellow upper, grey checker floor, ceiling light panels), x∈[-6,6], back wall z=-5 (3 windows), ceiling 3.2, fourth wall z=6. Whiteboard ("What if time stopped?") + clock on the LEFT wall (x=-6); teacher desk with globe at (-4.3,2.2); 4×5 desks at seat x∈{-1.6,0.2,2,3.8}, z∈{-3.4,-1.7,0,1.7,3.4}, students face -x (sit rot -90). variant even = ~15 seated extras (seat1-3 kept free), odd = empty. Right wall: dot banner, map, pin board, cubbies. Cams: cross-section pos[0.8,2.3,10.5] look[-0.2,1,-0.5]; teacher POV of faces pos[-4.6,1.7,-0.2] look[3.5,0.95,0.6]; student POV to board pos[2.6,1.35,1] look[-6,1.5,-0.6].',
  },
  cafeteria: {
    component: Cafeteria,
    palette: 'interior',
    marks: CAFETERIA_MARKS,
    shadowCenter: [0, 1, 0],
    shadowBox: 11,
    interior: true,
    room: { min: [-6, 0, -5], max: [6, 3.2, 40] },
    description:
      'School cafeteria from house-style (same navy/yellow shell as classroom), x∈[-6,6], back wall z=-5 with lunch menu board, clock and 2 windows, fourth wall z=6. Long white tables along x at z∈{-3.2,-0.8,1.6}, x=±3 (4 m), navy benches at table z±0.62, lunch trays; 2 m centre aisle x=0. Bins + tray return on the right wall. Seats on the north bench face +z (camera, rot 0); south bench faces -z (rot 180). variant even = ~30 seated extras (seat1-4 free), odd = empty. Cams: wide pos[0.5,2,10] look[0,1,-1]; table-level pos[3.4,1.35,3.4] look[1.2,1.05,-1.5]; down the aisle pos[0,1.6,6.5] look[0,1.1,-3].',
  },
  shop: {
    component: Shop,
    palette: 'interior',
    marks: SHOP_MARKS,
    shadowCenter: [0, 1, -1],
    shadowBox: 8,
    interior: true,
    room: { min: [-4, 0, -3.5], max: [4, 3, 40] },
    description:
      'Cramped little shop: x∈[-4,4], back wall z=-3.5 (full-width shelf of glowing jars, sign "BOUTIQUE" at y 2.86), ceiling 3, fourth wall z=5. Counter along x at z=-1.2 (top y 1.0) with a till (x=-1.35) and a bell (x=1.35); two pendant lamps over it. RETOURS crate of grey jars at the right wall (3.4,0,-0.2), "satisfait ou remboursé" poster on the right wall, green door on the left wall z=1.6. Marks: vendeur behind the counter (rot 0, faces +z), client in front (rot 180), comptoir = counter top spot for the episode jar. Cams: wide pos[0,1.7,4.5] look[0,1.3,-2]; over the client pos[0.5,1.65,0.9] look[0.2,1.45,-2]; reverse on the client pos[-0.3,1.5,-2.3] look[0,1.3,0.5].',
  },
  void: {
    component: VoidStage,
    palette: 'void',
    marks: VOID_MARKS,
    shadowCenter: [0, 0, 0],
    shadowBox: 8,
    interior: true, // draws its own backdrop that matches the fog colour at the horizon
    description:
      'Abstract navy mind-space for explanations: endless navy floor with a faint blueprint grid fading into a soft horizon glow, a blue spotlight pool + rings + soft beam at the origin, low-poly shapes drifting far behind (animated with t). Floor y=0. Cams: standard pos[0,1.5,7] look[0,1,0]; hero low-angle pos[1.3,0.7,4.2] look[0,1.3,0]; high pos[0,5.5,8.5] look[0,0.5,0].',
  },
};
