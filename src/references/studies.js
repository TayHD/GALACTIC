// Public game models and digital sculpts, with locators for the relevant view.
// The viewer links out on request. It never downloads third-party model data.
const study=(url,credit,title,focus)=>({url,credit,title,focus});
const art=(slug,...details)=>study('https://www.artstation.com/artwork/'+slug,...details);
const model=(id,...details)=>study('https://sketchfab.com/models/'+id,...details);

export const studies={

  // Separatist supply equipment
  transferFrame: model("35595be6726f4f398a2bdc05b5bdc214","Krahazik","Antimatter Storage Pod","The long rounded ends project beyond an open protective frame. Compare the two short bands supporting the vessel and its clearance below the top rails. The end faces are square on this pod."),
  transferTank: model("b9c98df2212c4b7a8de9c4b17dc246b3","IgYerm","Tank Container","The upper view of the blue units shows the gap below the top frame, the repeated straps and corner gussets across the ends. Their rectangular frames extend beyond the vessel."),
  transferRails: model("66d93912fe684941bf1e025f7e945297","Kleyx","Tank Container","The upper quarter shows the outer posts and diagonal stays clear of the rolled jacket. The inset circular end is visible on the left. This study uses a much longer tank."),
  transferPump: model("640ea2e1f53c485e9f79b68ab68fb3bf","maxpsr","Oil storage with pump station","The yellow unit in front has a low discharge, dark steel bands and a small control box between bands. The upper guard rails and floor-mounted pump belong to that installation."),
  transferWheel: model("d6ef0fdc6ed044b49335463f2752870f","Velivian Fesothe","Valve Wheel","In the upper view compare the thin rounded outer grip, tall hub and radial spokes widening at the axle. The narrow inner shaft lines up with the retaining nut."),
  transferHub: model("4a49a980eed74b9183bbe78ac89582fe","Korvana Studio","Valve","The front quarter shows the short boss behind a handwheel and the open spaces between flared spokes. The lobed outer rim is specific to this fitting."),
  transferPlug: model("c09c3e6293864571a05e14825d061e2c","Kryox Shade","Fuel Cap","The near side shows a projecting stem with two rings below a wide sealing face. The recessed key lies within a raised annulus. Compare the visible depth of the stem with the disk."),
  transferKey: model("b471004ab46a41858142878b7203e339","Uragan27","Fuel_caps","The three top views place the key on a short bar within a ring of fasteners. The center disk is recessed below the lip. Compare the width of the bar with the available opening."),
  transferKnob: model("8ff6f10669404b31860660947a395388","brchndesignhouse","930 Fuel Cap","The oblique front shows a ribbed cap edge and a narrower threaded stem. Use the scallops for grip depth. The bare plastic cap has no key fitting."),
  transferLine: model("40672e0607aa4923a43de4a6af849a8d","ChakkitPP","Fuel Transfer","A dark flexible hose forms a free bend between the transfer unit and the stowed end fitting. The hose is narrower than the clamped sockets at both ends. The tank has a rectangular body."),
  hoseBend: model("0d08015fcd054274980eaf9323814157","rchester","Spline Modifier (Curve) Sci-Fi Hose Model","The middle bend shows a smooth arch with straight sections into the collars. The right tube has a short rigid transition between the end and the bend."),
  hosePair: model("e74cf7ba51ab481b9646599a23d037be","ddeal","Devon's Sci-fi hoses","The hanging line on the right shows a close return bend above the lower plug. Use the short straight entries and reinforced ends. The doubled hose on the left has different routing."),
  hoseLever: model("0e5102b62c314516afdb0f732feeac17","3DWALKABOUT","DFES · Camlock fitting","The upper quarter shows a hollow socket, a ribbed tail below the flange and two opposite pivot levers. The key rings belong to this coupling alone."),
  skidEnd: model("58277e2c396a4846ad32ce85fdc11a42","ramonpablon•","Pallet Sci-fi","The low view along the runners shows three broad rectangular shoes, two open fork entrances and a thin upper frame with crossed webs. Use the near ends, since the far edge is strongly foreshortened."),
  skidFlank: model("c8ad60109cef46afb2de772f4da01a92","Skipperino","Weathered Steel Pallet","The front corner separates the narrow passages through the long outer wall from a wider pair on the end. Note the low deck overhang, recessed faces and rounded shoes."),
  skidCrate: model("e863df93942e4160a2770c883bb9a8d0","Sickhead Games","Sci-Fi Crates and Pallet","The three-quarter view shows the boxes on a thin frame with very little overhang. Reinforce the end plates, and compare the narrow breaks between the cases."),
  skidDrum: model("d21c6e5e13b345dc952e9337732c7598","Reset","Star Wars Imperial Barrel Container","The upper three-quarter shows six drums on a low segmented platform. Compare the clear edge outside the circular feet, the breaks on the long side and the recessed end indicator. This is a closed platform."),
  skidAmmo: art("2qqWqY","Ednardo Mauricio","Military Pallet","Renders 1 and 2 show stacks of low ammunition cases with space between the rows. The vertical grip and the fuel cans clarify how far the outer cases sit in from the edge. Use only the load arrangement on the wooden skid."),
  saddleEye: model("501aa71144af400a85dc5cfa326b8034","LDD - Lund","D-Ring","The low side view shows the bar resting flat with a close fitting bridge wrapped around its straight back. Compare the bend radius with the bar diameter."),
  deckEye: model("b8d60e137ea14cef8bfbf6ca4fc3adab","webmcn","Lashing Ring","The top quarter shows a stowed loop in a recess, a retaining saddle and bolted corners clear of the moving bar. The loop is rounder than the industrial lifting eye."),
  raisedEye: model("78d90b350aae470abf5ab522016ee91d","pewag","PLEW-LC · winner profilash eta lashing point","The upright view shows flat sides, a curved crown and a close bearing on the bottom crossbar. Check the short shoulders outside the sleeve. The forged markings are specific to that fitting."),
  fieldChest: art("9m6qgv","Mehmet Kılıç","Sci-Fi Ammo Crate Design 2021","Renders 5 to 7 show an unpainted front, rear and end. Compare the rounded shoulders, recessed handholds and the parallel bands wrapping over the top. The two corner catches are on the front only."),
  fieldLid: art("kDEvgn","Tristan McLean","Sci Fi Ammo Box","Renders 4 and 5 place open and secured boxes next to one another. Use the deep lid, end guards and inset liner. The sloped center and one-piece catch differ from the compact Separatist case."),
  fieldLining: model("8ba1566302e242b5807d769ef0be7092","miloszgierczak","Military chest with lid","The open front quarter shows dark foam within a hard rim on both halves. Compare the two raised catches, protected corner posts and inset end handles. The wing pattern in the liner belongs to this study."),
  cellTray: model("ae336c63c3de411f80714bb2403ce485","Experience Lab Art","Sci-Fi Toolbox","The open box in the center has two rows of circular wells with two cylinders left in their sockets. The loose cells on the left clarify the rounded shoulders. Compare the height of the fitted heads above the tray."),
  cellGrid: model("658d3c37660c4da6915a3c48ff2d33eb","SethBrett","Typhoon Ammo Crate","The top shows a wide central spine between two rows of three raised cylindrical heads. Use it for seating and extraction clearance. The domed ends and the case around them differ from the power pack."),
  cellInsert: model("a51ad681bddb434c83254725e89f67ba","4Kartara","Scream · Box for battery AA","In the overhead three-quarter view, the empty insert on the left shows the spacing and separation of upright cell pockets. Compare the exposed tops on the right. Use only the socket layout, as the scale differs."),
  pickup: study("https://steamcommunity.com/sharedfiles/filedetails/?id=901729079","Pandemic Studios · port by YourProfileName","Battlefront II (2005) · pickups","The ground-level row in the gallery has long barrels with pale ribbed collars, a short index band, a thin metal base and a dark foot. Each color is the same cylinder. Use the near one for construction and the far one for overall proportions."),
  chargeCan: model("f5782121c681419c9f60dbe3c2e25876","This_Guy446","Bacta and Ammo Pack","The cylinder on the right in the front view shows five gaps between the collar ribs, a narrow blue band, a recessed top and a smaller double ring at the foot. Use its side profile for proportions. The other container has a different shape."),
  gaugeCell: model("6e7cee7eec7d4d459e01ffcf80f202dd","paburoviii","Sci-Fi Power Cell","In the upper front quarter, a narrow illuminated gauge sits between vertical rails. The top face has a raised center, small bolts around a bevel and a line of short windows below the cap."),
  chargeHead: model("edb7c2de61084d36a11998fe011c77b5","wladyshaaa","PowerPod · Electric Battery","The near end shows a raised terminal between concentric rings and a bright chamfer at the cap. The opposed shoulders reach past the narrower middle. The long exposed coil belongs to this study alone."),
  cisBarrier: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2903582338","EA DICE · gallery by The Invisible Man","Battlefront II · CIS field props","The last two renders show the same low wedge. The curved shoe rises about a quarter of the way up. A semicircular shield overlaps a wider plate with a short flat crown. For the drum use the first single prop after the title. The wide clamp sits above center between the short shoulder plates and a long jacket. The title shows their relative scale."),
  depotDrum: model("10b2191029b44f81a6dfe08955a7ff5d","michael50","Star-wars Barrel","The near drum shows a shallow top rim, narrow hoops and small rectangular shoulder fittings. Compare the two indicators below the bottom hoop and the short recessed lid fittings."),
  drumBung: model("6a146d5c2fa24e139c37ef38c57fb0e3","tegnemaskin","Star Wars Barrel XL","From the upper quarter compare the dark segmented band around the top, a small plug within the lid and a long embossed panel interrupting the hoops. This taller drum informs the fittings only."),
  drumFiller: model("cc9b5953d6a940c29afb909883770db5","soidev","Barrels","The blue set shows smaller threaded openings and plugs inside the upper ring. Compare the pair on the near end of the horizontal drum with the openings on the tall ones. The body section and side handles differ."),
  drumOpen: model("049dd021fdcc48469e79353f8d336d25","Top Joint","PBR Barrels","The green horizontal barrel exposes its inner liner. A flat lid rests in front of the mouth. Compare the shallow lip of the separate blue cover to the one fixed on the red barrel."),
  drumMouth: model("ff3f1c462f44497c97fb1e097ee9aa42","We3Do","Metal Barrel","Both open vessels in the front quarter show the rolled rim standing proud of the interior surface. Compare the narrow ledge at the inside edge with the broad rolling hoops below it."),
  barrierPost: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2369901892","WUjownik","Star Wars Barricade Pack","The first panel in the gallery has reinforced posts outside a broad wall. The clean and weathered right-angle assemblies show face-to-end clearance and a full-height seam. The freestanding narrow shield is a different model."),
  barrierRake: model("c35e5695065b4c51b26724993f31f237","mAlkAvIAn","Sci-Fi Barrier","The right front quarter shows the raked outer plate, shoulder recesses and reinforcement behind the thin face. Use it for the side construction of low cover. The graphic and illuminated strip are specific to this study."),
  barrierStand: model("e6070543262d4b1384145ce2ed7091b5","Positivity","SciFi Barrier Concept","The rear view shows a pair of broad feet, one under each vertical reinforcing member. Side pins carry the forked feet below the main armor. The center post and tall cutout differ from the low CIS wall."),
  barrierCorner: model("c11ef9dd13364545aec652d0b06eef94","tomaszc","Sci-fi barrier","Compare the connected L assembly on the left with the single panel on the right. The end blocks span the gap between the two inner walls at a corner. No rotating pin is visible."),
  barrierFeet: art("YaqOG3","Bart Januszkiewicz","Portable cover · rear supports","View 3 from the back shows two low flat feet projecting behind the armor. The feet sit on transverse pivots just above the floor. Compare the extended length with the height of the lower plate."),
  barrierRun: art("gRQqgx","ReShi","Active Denial Cover","Views 2, 3 and 7 show three straight sections and two corner angles. Study the vertical hinge axis and the clearance between adjoining frames. View 6 shows short rear feet and a central service housing. The sliding shutters are specific to that model."),
  barrierChain: model("c51124681daf425e8908eb51839e73bd","MikeNolzy","Deployable Cover","The articulated run on the left shows several low panels linked by the narrow outer stiles. Compare the angled sections to the single unit on the right. The faces are square and the tabs differ from the CIS wall."),
  stores: art("YKBoLq","Azhar Uddin · Separatist Crisis","Barrels & Crates","Sheet 14, bottom right, gives a square and two wide cases. Compare the blue pair at the front of render 6. The upper and lower handling bands break at each recessed channel. Sheet 15 shows the diagonal lines and corner breaks. The middle row shows ribbed drums and both shipping frames. For the field box, compare the twin status pads in render 13 to the compact purple chest in 14 and 16."),
  storeCube: model("8043d2146c234a42a93f9aed8251ad19","Sox","Star Wars Storage Crate","Front quarter of the blue box. A narrow lid sits above four rounded quadrants. The central disk lies below the outer skin. Its surround is wider than the one on Uddin’s blue case."),
  storeCross: model("89c7107542ef43abbe53be246bca4227","ContagiousStorm","Star Wars Crate · high and low poly","The two front views show a single boss at the intersection of the channels. Follow the seam around the top and onto the side. The high poly version rounds the outer corners more strongly."),
  storeLid: art("v2eraa","Aaron Palmer","Star Wars Clone Wars Crates","The small central render shows the square container with its cover lifted clear. The casting continues below the rim. The interior and bottom are hard to read in this view."),
  storeLong: model("3b542a59ca614af7ba2d5b40db3fc24f","tegnemaskin","Star Wars Cube Crate XL","The high front quarter shows a pair of top fittings directly above the two on the long side. The lid controls sit down in a shallow pocket. The corner cuts are wider here."),
  storeLoose: model("c78d2ffe50174ec5aac2543193e5b8b5","SLASH / RENDAR","Sci-Fi Crates · Star Wars Crates","Compare the blue and green cases with the loose lid on the white box. The narrow end has one boss. The long wall has two. All three use a thin removable cover and very little corner rounding."),

  // Platoon Attack Craft. The artist's separate game renders and this
  // orthographic sheet use the same Hao Dinh model. Count it once.
  pacPlate: study("https://www.deviantart.com/unusualsuspex/art/Platoon-Attack-Craft-ortho-%5BNew%5D-529270614","Hao Dinh (multihawk) · plate by unusualsuspex","Platoon Attack Craft · orthographic views","Top and side at left show five pods, a forked stern, twelve rack bays and a narrow steering waist. Front below locates the single light. Perspective at right shows the open arch and circular end boss."),
  pacFlanks: study("https://www.deviantart.com/morthon/art/Trade-Federation-Platoon-Attack-Craft-390415001","Morthon","Trade Federation Platoon Attack Craft","Left front view shows the grille, twin points and offset lamp. Rear quarter at right shows paired instrument panels, tall cage blades, diagonal braces and the open space between the forks."),

  // Multi-Troop Transport
  mttRamp: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2024979336","EA DICE · Fisher port, Galactica Networks / Heracles421","MTT · deployed platform","The low front view in the last gallery image shows the ribbed upper hatch, separate lowered ramp, open shoulder and segmented rack sides. It uses short support legs under the rack. The passenger layout differs from the 112-place vehicle."),
  mttFlanks: model("e2dbeaefcf934f6891f06a5b8037dca2","Mind Mulch for The Masses","MTT · multi-troop transport","The high front quarter shows the narrow command hood, swept cooling vanes, exposed drive cylinder and long paired blasters in the low cheeks."),
  mttSeal: model("7fc2ac4e32984c20a3e080d844f72c30","diabeticspoon92","Multi-Troop Transport · secured","The closed bow shows the shallow V in the upper door, central locks and two lower pivots. The shoulder turns into the bent gun housing. This version uses shorter barrels."),
  mttDeck: art("xJzryr","Raeqwon Weekes","MTT · low-poly study","Plate 1 shows both ends. Use the upper reliefs, double grille, two diagonal stays and exposed pipe runs between the rear wedges. The straight sides and flat blaster mounts are simplified."),
  mttDome: art("LeJXJk","Robert Brewin","Droid Deployment Sequence · MTT","The untextured vehicle in views 2 to 4 shows the closed dome below its transverse hinge, visor and continuous sweep of the heavy cheeks. The blasters and aft equipment are absent."),
  mttCrown: model("1e3f8b10e9aa48989c932981b245ebe3","clarence3d","Multi Troop Transport · upper hull","The high quarter view locates two curved seams on the narrow crown. Compare the dorsal grille and the join between the diagonal side armor and exposed drive unit."),

  // Single Trooper Aerial Platform
  stapPlate: art("9EQDGo","Eudes de Nanteuil","STAP · game model","The paired front and side views on plate 2 give the level platform height, narrow bow, twin bores, slanted grip ends, nacelles, wing tips and angles of the two pedals."),
  stapRig: art("RKxPgm","Olivia Olsson","Single Trooper Aerial Platform · Clone Wars study","The mounted pose at the beginning of 3 shows the bent knees, outboard elbows, hands and ankle pivots. The three views in 4 show a longer, pointed fin and a different grille treatment."),
  stapWire: art("n4EmX","Léo Valentin","STAP · digital model","Use 3 for the side profile, 4 for the underside of the guns and 6 for both ends of the jet pods, the raised heel supports and the lip behind the fin."),
  stapCowl: model("1a501bfb777048cfae3d049f664b3405","Mind Mulch for The Masses","S.T.A.P · unoccupied platform","High front quarter. Compare the slot above each barrel, exposed control rods, dark intake rings, raised footplates and the central ridge on the lower shield."),
  stapPilot: model("ed28f1c1b54842768e89b923e6d923ad","Oclusiónsol","STAP · DROIDE","The untextured front quarter shows the driver above the hood, knees on either side of the spine, the near shin behind the turbine and the foot on its angled pad."),

  // InterGalactic Banking Clan artillery
  igPlate: art("YBER1V","Eudes de Nanteuil","IG-227 Hailfire droid · game model","Front and side views in 2 at 1600 pixels. Take the tire diameter, guide span, roller stations, hood, launcher centers and blaster from this pair. These wheels stand upright."),
  igGame: art("XBqa9n","Eric Zimmer","Battlefront II · Hailfire droid","The intact model in turnaround 2 shows the front sight, rear hood, launcher tails and center bridge. Use only the rendered left side of 6 for the short open truss, segmented rim, axle covers and raised rail."),
  igVents: art("m8E0Vv","Jeff Cheney","IG-227 Hailfire-class Droid Tank","All four angles on plate 1. Check the canted hoops, two auxiliary lights, slatted vents and pair of blades under the chin. The side shows the exposed nose and tail of each round."),
  igAngle: model("329606fa866a4130a00d289d387b3488","Jakob Sailer","IG-227 Hailfire-class droid tank","Front quarter. Confirm the low core between splayed wheels, high launch angle, four rows of projectiles per rack, vented lower housing and the single long blaster between two thin fins."),
  igSalvo: art("w69gQO","Maxence Rouillet","IG-227 Hailfire · Battle of Geonosis","The vehicle in 1 and launcher close-up in 5 show a raised battery, collars, projecting noses and a departing missile. The empty tubes and sequence of spent cells are inferred."),

  // Corporate Alliance tracked armor
  nrBody: art("zPWAGD","Brian Hernandez","NR-N99 · game model","Use the wireframe in 7 for the mast pair, eye centers, both muzzle pairs, drive rim and return wheels. Compare the upper surfaces in 2 and 6, the open links, recessed distributor and lower cannon in 3 and the rear drum, fan of webs and road wheels in 4."),
  nrRiders: art("6b0KA6","Isaiah","NR-N99 · Snail Tank","The first rendering shows two seated B1s on the near running board. The upper view in 2 shows their rifles, outward orientation and the other board. The cropped front in 3 gives the slits and relative position of the two guns. The plain belt and narrow platforms differ from Hernandez."),
  nrGuard: model("ba3e2c84e30d44a7b3a319518522b460","Jakob Sailer","NR-N99 Persuader-class droid enforcer","The low front quarter shows the eye guards, articulated stalks, vented lower muzzle, recessed hub and the lower return at the bow. The guns are farther apart in projection. The side fairing hides the road wheels."),

  // Trade Federation armor
  aatPair: art("5vW5dO","Eudes de Nanteuil","AAT · paired elevations","Use the second plate at 1600 pixels. The left profile gives the level barrel, skirt depth, slope and rear overhang. The front view gives the six port centers, notch, pilot dome, small hull guns and repeater span. Exclude the display stand on plate 1."),
  aatLift: art("m8Amle","Minh Nhat Le","AAT · game asset","Front in 3 and side in 10. The outer armor rolls into deep oval openings. The underside in 7 exposes a sloped keel, two lift cylinders and three round ports above the overhang. Follow the tapered barrel jacket and handles in 11 and cupola in 12."),
  aatKeel: art("vbkRPa","Vincenzo Crosswhite","AAT · Arma 3 mod","Compare the recess above the pivot in 1 and the sweep of the rear deck in 2. The view from below in 4 reveals the large center access plate, aft heat exchanger and fairings under the bow. Use one mesh across the finishes."),
  aatBores: art("rvNk2","Oleksandr But","AAT · launcher and flank detail","View 1 isolates the lip and the interior of the bores. Views 2 and 4 show the pilot cover, paired forward guns and two groups of three side barrels. Check the tilted rear mount in 5. Ignore the paint."),
  aatCaps: art("9mQeXv","Johnathan Mueller","Trade Federation AAT · digital sculpt","The low rear quarter in 4 shows the lift cylinder behind a cutaway plate, the long overhang and the three rear caps. Check the stepped sleeve and muzzle on the upper gun in 5."),
  aatOpen: art("8bZEen","Jeff Cheney","AAT-1 · commander and cupola","Use the middle row of plate 1 only for the B1 in the circular hatch. The lid stands behind the head and the arms lie over the rim. Exclude the toy-derived design and the other paint options."),
  ddtDeck: model("f67d47ee593e4b259d2bc88234508ac0","bilharts","Defoliator Tank · oblique study","The long rear skirt extends past the upper deck. The cylindrical launcher has an enlarged receiver, a narrow neck and two curved lips at the open end. Compare their heights and use the projected shoulder-to-lip span. The view does not show the open command station."),

  // Separatist command droids
  rgOfficer: model("f464547f6139434e97987616e617ad1d","ForkyForklift","RG4D Blaster Pistol","The oblique profile shows the raised sight tube, ridged rear plug, side cell, perforated sleeve, forward prongs and raked grip. Use the center of the barrel ends for length. The muzzle is farther from the camera."),
  tFront: art("q9DaRN","Andrew Clarke","Separatist Crisis · T-series Tactical Droid","Use the front and side views on plate 3 for the head, shoulder axle, fin plate, knees and foot length. Plate 4 shows the rear hatch, hip covers and projecting vent fins. The caption overlaps the ankles."),
  tEyes: art("YGozod","Ignacio Suarez Mayorga","Tactical Droid · sensor and foot studies","The low view in 2 separates the visor from the two illuminated arrays. Compare the rear hood in 4, the knee fork and open heel in 5, then the full standing version in 6."),
  tBack: art("wOJn1V","Caden Kennedy","Tactical droid · 3D model","Standing views 2 and 4 show the tapered casing and clasped manipulators. The rear in 5 shows the plate above the hip assembly. The Corroded Films upload of this model counts as the same study."),
  tRig: model("23e92a8dbf6741f398cd487aedc2fd4d","Eddie Roach","Tactical Droid · rig","Upper body in three-quarter view. Compare the raised side strips, recessed lip, double shoulder disks, neck rods and diagonal edge of the fin plate."),
  stPose: model("a138edbf833248ccade9f5c885b437a4","Pedro Valim","ST Series Super Tactical Droid","Untextured standing mesh. Compare the head and upper arm shells, broad shoulders, exposed waist ring, curved thighs, outside hip covers and two separate toe blocks. The view looks slightly down."),
  stFront: model("2fdd461485154153a0191aa4729dd5d3","Hasanovic","Super tactical droid · frontal study","Front-facing render. Use the knee and ankle levels, the inboard bend of the legs and the three optics around a projecting jaw. The long shoulder spars differ from Valim’s mesh. Disregard the paint."),
  stHood: model("617367b06c9d438d81c6a883df9c4014","Eddie Roach","Super Tactical Droid · cowl and chest","The upper-body T-pose reveals the overhanging brow, recessed triangular optics, short cheek vents and roll joint under the jaw. Two dark cuts in the chest run out from a long central plate."),

  // IG-100 bodyguard
  magnaPlate: art("wOJK16","Denys Shulman · Kaktusryak","IG-100 Magnaguard · turnaround","Plate 5 puts the bare figure between opposing profiles. Compare the shoulder and hip bearings, knee height, ankle and long wedge foot. Use the upright staff for emitter spacing and the front view for grip spacing. Plate 3 shows the discharge from above."),
  magnaGame: art("dK4X4W","Eudes de Nanteuil","IG-100 Magnaguard · game model","Compare the unshrouded back in 2, collar axle and upper hand in 3, and thigh pistons in 4. The pair on plate 5 shows how the wrap covers one shoulder and leaves the other arm free. Both show the tapered staff ends."),
  magnaDrape: art("AqWm5e","Tom Ramakers","MagnaGuard · cloth and staff","Front and rear views 1 and 2 show a narrow head band, a diagonal fold low on the right arm and a long swept cape. Compare the spacing between the hand, first collar and luminous section at either end."),
  magnaMask: art("nYLeB1","Dave Ijzelenberg","Magnaguard · head study","First close render of the work in progress. The open hood frames both eyepieces, a vertical grille and exposed side linkages. Use the head only."),
  magnaJoint: model("320c420f7c9b45fda58adcd3892cf2df","Eddie Roach","Magnaguard · low-poly rig","Frontal T-pose. The shoulder caps flare over the narrow arms. A ring sits between the two breastplates and the red receptor sits below their tips. The view stops at the hips."),
  magnaMantle: model("a818368f81034c3b93164b7ad7cea8a6","SidewalkNZ","MagnaGuard · crouching study","The crouched model keeps a cloth band above the eyes and clears the left shoulder cap. Use the layering of the wrap only. The head and limb proportions are stylized."),

  // Separatist air support
  mttBays: art("49LvZl","Belcorn wilfred","MTT · folded troops","Views 2 and 7 show the split hatch, open throat and lifting links. View 6 isolates the folded B1s with raised knees and separated feet. Plate 8 gives side, front and rear elevations of the armored hull and a shorter rack. This ground carrier does not establish the design of an HMP cradle."),
  b1Fold: art("WXXBlD","Luis Morales","B1 · transit posture","Plate 3 shows the same chassis standing and folded. Compare sole to crown, hip, shoulder and knee levels without the aerial. Plate 4 shows both sides of the folded torso, the crossing fingers and the forward-facing feet. The HMP passengers omit the backpack and stowed blaster."),
  hmpDropship: study("https://steamcommunity.com/sharedfiles/filedetails/?id=3794206833","Headcrab_master","HMP droid dropship · RDSE","The last two stills show paired tubular rails and six round plates per bank. In the rear quarter the droids face the tail with a small support under the feet. Use the empty forward quarter for the plate hubs and their suspended links."),
  hmpDeck: art("3qQDWB","Fran G Castiglioni","Droid GunShip · circular hull","Render 6 isolates the deck recess, crossed braces, aft slots, segmented exhausts and both wing hinges. Compare the intake width and cheek mounts in 7, the chin mechanism in 8 and the hanging clusters in 4."),
  hmpBelly: art("oAGVmO","Owen Tidy","HMP · underside study","Views 1 and 4 show the tapered neck, cheek batteries and curved outboard shields. The monochrome underside in view 3 separates the two staggered store clusters, central service bay and twin lower prongs."),
  hmpFront: model("b159c898993e4d079235df589071ba41","Blue-Six6","Separatist Gunship HMP · frontal study","The centered front render shows the relative spans of the hull, drooping tips, intake caps, cheek housings and suspended pods. The view looks down slightly onto the central duct."),
  hmpSpar: art("lDOvbe","Brian West · OS Studio base","Jedi Survivor · HMP drop ship","Use the front and oblique digital views on plate 1 to compare the broad arch over the sensor pod, outer intake edges and the open gap between the lower prongs. The paint and added fittings differ."),

  // Republic armor
  assault: art("J1x9Z","Björn Arvidsson","Battlefront II · Assault","Standing sheets 9 and 10 give the front and rear landmarks. Sheet 9 also sets the thigh widths at 34% and 43% of the figure height. Sheet 11 isolates the Phase I helmet."),
  heavy: art("rNqAe","Björn Arvidsson","Battlefront II · Heavy","Final model sheets show the pack depth, shoulder attachment and waist drop."),
  specialist: art("qmx9R","Björn Arvidsson","Battlefront II · Specialist","The last two sheets show wide optics, shoulder straps and rear cylinders."),
  plates: art("B38nzl","Sparrow","Clone equipment turnarounds","Compare the four orthographic views. Plates 1 and 4 cover line armor, 7 and 8 cover ARC gear, and 9 covers Katarn armor."),
  phase2: art("8bB5zG","Eudes de Nanteuil","Phase II · 3D turntable","Check how the cheeks flare, the shoulders taper and the long gun clears the hands."),
  redemption: art("WOJ0Q","Etienne Beschet","Redemption · Phase I","3D game characters in motion reveal how the collar flares above the cape and the belt carries the cases."),

  // ARC equipment
  alpha: art("5vlgyE","Craig Smith","ARC · exploded digital kit","Use the separated 3D parts and assembled sculpt for the asymmetric shoulder guard, knee bands and belts."),
  gunMask: art("39g652","Craig Smith","ARC gunner · helmet sculpt","Profile and three-quarter casts show the projecting brow, enclosed cheeks and the tall front breather."),
  transitional: art("g2q51G","Mike Chan","ARC · armored stance","Three-quarter view of the fin, winged collar, hip cases and separate fabric panels in a firing stance."),
  arcHelmet: art("KaN5x9","Erik-M1999","ARC · helmet close-up","Fin height, lens corners, ear hinge and rangefinder offset on the rendered model."),
  arcPlates: art("rRxJL5","Igor Woźniak","ARC · rigging pose","Front T-pose locates the belt, hanging holsters and the narrow gaps between hard plates."),
  arcShort: art("Vde5Db","Ben Walker","ARC · field equipment","Source Filmmaker render showing the short shoulder collar and sidearm reach."),

  // Katarn equipment
  delta: art("AZnea5","Djordje Milivojevic","Republic Commando · in-game equipment","The paired renders isolate command, demolition, sniper and communications hardware. The last pair shows the base suit."),
  foxtrot: art("8wn6E6","Sparrow","Commando · specialist equipment","The Blender lineup and Substance views show the shoulder caps, ribbed pack and role-specific accessories."),
  remake: art("zD9nDQ","Nicolas (Nick) De La Torre","Republic Commando · 3D remake","Compare the thick forearm shells, stepped shoulders and swept visor in the squad views."),
  katarn: art("k4vwxd","Adriano Tuya","Katarn armor · digital sculpt","Standing view of the faceted brow, chest cut, exposed elbow and raised knee shields."),

  // Reconnaissance
  arfHelmet: art("NqgaRD","Hazel","ARF helmet · digital sculpt","Front and side renders define the sun peak, goggle opening, muzzle surround and tube relief."),
  arfUE: art("ZGAVeZ","Dillon Sun (@WoofWoofWolffe)","ARF · Unreal Engine 5","Low three-quarter view of the brow, ventilator, protective side panels and neck opening."),
  hound: art("0nXmZw","Herman Thjømøe","Recon command gear · 3D lineup","Use the fourth render for the extended peak, front breather and sidearm stance."),
  swamp: art("kNK86l","Sparrow","Scout and walker crew · Blender","The right-hand scout in the first render shows the short breastplate, split pouches, gloves and two calf straps."),
  swampKit: art("GvNKBN","Craig Smith","Scout · digital assembly","The exploded Blender view separates the chest shell, rear pod, webbing and boot plates. The rear render shows their fit."),
  swampField: art("eRaqDP","Marcos B","Swamp scout · 3D model","T-pose and three-quarter renders show the goggle depth, raised peak and clearance at the knees."),
  scoutRadio: art("bgn9zg","Maldova Mods","Scout radio · Blender","The first two renders show the rounded body, side pods, upper display and aerial base."),

  // Weapons
  westar: art("Z50NG8","Sergey Kolesnik","WESTAR-M5 · CAD model","Quarter view shows the cylindrical sight, drum, receiver and muzzle offsets."),
  westarParts: art("e0qV9P","Daniel Kulikowski","WESTAR-M5 · exploded parts","Use the separated barrel, stock and sight to check the order and relative length of the fittings."),
  westarViews: art("1NAGWq","Ethan Beard","WESTAR-M5 · rifle elevations","Model sheet aligns the long sight with the lower barrel and the rear stock."),
  rotary: art("Je4ZxZ","C0R","Z-6 · 3D blaster","The lit render shows the silhouette of the barrel cluster and rear grip."),

  // Additional 3D equipment views
  longRig: model("8cf5e13d17f148b9bdfe34a776cfc7b4","garith","ARC · armed stance","Check pauldron clearance, shoulder-to-hip sling and the negative space between belt and weapon."),
  shortRig: model("2c6056d2c3ac4569b47b081923d88234","broskiween","ARC · rigged front view","The posed model shows the raised collar and where it meets the helmet and shoulder bells."),
  shortArms: model("7add75d3e1bf4ce781865aa34c4b8e7b","ThaHerminatar","ARC · open arm pose","Check alignment of the cod guard, belt strap, knees and overlapping shin plates."),
  rcTorso: model("30959b9c2ddb475085eaccdcb00e2dd8","Abel","Katarn · torso fit","Inspect the broad collar, temple width, hard brow transition and the angle of the segmented shoulder cap."),
  techAntenna: model("6b28cb7e7294477fb82d086f984d4fbe","Jonas3493","Commando · communications module","The open stance separates both aerials from the helmet and shows the height of the crossbar."),
  demoPods: model("8fb340d828bd48a4b4eecaa70cc25f15","Jonas3493","Commando · demolition tubes","The front elevation locates the pair of tall shoulder pods and the outer leg holder."),
  sniperBrow: model("779ca70eaef14245bb8dacf911919722","Milan Čivović","Commando · marksman optics","Close three-quarter view of the T aperture, vents and side of the brow."),
  arfPeak: model("25963ef0ea82452d87531eeba18c7989","TheHazel27","ARF · brow profile","Inspect the sharp overhang, boxed side shield and curvature of the lens bridge."),

  // Airborne and mounted recon
  airborne: art("L38O5w","Kieran Bowsher","Airborne · Battlefront II kit","The opening three-view render shows the split drape, upper-arm bands, bag depth and sling route over the back vents."),
  pressure: art("8b1O0Q","Caleb Steele","Airborne · pressure hood","Dual profile renders separate the brow band, two stepped cheek shells and tapered lower vents."),
  airRig: art("w0ZGxX","Eudes de Nanteuil","Airborne · 3D equipment study","Close-up of the raised ear pod and central manifold. The alternate jet harness changes the rear profile."),
  airSling: model("3a87868e5a8049bbaf8edd69a503b685","InterGalacticSupplyYard","Airborne · field harness","The weapon pose shows how the shoulder shield, cross strap and side bag sit together."),
  barcShell: art("Ovm5A6","Garrin Walker","BARC · helmet study","The near profile shows an angular goggle rim, shielded jaw, hollow cheek recess and central grille."),
  barcField: art("8BZqqE","Luna","Battlefront II · BARC","The Frostbite and Blender renders show the sealed chin profile and the collar beside the raised arm."),

  // CIS commando droids
  bxPlate: art("g0KJKm","LisFOX","BX-series droid commando","Sheet 4 lines up the profile, front and back. Locate the field of view of the split optics, shoulder caps, narrow hip drum, tapered shins and wedge feet. Sheet 5 isolates both blade faces."),
  bxRear: art("lxWVDV","Ghyslain Lespece","BX commando droid","The rear view on plate 7 separates the center service panel from the shoulder straps. Compare the raised stock in 4, the E-5 in 8 and the blade and open grip in 9."),
  bxJaw: art("kNXK3z","Jack Bennett","BX · mechanical detail","Plates 2 and 4 show the cut under the ear, open neck, status light, overlapping waist plates and exposed hip bearings."),
  bxHeld: art("n00Y0r","Ben Chapman","Legion Studios · commando droid","Plates 3 and 5 show the one-handed hold. Plate 8 isolates the stepped tang, open grip, drive rod and wound spring on the blade spine."),
  bxEdge: art("rAk1be","Novenine","Droid Commando Vibrosword","Both profiles show the position of the grip opening, the notch ahead of the knuckles, the wide edge and the coil near the tip."),
  bxShield: art("ZeBlaw","Aviator · renders by Rupture13","Battlefront II · commando shield","Plate 3 shows the side pitch, tapered guard, six spokes and center boss with a carrier for scale. View 2 shows the one-handed firing position."),
  bxRim: model("bfe4724d8b464022a591688fc20a01fa","StarWarsEnjoyer","Droid BX Shield","The isolated front view separates the upper and lower rail lengths, the wide center, the hand opening and the nearly horizontal side ribs."),

  // CIS battle droids
  b1Plates: art("Gax98W","Jonathan Choi","B1 · game model turnaround","Plate 3 has a nearly straight front, rear and profile. Compare the narrow face, shoulder axle, waist opening, leg pivots and two whip sockets. Exclude both whips from body height."),
  b1Side: art("ZeyYO8","Tegnemaskin","B1 · bare chassis","Sheet 2 isolates the neck rake, cranial shell, back rails and tapered shins from both sides. The bare back is useful for the pilot."),
  b1Detail: art("r9gKWa","Vitalii V.","B1 · rigged detail views","Renders 3 and 4 separate the two rear head pods, neck hinge and hip carriage. The first view shows the pack behind a bent arm."),
  b1Hold: art("J9QyR","Jorge Barros","Battle droid · rifle hold","The three views on sheet 1 locate the two grips below the chest. Sheet 3 separates the dark receiver from the supporting claw."),
  b1Array: art("NxRW21","ossian lundqvist","B1 / OOM · receiver and hands","Use view 3 for the pair of stepped whip tips behind the cranial casting and view 4 for the articulated fingers on the grip."),
  oomLine: art("5BZ0EP","Carth Antilles","B1 / OOM · equipment lineup","Compare the pack and aerial hardware across the standing models in views 2 and 4. Ignore all role colors."),
  oomCommand: art("39JO8A","Matthew Roth","B1 commander · exposed frame","Views 2–4 show the narrow head underside, folded elbow, rear vents and the central waist bearing. The hand signal differs from the rifle hold."),
  oomCrew: art("lG6v1Y","Rodrigo Alonso Velasco","B1 · crew lineup","Sheet 4 shows a bare pilot and one thin stalk behind the commander. The angle hides the stalk mount. Use the physical components only."),
  oomBare: model("638d963e18834ddda4fc7aa98f7a176d","kafkaesquez","B1 · pilot housing","The elevated three-quarter view shows the top of the bare rear plate, exposed neck and a smooth crown without the extra stalk."),
  oomWhips: art("JevlBd","Tom Lemay","OOM · receiver close-up","Rear views 3 and 4 place two whip bases on the shallow back. View 6 shows the rifle carried alongside the folded chassis. Check the bracket separately for a standing unit."),
  b1Rocket: model("5f2e876792c047b789175ad4ad84c233","Eddie Roach","B1 · jetpack rig","The frontal view isolates the round lamp and projecting forearm tools. The back of the harness and nozzle count are hidden."),
  droidMod: art("La4kEA","Floris van de Wetering · DICE base models","Battlefront II · Improved Battle Droids","Plate 18 shows the B1 rocket unit’s crown light, wrist housing and compact open back frame. Plates 24 and 28 show B2 arm and flight equipment. On plate 38 the sniper’s separate side view shows the shell opening and rifle pivot."),
  b2Front: art("Qn9ZJB","Juan_gm","B2 · standing front","Sheet 2 locates both shoulder bearings, the waist axle, the knees and ankle centers. The close view on sheet 1 shows the seams between the two yokes and the narrow brow."),
  b2Side: art("BaavPk","Angry Rancor","B2 · four-view study","Compare the low V on the rear of sheet 3 and the long foot, tilted shin and position of the elbow in the side view on sheet 4."),
  b2Rear: art("EVzmEv","David Batista","Super battle droid · game model","The rear view on sheet 3 has a broad crown that narrows to a point at the bottom of the two swept plates. Sheet 2 separates the hip disks from the ribs."),
  b2Shell: art("A9kNN","Timothy Liu","B2 · UE4 casting study","The three-quarter view shows a shallow light on the left yoke, a domed bearing cover and a pair of narrow tubes above a folding hand."),
  b2Twin: art("YKLNkw","Andrew Clarke","Separatist Crisis · B2","Close view 4 separates the two projecting barrels and their shared upper bracket from the wrist hinge. View 3 shows the seam around the arched lower edge of the chest."),
  b2Gauntlet: art("Xga9Gn","Eudes de Nanteuil","B2 · arm and back","In close views 3 and 4 the paired tubes lie parallel to the forearm. The right claw curls under them. A wide V spans the back of the shoulder casting."),
  b2Cannon: art("NGV345","Joazzz","Super battle droid · alternate arm","Sheet 4 replaces the paired wrist tubes on sheet 3 with a large upper muzzle and a smaller lower aperture. The artist identifies this arm as an interpretation."),
  b2GunArm: art("BaXoZ9","Scott Webber","Republic Commando Remaster · B2","The orthographic wireframes on sheet 3 show a single deep casing and a narrow stepped muzzle instead of a manipulator. Use the arm profile only."),
  b2Launcher: art("xDv42R","Evan Cwiertny · rocket arm by Kevin Duong","Jedi Survivor · B2 rocket arm","The frontal render on sheet 1 shows the narrow launcher casing, reduced tip, arch below the chest and exposed axle. The launcher is on the opposite side here. Ignore all markings."),
  b2Pods: model("ac8a931a45994ed8b391e0f836ad2413","Nevinger","B2 · overhead pods","In the front view, two half-shells rise above the shoulder line and their inner edges leave a wide central opening. This view does not show the nozzles."),
  b1Survey: art("qQxkED","Tegnemaskin","Battle droid · macrobinoculars","Views 2–4 distinguish the hooded paired apertures, raised controls and narrow eyepieces. The overhead view locates the two long barrels under the housing."),
  e5Plate: art("mzgPAZ","Nicholas Hunter","E-5 · game model elevations","Sheet 4 is a broadside view of the barrel jacket, grip, projecting muzzle and top tube. The first three details separate the lower rail and its two braces."),
  e5Cast: model("8962dfde3cec42f3890b2924c32249f4","Sir Klutzy","E-5 · receiver and grip","The near side shows three rows of cooling slots, the raised spring tube, short rear cylinder and raked grip."),
  e5Profile: model("558a5f837f6f4e86b4845d201a316ef4","Sergio.Manzoni","E-5 · side study","Use the profile against black to check the length of the straight top tube, the opening inside the guard and the height of the separate underbarrel block."),
  e5cGame: art("vkrZ6","Joel Dabrosin","Battlefront II · E-5C production model","Plates 2–4 separate the offset side box, narrow sight, flared stock and large, open cooling jacket with five columns of slots. The forward bracket lies along the lower face of the tube."),
  e5cStock: art("ybPq0J","Nina Shaw","E-5C · Battlefront II study","Renders 1–3 show a flared shoulder stock, the top cover and a rectangular housing below the receiver. The angle hides much of the muzzle."),
  e5cBody: model("c5c1563d63324e8899ad3c679e793e72","ForkyForklift","E-5C · heavy blaster","Rear three-quarter view separates the stock socket, narrow sight rail and perforated cylindrical cooling shroud."),
  e60Game: art("d0WvJK","Gareth Thomas","E-60R · game model remake","Render 2 isolates the long tube and the shallow underslung grips in profile. Renders 1 and 3 show the short rear fins and recessed muzzle strips."),
  e60Tube: model("25690234353747db844cff11db076824","BeMacized","E-60R · launcher profile","The broadside view places the two grips under the tube and shows the end rings, fluted rear housing and long upper rail."),
  e5sStock: model("1ef4fd3673f7445589c95ba5f815687d","KO71K","E-5s · stock and muzzle","The low side view shows daylight through the stock, a thin long barrel, finned muzzle and a short sight above the raised receiver. The barrel projects farther than in Lichzar’s study."),
  e5sScope: model("496d03f362f94fdaa4602ca2d49b291d","Lichzar","E-5s · marksman profile","The full profile separates a hollow stock from the trigger guard. The thin barrel projects far ahead of the sight."),
  e5sRail: model("684d8f3cbe1649939bd55d5d452d0532","TechF0rge3D","E-5s · optical rail","Three-quarter view under grazing light shows the stepped sight, long exposed bore and open stock. The illuminated muzzle obscures its cap."),

  // Destroyer droids
  ddkPlates: art("1ePYe","Daan Meysman","Droideka · Unity model","Front and rear studio views on plates 3 and 4 show the narrow carapace, three long cutouts, ankle bearings, drive sphere and curved ground spikes."),
  ddkGame: art("NygVBN","Evan Cwiertny","Jedi: Survivor · Droideka","Use the production model’s three-quarter and rear views for the arm fairings, barrel spacing and open triangular side braces. Omit the faction paint."),
  ddkHead: model("5f40a3120b314353948c7a50d448687d","Mind Mulch for The Masses","Droideka · arm and spine","The front view separates the upper transverse beam, taper of the ribbed waist and paired gun bodies."),
  ddkRig: model("38a869298c0d44b0a504a07ab5e13dec","Eddie Roach","Droideka · rigged model","The exposed central column, rear armor, sensor stalk and hinge positions are visible without the deflector."),
  ddkWheel: model("112114d545c94deba697bd43c3af8e58","Morten3D","Droideka · shell curvature","Inspect the arc above the drive sphere and where the lower shell terminates. This model is deployed."),
  ddkScope: art("d06yK3","Aviator","Sniper · Battlefront II mod","The first three-view render places one long, thin barrel immediately below a rectangular optical window in a narrow shell."),
  ddkSingle: model("6a78fde37de94585852cc73f1bf27100","Eddie Roach","Sniper · rigged model","Side view shows the arc of the front shield continuing around the top and the three separate sights."),
  ddkSphere: model("9a1f91e4c4934386820542a7260776d4","Marcus Olsen","Destroyer · tripod","Three-quarter view exposes the three shoulder bearings around the ball and the pronounced inward hook on the feet."),
  ddkTurn: art("Bm1xrA","Etienne Beschet","Redemption · shield and folded rig","The final 3D motion study shows the shrinking deflector, tucked barrel pairs and claw travel through the wheel profile. Use the geometry without the decoration."),

  // Rain and field layers
  rainFull: art("3114r2","Isaiah Jones","Rain gear · model turnaround","The standing 3D render locates the high arm openings, straight front hem above the knees, folded hood and lower back corners."),
  rainUE: art("eJPb0b","Swade (Scott Wade)","Phase I · UE4 model","The poncho sheet shows how cloth gathers at the trigger elbow and how a longer rear tail drapes across the belt."),
  rainFold: art("EzV3w0","Chase Johnson","Poncho · Blender model","The armed stance shows shoulder width, raised folds around the glove and the diagonal fall toward the shin."),
  rainShort: art("RYAboy","Ethan Brown","Hooded cape · front and back","Use the two clothing renders to locate the angular center drop, high elbow openings and folded hood below the helmet."),
  rainCloth: art("eg0d0D","Ahmed A","Short cape · garment mesh","Front and rear views isolate the curved upper flaps, collar thickness and seam where the hood drapes over the back."),
};
