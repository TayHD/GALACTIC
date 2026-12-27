// Public game models and digital sculpts, with locators for the relevant view.
// The viewer links out on request. It never downloads third-party model data.
const study=(url,credit,title,focus)=>({url,credit,title,focus});
const art=(slug,...details)=>study('https://www.artstation.com/artwork/'+slug,...details);
const model=(id,...details)=>study('https://sketchfab.com/models/'+id,...details);

export const studies={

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

  // Standard shoulder arms
  dc15a: art("mAwo6d","Peter Francis Howell","DC-15A · rifle assembly","Inspect the first three complete views for the flared stock and upper sight. Renders 4 to 9 isolate the action and cylindrical underslung module."),
  dc15aSide: model("1c56e12c74e746b3b88b2ef972dec06a","Dunkan_404","DC-15A · side elevation","Compare the width of the butt, lower lens housing and receiver break against overall rifle length."),
  dc15aRibs: model("9ac0bc0cb2b240f3a149ca405512fd33","KO71K","DC-15A · barrel ribs","Oblique front view shows the radial vanes, rail overhang and depth of the circular lens housing."),
  dc15s: art("Pm8Kr4","G. De Lange","DC-15S · folded stock","The third and fourth renders separate the two lower rails from the fluted tube. Use the stepped rear housing as the grip landmark."),
  dc15sStock: art("zAb8wZ","Scott Colverson","DC-15S · stock pivot","See renders 4 and 6 for the closed and extended rail, hinge, vents and two wire sight guards."),
  dc15sDetail: model("1c4286ceb6ca4596bdc333b1f48d41ef","Marr Velz","DC-15S · forward detail","Front quarter angle shows the paired sight loops, axial flutes and the narrow support under the barrel."),
  dc15sField: art("Ya4vAb","Artur Rosário","DC-15S · remastered carbine","Muzzle and breech close-ups show the raised rings and side buttons. The removable lower module differs from the reference build."),
  z6Coil: art("YBGOYX","Ian Kennaley","Z-6 · side and muzzle","First plate shows the recessed, ochre central spindle, the relief behind the forward ring and two separated grips."),
  z6Drum: model("a9db2e46c4b2479996561fa423aeb44d","KO71K","Z-6 · vented drum","Compare the forward and rear collars, perforated drive casing, tall bridge and projecting muzzle group."),
  z6Trigger: model("9b6736b4b5274421b088ef80f3eac050","Grady","Z-6 · support frame","The handle spans the body across the bore. The angled rear control rises above a narrow return under the motor."),
  rocket: art("q82RN","David Short","RPS-6 · launcher views","Compare the tube lengths, lower box, optical block and position of the grip. Ignore painted unit markings."),
  rocketModel: art("VJPgnP","Djordje Milivojevic","RPS-6 · digital model","Read the stepped rear casing and front collar sequence against the whole assembly."),
  rocketCAD: art("Zex298","Sergey Kolesnik","RPS-6 · CAD study","Use the silhouette and diameter changes in the turned tube to check the two ends."),

  // Infantry load bearing equipment
  heavyA: model("389e6a9e46404c6f8b4492f7edea7a5e","InterGalacticSupplyYard","Heavy trooper · slung equipment","Phase I gear shows the offset shoulder, diagonal webbing and the attachment on the hip."),
  heavyB: model("471764b159d3486c88272c28fc326e1d","InterGalacticSupplyYard","Heavy trooper · Phase II helmet","Use the game model for helmet clearance and the width of the carrying straps. The large launcher is a different loadout."),

  // Sidearms
  dc17: art("14eWr2","Djordje Milivojevic","DC-17 · side and top","Use the first model plate. Overall height is about 73% of length. Three upper flutes separate the rear adjuster from the long slot."),
  dc17Slide: art("WBKXRQ","Peter Francis Howell","DC-17 · receiver","The second view shows the thicker rim at the back, side recesses, trigger guard and taper of the grip."),
  dc17Dial: art("18q1aZ","Guillermo Sánchez","DC-17 · controls","The third and fifth rendered views show the short emitter, knurling on the rear dial and guard in profile. The rear screw is a separate fitting."),
  dc17Grip: art("b5e8gG","Marko Makaj","DC-17 · grip assembly","Compare the first shaded view and the 3D breakdown of the lower frame, charge cell, stepped slide and guard."),
  dc15aBody: art("mDN48E","Kuba Mazur","DC-15A · side view","Use the last render, aligned to the stock and muzzle, for the grip, triangle over the sight and lower optical tube."),
  dc15aScope: model("20c236a9db504eb0b365b9c65f374f3f","Facundo.Olmedo","DC-15A · optical tube","The broadside digital model gives an independent position for the asymmetric parked optic and the break from receiver to barrel."),

  // Commando attachments
  icws: art("Je4l20","Djordje Milivojevic","DC-17m · attachment elevations","Use plates 2 and 7 for the standard and long side projections. Plate 10 isolates the auxiliary grip, forward housing and raised optical markers."),
  icwsBody: art("8bePyR","Peter Francis Howell","DC-17m · stock","The rear three-quarter render shows the break behind the counter, the grip angle and the lower ribbed casing."),
  icwsCell: art("4bBJa8","Isaak Anderson","DC-17m · side cell","First render shows a separate cell and three narrow rails under the counter. The tubular lower assembly terminates in a tapered fitting."),
  icwsKit: art("B3P0bA","Tyler Broyles","DC-17m · paired builds","First three renders show the shared receiver and long attachment relative to the pistol grip. Look at the underside and extended barrel in renders 6 and 10."),
  icwsScope: art("nJ248O","Scott Webber","DC-17m · remaster study","Check the extended front end and slotted muzzle. The circular holographic sights and side cell are an alternate design."),
  icwsCarry: art("X12JJ0","Aviator","DC-17m · Battlefront II mod","The first and last game views establish the size of the long attachment relative to a commando and the hand position."),

  // Specialist helmets and field equipment
  engPlates: art("8wqQ2n","Zachary Pawlowski","Combat engineer · six views","Measure across the center front render from lower ports to crown. The second sheet shows the two dark openings, curved ear inserts and raised back band."),
  engFull: art("q9GRmN","Ritter Thomas Adam","Engineer · Phase II","First and second full figure renders show the two brow discs, the helmet against the torso and the treatment of the upper back."),
  engSockets: model("058657f239d14791a1eccb3bf72f3ff7","Outworld Studios","Engineer · lens opening","Three-quarter model shows the lens enclosure, continuous white cheek and recessed pair of lower filters."),
  engRim: model("7ab0b3eb9ba8479ba5e95a0dfc3a95a1","Grady","Engineer · cowl","Inspect the stepped crown, twin circular sensors, lower white lip of the shield and angular opening below the eye."),
  rescueShell: art("YBxqmX","cgi_sw_reference","Infantry pack · orthographic","Back and left elevations on sheets 5 and 6 establish the depth of the bowed front, split side braces, flap, lower buckle and separate cylinder."),
  rescueRibs: art("DAbOg9","ASM Print","Rigid carrier · shell","The first two digital renders show the unladen shell from both ends. Use the side piece gap, taper and upper return only."),
  disposal: model("9a214cf7f77e4c2ab361bdc9c1315f9d","reizer","Disposal equipment · retention clips","In the 3D front oblique, repeated bright fittings cross the two dark shoulder straps. Only the hardware informs the build."),
  disposalBase: art("AZ6JVm","Kyle Marhem","Disposal kit · sculpt","Sheets 2, 4 and 5 locate the Phase I fins, bell rim and rear vents. The torso has no pack in these views."),
  disposalBody: model("e7a5d66e23c245e4810a6fc53daa3dc4","Tony Hawk","Disposal kit · Phase I","Front A-pose. Check the width of the shoulders against the ridge and the exposed body between the hip plates."),
  medPack: model("a74ecb6ece844a22b9c88013f62cc8f4","StarWarsEnjoyer","Medical pack · rear","Use the outermost points of the side braces and the bottom cylinder. The colored trapezoid ends above the circular marking."),
  medCap: model("95f17aa62ea948c2b9dee29edfb0461b","StarWarsEnjoyer","Medical pack · rigid cover","View the sloping lid edge, lower canister and taper. This is an alternate construction by the same artist."),
  medCarry: model("e7f2a1fbfdcd41f59ba03fe48ae39004","Marr Velz","Medic · Phase II","Front of the standing model. Isolate the shape of the Phase II face, arm plates and upper leg coverage."),
  fieldGroup: model("b7ee78b9cfc14062b0bca5545e28b80c","Outworld Studios","Field packs · three assemblies","Compare the flap, mounting rails and bottom canister of the first pack to the radio-equipped variant at the right."),
  sonic: study("https://steamcommunity.com/sharedfiles/filedetails/?id=783953046","The Forgotten Architect / [SBS] The Guy","CGI Special Ops · game models","Front in screenshot 4. Compare the cheek span, projecting forehead key and corner of the narrow visor. In screenshot 2 the ear housing has a long horizontal edge and four vents above it."),
  sonicCommand: study("https://steamcommunity.com/sharedfiles/filedetails/?id=944131240","Grady / kev675243","Special Operations · equipment lineup","The first in-game lineup has the tall rectangular forehead fitting. Read the rangefinder on the figure facing the camera near the center."),
  sonicGear: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2057708200","PrisMantis / LoudMantis","Phase I · Special Operations","First and second game screenshots. Check the hexagonal ear, single shoulder guard, chest strap and open front of the waist panels. Ignore the markings."),
  sonicCup: art("xYnbBO","Wallace","Special operations · ear detail","The render shows a narrow inner socket and sharply beveled rim of the hexagonal cover. Only use this later model for the acoustic hardware."),
  sonicKit: study("https://steamcommunity.com/sharedfiles/filedetails/?id=1470492357","Mangle / Gonzo / .smitty","Special operations · Battlefront II mod","Screenshot 2 shows the command loadout from the front, a raised left shoulder guard, slim collar, paired belt cases and split garment. This model uses the later jaw."),

  // Pressure visor
  slitRig: art("y46LdO","CommanderPrime","Slit visor · armored figure","The middle figure of the gray and wireframe turnarounds sets the rim height, front hem, asymmetric guard and length of the two cloth panels. The portrait shows the small left strap fittings."),
  slitFace: model("e45ca1818a1f41d1b7436bc1debb89a1","DroneB","Pressure helmet · front","The unpainted 3D model shows a shallow double-dip visor, narrow raised breather, paired pressure valves and the profile below the two cheek steps."),
  slitBody: model("bc86f5ddad9d4936aeff77803cbead71","InterGalacticSupplyYard","Jedi · complete armor","Oblique suited character. Look at the depth of the chin, overhead curve and split skirt. Use the white equipment base in the viewer."),
  slitGame: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2682634153","Nada / Foranox / Respawn Entertainment","Purge equipment · game presentation","Compare the chin vents in the cover render and the higher right shoulder on both turnarounds. The second lineup shows the open cloth panels. Only use the pressure helmet version."),

  // Phase I aircrew and walker safety equipment
  flightFront: study("https://steamcommunity.com/sharedfiles/filedetails/?id=636815711","Tac","Phase I pilot game model","Yellow pilot, front in the selection screen. Compare the edge of the ear housing, case center, and overall loop width against standing height."),
  flightTurn: study("https://steamcommunity.com/sharedfiles/filedetails/?id=1271931913","Tac","Phase I pilot profiles","Warthog front and profile game views. The overhang at the rear of the dome covers a fitting above a low loop around the neck."),
  flightDial: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2329750527","VoxShroom","Pilot chest controller","Close frontal render of the V-RP game model. A single dial, recessed switch bank, transverse cylinder and short leads define the housing."),
  flightStudy: model("2497b3c47a064c7e8375b8a23538df0a","AirStudios","Pilot helmet and supply unit","Look down the left side at the circular comms socket, dark inset in the tapered ear rail and rolled chin edge. Use the profile of the yellow area only."),
  flightWhole: model("94c16ec8088545e9ae924f0a94b30968","Tigerar1","Starfighter pilot T-pose","Centered figure from the front. Compare width of the controller between the leads with the base of the helmet and knee plates."),
  flightAngle: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2523266552","AussiWozzi","Phase I clone pilots","First three-quarter render. Check the curved visor edge, dark joint under the cheek and tight cable turn at the front of the shoulders."),
  gunDeck: study("https://steamcommunity.com/sharedfiles/filedetails/?id=1592140146","Sample / Lobby_Bandit","Tank gunner at controls","Side and low three-quarter game captures. Check the Phase I face, skirt and padded right shoulder above the control levers."),
  gunTee: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2318600939","Fisher / KérioX / Magma","AT-TE gunner game models","Use the first standing model in the testing room. Compare the upper vest, shoulder guard, brow band and shell width. The face is Phase II."),
  gunHelmet: model("aa1ca6cfec7045d99b478fa004b2bffb","InterGalacticSupplyYard","AT-TE blast guard","Three-quarter gunner model. Compare the taper of the over-shell, center lift at the brow and protection across the upper ribs. Exclude the later faceplate."),

  // Pressurized flight equipment
  arcPilotA: study("https://steamcommunity.com/sharedfiles/filedetails/?id=3414903104","Hazel","Episode III pilot game model","Standing front and rear. Locate the case, shoulder webbing, plain sleeve, vest hem, boot tops and belt. The open face informs the equipment envelope only."),
  arcPilotB: study("https://steamcommunity.com/sharedfiles/filedetails/?id=3461640255","perc","Flight visor and hose layout","Centered front game render, then the hangar lineup. Read the brow, amber aperture, lateral cups, end fittings and three illuminated bars on the case."),
  arcSupply: model("2e722632304a4f8091cea0b163bd2d65","InterGalacticSupplyYard","Pressure garment and supply module","V-wing aircrew model at three quarters. Compare the shared ribbed hose section, rear Y harness and cylinder below the control unit. Omit the V-wing face."),
  sealFront: art("18w9rq","Jackson Omlid","Enclosed Phase II pilot","Use the head-on render for brim, rounded ear housings and U-shaped inlet. Inspect the last two profiles for depth and tilt of the respirator."),
  sealSide: art("3qkZ6m","Andrew Crossen","Pilot helmet sculpt","The frontal view locates the vent rows. Profile shows the protruding lip and side intake below the cutout."),
  sealKit: art("Ga3k3a","Jackson Kidd","Pilot breastplate assembly","Fourth render of the transitional kit. Only the controller, short hose path, mounting height and throat clearance are shared."),
  sealModel: model("2136fc240be24f148534dfbaa6c3b9c7","Grady","Phase II pilot shell","Front quarter of the digital model. Contrast the narrow dome center with the two broad overlapping side panels and recessed glass."),
  stealthCase: study("https://steamcommunity.com/sharedfiles/filedetails/?id=3477710468","Guac","Stealth pilot game model","Inspect the centered A-pose on gray for the belt and cropped breastplate. The large front view shows the small indicator panel and single angled lead."),
  stealthCup: art("aYXqaR","Jovan Jachovski","Stealth helmet","The three-quarter model shows a low forehead inlet, longitudinal duct and the width of the square jaw under the ear cup."),
  stealthKit: model("2dbff9d713684b9ca46904456a48649e","Grady","Stealth flight equipment","Frontal 3D model. Trace the white shoulder bell, central hose and three chin slots on each side. Ignore the alternate belt treatment."),
  stealthRoom: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2215890596","Sour / banks","Pilot game-room model","In the seated and standing views the low chin connects to a small gauge above the short vest. Check where the lead clears the shirt."),

  // Republic aviation
  laatView: art("Xad1eR","jordi van hees","LAAT/i · flight studies","The first and fifth 3D renders locate the framed side turrets, drop of the wings, tandem glass and gap between the launch pods. Compare the unlit silhouettes."),
  laatAccess: art("elbRXG","Joazzz","Gunship · service and bay views","Use the third frame for the closed door run, the fifth for the exposed beam turret, and the sixth through eighth for the rear ramp and cargo deck. The remix has enlarged tubes and reinforced turrets."),
  laatGame: study("https://steamcommunity.com/sharedfiles/filedetails/?id=3160818469","DICE / Stefano","Battlefront II · LAAT/i","The game prop from the front, aft and inside in images one through five. Check rear vents, the front access arch, raised center spine, slotted doors and placement of the deck rails."),
  laatCabin: art("49vNv1","Matthias Eisenheld","Modular gunship","Open and closed hull renders and the two interior views. Use the chamfered passenger bay cross section, overhead handrails and central aft bulkhead."),
  laatPlan: model("4b8242906a0e4080b8bc5b420fb05efc","Neo Terra Rex","Gunship plan view","The view up at the keel shows the flat center panel, wingtip chord, span between the two wing balls and spacing of the broadside spheres."),
  laatLayout: art("EzBo6e","Matthew Greene","Gunship airframe","The third and fourth images show the tandem canopy, wing ball, front fairings and underside of the upper launcher. Use the clay side and rear views for the door overlap. Omit decorative paint."),
  laatPod: model("c55d3e304cd94b47be06a0f28a32dfc3","pra_viilon","Flight configuration","Compare the two forward barrels, relative heights of the ball turrets and the wing dihedral in the frontal render."),
  jetMounted: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2056566678","hisui","Phase I · field jetpack model","Game add-on. The two rear shots show the raised center cylinder above the domed pods and the nozzle bells just above the belt."),
  jetProp: study("https://steamcommunity.com/sharedfiles/filedetails/?id=1211607762","Rush / Sneaky Lamb / OG Zeus","ARC jetpack · game prop","The third wall view gives the span between exhausts and the overall body width. Compare the shaped outer plates and raised back rib."),
  jetPlan: art("Ev29rn","Conor Mcgeoghegan","Twin-cylinder pack · modeling study","Use the 3ds Max back and side elevations for the angles of the bells, lowered side caps and center spike. Ignore the display support."),
  jetLift: model("2562e42d6a5149d8bff87ea8931c6066","InterGalacticSupplyYard","Classic jet trooper · pack study","The isolated 3D remake shows two lobes tapering to short, hollow exhausts, inboard grilles and a central crown. The assembled view by the same artist is counted here once."),
  jetLegacy: model("e19e7fd247b346f4bee76790247c751c","LombaxLover2K","Battlefront II (2005) · jet trooper","Front T-pose of the classic game model. The pack fits behind the shoulders and terminates above the belt. Use the white armor silhouette."),
  jetBells: model("e464a25751a442cda5beb68d5f960e0b","Mike Chan","Jet trooper · fitted equipment","The underside in the low angle shows how the bell clears the outermost belt pouch. Check the mounting height. The booster shape differs from the classic pack."),
  marineSheet: art("qA4YyN","Jackson Kidd","Marine equipment · turntable","Second Blender render. Use the four projections and two large helmet details to compare the rolled cowl, veil drop, pack, vest and split hem."),
  marineKit: study("https://steamcommunity.com/sharedfiles/filedetails/?id=3159245893","Hazel / Sample / Fisher / KérioX","Marine equipment · white game kit","The white kit in the first game render shows the cropped shoulder wings, narrow visor, rib pockets and outer cases. The second shows the layered hood on the rear pack."),
  marineFace: art("OoqYrw","Iosif Puia","Marine and command · 3D set","The third render combines digital sculpts with EA and DICE parts. Use the folds between the visor and chest and the side cut of the bell. The fourth shows the command helmet."),
  polarSuit: model("9776a92b56684a24acfa0186f89dcb79","Weren","Cold assault · game model","T-pose of the Mount and Blade mod. Trace the rounded chest cover, vertical strip at the waist, quilted leg, narrow gaiters and hanging hem."),
  polarVest: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2696959980","hisui / Nekuro / Ace","Cold assault · CGI playermodel","Last lineup. The smooth vest ends at two narrow cases and rises above the hip plate at the center. The soft seal curls down over the top edge."),
  polarPack: study("https://steamcommunity.com/sharedfiles/filedetails/?id=3485579559","Davy","Cold weather · game equipment","First portrait and third side image. Check helmet flare, vest controls, beacon and the space occupied by the pack in profile. Omit the unit paint."),
  aridKit: model("a7a8bc1855b146df837f829c5e3ffb1f","Grady","Desert trooper · Blender model","The 3D model uses game parts. Compare the flare below the visor, angle of the mask, twin pouches, cartridge belt, lower knee plates and three separate fabric panels."),
  aridMask: art("3dKE1E","HysteriaPortfolio","Desert clone · Cinema 4D","The oblique helmet study gives the protrusion of the filter rims, triangular break below the nasal bridge and separation of the lenses. Use the shorter twin filters from the assembled model."),
  aridCloth: model("9fb0032b1f7048c7b50f023e1f247ef1","JCarpenter_48","Sand equipment · Battlefront III style","The front game-style study shows how the long outer panels clear the knees and the ankles. Use the drape only. The helmet and chest differ from the selected kit."),
  diveJets: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2171280511","MandalorianBusiness / Magma / Dr.Arxangel","Underwater equipment · game mesh","First image, rear projection. Measure the long cylinders and flared vanes against the figure. The second close-up shows the narrow, deep face seal and the two side ports."),
  diveArmor: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2318799659","Grandayen / SaltyArgo / Helios","TC13 diver · player model","Third game view. Compare the shoulder tips, segmented belt, inset seams, shell covering the ribs and fin on the forearm. The back unit is a different design."),
  diveGear: study("https://steamcommunity.com/sharedfiles/filedetails/?id=3471460904","Davy","Phase I diver · 3D kit","Second image, center figure. Check the seal around the ears, high hose routing, open ankle spacing and broad swim fins. Disregard the alternate thigh plates."),

  // Command equipment
  commandEarly: model("50abdfcefe1147728328b04468beed55","Judge-1964","Phase I · command attachments","The front-facing 3D figure shows a continuous dome, short peak, low side blades with square edges and a short whip on the left shoulder. Use the bare shell and equipment shapes."),
  commandOptic: study("https://steamcommunity.com/sharedfiles/filedetails/?id=2183404855","Rat Mommy","Phase I · Battlefront II player model","Use the title close-up for the peak, lamp barrel and cheek cover. The last game screenshot shows the short, sharply inclined shoulder antenna."),
  commandLate: study("https://steamcommunity.com/sharedfiles/filedetails/?id=3601139813","Hazel / Waffular","Phase II · player model","Use the first front and rear pair for the top guides, shoulder radio, chest module, central jetpack opening and taper. The second close-up shows the switch and lamp mount."),
  commandRear: study("https://steamcommunity.com/sharedfiles/filedetails/?id=1664871153","KérioX / Gorka / DICE","Battlefront II · command pack","The large paired 3D view shows the low curved lobes, exposed center cylinder, upper latch and the four squares on the chest module. Use hardware only."),
  atteProfile: art("JvL6O0","Keren Michella","AT-TE Walker","Side render 5, gun and cheek closeups 6–8 and feet 10. Folded outer legs, proud center hinge and pointed splinter hood."),
  atteRig: art("L4AWLl","Aleksandr Kiselev","AT-TE · Unreal walker","Views 2–5 and orthographic mesh 8. Axle spacing, feet, control cab, high walking position and mechanical hinge axes."),
  attePoly: art("eDGA6","Eduardo Salce","AT-TE · High poly","Maya clay and wireframe views 1–4. Sloping roof planes, rear cheeks and spacing between the two tiers of weapons."),
  atteMesh: art("xz05WX","Haruka S","AT-TE · Maya walker","Side and wire views 5 and 6. Front rail, relief between the hull sections and bow guns."),
  liftAssembly: art("2Bgzav","Lou Chevreux","LAAT-C · AT-TE lift","Models in images 3–7. Fitted the Blender viewport, image 6. The oblique underside in image 4 shows two lifting spars per side, stepped magnetic heads and pipe routing."),
  liftPlan: art("9EqvWW","Ricardo Peña","LAAT/C · Cargo carrier","Plan and underside, images 3 and 4. Wing span, engine position, forward chin and relative length of the pressure hull."),
  liftPair: art("wrvEog","Sercan Çolak","LAAT-C · Turnaround","The two KeyShot views show the double exhaust rings, vent bank and square-section lifting forks."),
  liftDetail: art("Al5bdm","Outworld Studios","LAAT/C · Cockpit and gantry","Details in images 2–4 and clay views 8–9. Single cockpit, gear attachment, gimbal lips and top cover."),
  arcFlightPlan: art("XB5rXL","Ondřej Ondráček","ARC-170 · Hard surface model","Orthographic side, plan and front, views 3–5. Wing perimeter, nose bend, foils, cannons, canopy steps and deployed gear."),
  arcFlightGame: art("xD8qDr","Lord Poncho","ARC-170 · Republic Assault","Game model, views 1–3, based on the Battlefront 2017 build. Fuselage breaks, closed S-foils, gun housings and colored panels."),
  arcFlightDeck: art("WXmemN","Ritter Thomas Adam","ARC-170 · Flight deck and aft guns","Views 1–7 and wireframe 9. Intake splitter, three glazed stations, turret, open engine bays and detailed nozzles."),
  arcFlightTail: model("6d919868952247988eef505c81bdbb29","Neut2000","ARC-170 · Battlefront II","Rear game mesh view. Two engine tubes, centerline gun separation and underside of the fixed wings."),
  arcFlightWing: model("b9407262cdf34d37b0720ca6b70469be","DrEgguin","ARC-170 · Wing roots","Forward quarter render. Diagonal intake, forked upper foil, access notches and long muzzles."),
  torrentFold: art("n0r42o","Digital Shipyard","V-19 Torrent · Flight and storage","Digital model, front and rear quarters 1–2, frontal 3, stowed 4–5. Side wings rise at the nacelles and the center fin flips over the rear axle."),
  torrentGame: art("ob4WOW","Lord Poncho","V-19 Torrent · Republic Assault","Model views 1–3 and game views 4–5. Underside recesses, cannon saddle, three-way intake brace and ventral engine."),
  torrentPanel: art("OyE9xv","Liam Lawless","V-19 · Wing stations","Gray model deployed and folded, views 1–2. Panel edges and fixed aft canopy on textured view 3."),
  torrentBay: model("d10a382ebe764df5afa5ad87ad12ebde","AirStudios","V-19 · Airframe deck","Raised engine surrounds, canopy crest and steps in the leading edge of the deck."),
  torrentVane: model("67804739c036405faea16120d31bc65a","A308 Digital","V-19 · Wing taper","Three-quarter model. Stripe break, tip blaster depth and taper of the split nose."),
  btlPlan: art("Pem1PZ","Miguel Ángel","BTL-B · Enclosed bomber","Overhead 4, underside 5, canopy 6, shoulder and stern 7–8. Engine spacing, split nose, cockpit, turret, socket and ventral spine. Shape only."),
  btlGame: art("RyPzqE","Lord Poncho","BTL-B · Game model","Views 1–3 and game views 4–6. Closed nacelles, weathered ochre edges, long dorsal covers and split cockpit glazing."),
  btlBay: art("lGNodO","Isaiah","BTL-B · Fairings","Standard ochre model in views 7–8. Rear engine lips and underside cutouts. Excludes the X1 test scheme."),
  btlDrive: model("581aaadf38c74a74aa4005287c1b88e3","AdmiralPlackbar","BTL-B · Low side view","Raking 3D view of nose guns, slim keel and raised rails along the full length of each engine."),
  btlCockpit: model("102aab8967174476b264d69e979f9d70","A308 Digital","BTL-B · Cab and turret","Forward quarter view. Canopy breaks, dorsal turret placement and recessed panel between the nose bores."),
  btlSkid: art("3qQQ2g","Sigurd.W.Gruenke","BTL-B · Landing contact","Three-quarter model with the single runner under the forward pod and a recessed attachment point. No visibility into its retraction path."),
  rtSurvey: art("Dxar3o","Isaak Anderson","AT-RT · Running gear","Front 5, side 6 and low quarter 1. Hip, triple link, slotted shin and center rocker in 4. Seat and lamp in 3 and 7."),
  rtGame: art("oJWoGB","John Oakey - Brown","AT-RT · Battlefront II study","Beauty, front, side and controls in 1–5. AO model in 8 shows the center post, fork, linked toe and swept fin edges."),
  rtMechanics: model("22ef70d90e834539ac4e6c790acba8dd","Jakob Sailer","AT-RT · Walker rig","Right quarter of the animated model. Fins, lower lamp, tapered barrel, rear radiator and shock placement."),
  rtRear: model("6c070bb32be44b9cbb65c1ed389b0a9f","Neut2000","AT-RT · Battlefront II","Rear game model. Cylindrical hip shafts, two outer foot pads and upright mast."),
  rtDriver: art("8bzlkn","Project Infinity 3D","AT-RT · Rider and lamps","Rigged walker and seated driver, near-front angle. Lamp placement and exposed shoulders."),
  rtPlate: model("d3c25a8a7e6d47359273dd3fee59c3b5","FallenRedn","AT-RT · Side shields","Forward quarter of the game-ready walker. Observe the open keel and centerline pivot under the forked shield."),
};
