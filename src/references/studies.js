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
};
