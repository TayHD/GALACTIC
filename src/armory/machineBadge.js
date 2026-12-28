// Small vector silhouettes share the reference of the indexed chassis.
const b1='<path fill="#d7b991" d="M14 49V25l-5-3v-6l7-6q9-2 15 1l6 5 14 18-4 4-17-7-8-7-3 4v21Z"/><path fill="#94734c" d="m12 17 4 7-3 9-5-3 2-12Zm23 16 12 5-1 2-10-4Z"/><circle fill="#252933" cx="28" cy="17" r="2.6"/><path stroke="#e2c9a5" stroke-width="1.2" d="m24 18 8-2"/>';
const b2='<path fill="#b0b3b9" d="M5 31v-9l14-8 4-3h10l5 5 13 8v10l-5 5-4-4-2 10-12-7-12 7-3-14-5 4Z"/><path fill="#747881" d="m12 28 9-8 4 7 6 2 5-9 8 10-4 9-11-6-13 7Z"/><path fill="#40444a" d="m22 11 4 19h5l4-19Z"/><ellipse fill="#dfe0e4" cx="28.5" cy="14" rx="4.3" ry="6.3"/><circle fill="#ff4e28" cx="40" cy="22" r="2"/>';
const dd='<path stroke="#b57454" stroke-width="5" d="M16 33Q6 13 26 9t18 19"/><path stroke="#949ba3" stroke-width="3" d="M28 16v23M7 46l2-6 19-5 18 5 3 7M8 34l5-14 15 4 15-4 5 14"/><path fill="#bb7453" d="m19 16 10-5 9 5-3 3H23Z"/><circle fill="#a7664c" cx="28" cy="36" r="7"/><circle fill="#f45133" cx="28" cy="23" r="2"/>';
const tank='<path fill="#9ea3ab" d="m10 34 7-12h4l3-6h13l7 15 6 4-1 6H7l-2-5Z"/><path stroke="#d7c09d" stroke-width="4" d="M28 19H6M8 32h37"/><path stroke="#25292c" stroke-width="3" d="M13 36h30"/>';
const droid='<path fill="#9ba4b1" d="M12 15 21 9h14l9 6-4 14-5 4-3 9-4 3-7-6-2-9-5-3Z"/><path fill="#212630" d="m17 17 9 2v4l-7-2ZM38 17l-9 2v4l7-2Z"/><path stroke="#fa5035" stroke-width="2.5" d="M20 20h4m7 0h4"/>';
const gray='#aeb4bd',pale='#d2d6da',dark='#616979',steel='#848994',ink='#23262c',
  rust='#c47a59',red='#f7492b',gold='#f6b043',sand='#d8c9ad';
const shape=(color,d)=>'<path fill="'+color+'" d="'+d+'"/>';
const line=(color,width,d)=>'<path stroke="'+color+'" stroke-width="'+width+'" d="'+d+'"/>';
const spot=(color,x,y,r)=>'<circle fill="'+color+'" cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
const pair=(color,x,y,r)=>spot(color,x,y,r)+spot(color,56-x,y,r);
const mirror=mark=>mark+'<g transform="translate(56) scale(-1 1)">'+mark+'</g>';
const bx=shape(steel,'M13 19Q15 7 28 7t15 12l-3 13-8 15h-8l-8-15z')+
  shape(dark,'M28 8v23l11 1 3-12Q40 10 28 8M18 33h20l-6 14h-8Z')+
  line(ink,1.5,'m23 43 1-7h8l1 7')+pair(ink,20,23,4.3)+pair('#c7e5ff',20,23,2.64);
const magna=shape('#978872','M5 45l5-14 7-21 11-3 12 5 6 19 6 14-11-4-13 4-12-4Z')+
  shape(ink,'M14 21 27 16l16 5-5 16-10 5-10-5Z')+shape(steel,'M25 23h6v8l4 2-7 6-7-6 4-2Z')+
  pair(red,19,25,3.65)+line(sand,2.7,'M13 17 29 12l12 7M18 39l11 6 16-7');
const tactical=shape(sand,'M11 22q0-13 17-13t17 13l-6 9q0 11-11 11T16 31Z')+
  shape(dark,'M17 22l4-8h14l4 8Z')+shape(ink,'M21 21l2-5h10l2 5Z')+
  shape(steel,'M5 22h46l-2 8H7Z')+line(pale,2.7,'M5 22h46M14 26h7m14 0h7')+
  line(ink,1.4,'M17 35q11 3 22 0');
const superTac=shape(gray,'M10 22 17 9h22l7 13-4 13-7 11H21l-7-11Z')+
  shape(ink,'M12 22 19 11h18l7 11-5 9-10-9h-3l-8 9Z')+
  shape(dark,'M25 29h6l4 9-4 8h-6l-4-8Z')+pair(gold,19,24,2.6)+spot(gold,28,17,2.9);
const aqua=shape(pale,'M10 19L28 12l18 7-18 7Z M4 24l16 2 8 3 8-3 16-2-10 6-7 5-3 8h-8l-3-8-7-5Z')+
  line(dark,2,'M11 21l10 3m14 0 10-3M24 35h9m-8 5h6')+spot(ink,28,25,5)+line(red,2.8,'M28 23v4');
const dwarf=line(gray,1.4,'M28 6v8')+shape(steel,'M14 27a14 14 0 0 1 28 0l-3 6-11 2-11-2Z')+
  mirror(line(gray,3.8,'M21 31l-5 4-8-11-2 12 3 8h-4')+line(dark,2,'M6 34h11')+
  spot(ink,22,21,3.9)+spot(red,22,21,2.1))+line(pale,3,'M28 27l6 7')+spot(ink,34,34,1.5);
const homing=mirror(line(gray,2.9,'M4 44l6-27v-6M8 18l16 4M8 22l14 5')+line(steel,2,'M1 44h6'))+
  line(steel,4,'M28 12v24')+spot(gray,28,24,9)+line(dark,1.5,'M19 24h18')+
  spot(pale,28,12,3.2)+spot(pale,28,36,3.5)+spot(red,28,12,1.48);
const tri=spot(steel,28,17,10)+line(dark,3.5,'M28 18v15')+line(pale,1.2,'M19 16h18')+
  mirror(line(gray,3.33,'M26 32l-5 5-6-12-9 16 2 5')+line(rust,2,'M22 27l-4-1'))+spot(red,28,22,2.2);
const crab=mirror(line(steel,3,'M25 25l-8 7-7-11M26 20l-4-8')+shape(rust,'M11 18l1 10-1 7-4 9-3-10 2-9Z M28 18l-13 4-4 5 15 2Z'))+
  shape(dark,'M21 19h14l-7 13Z')+spot(red,28,22,2.24)+pair(gray,24,34,3);
const laat=mirror(shape(pale,'M27 15H19L3 32v3l17-9 4-1Z')+shape('#923b32','M27 16H18l-5 5 4 3 9-4Z')+
  spot(steel,21,16,4.5)+spot(ink,21,16,2.2)+spot(gray,10,30,2.6)+
  line(steel,2.5,'M15 35h9')+spot(gray,14,35,3.3)+spot(ink,14,35,1.85))+
  shape(pale,'M23 17h10l3 14v7q0 5-8 5t-8-5v-7Z')+
  shape('#923b32','M26 18h4l2 12h-8Z')+spot(ink,28,21,2.1)+spot(ink,28,27,2.7)+
  pair(dark,24,37,3.3)+pair(ink,24,37,2.35)+pair(pale,24,37,1.06);
const cube=shape(gray,'M8 11H48V49H8Z')+shape(pale,'M7 6H49V11H7Z')+
  line(ink,2,'M7 29H49M28 11V49')+spot(ink,28,29,9)+spot(steel,28,29,7)+
  line(ink,2.8,'M21 15H35')+pair(rust,13,13,1.8);
const wall=shape(gray,'M5 16H51V40H5Z')+pair(dark,9,29,4)+shape(steel,'M3 13H11V43H3Z M45 13H53V43H45Z')+
  line(ink,2.3,'M16 20H40M16 32H40')+line(rust,3,'M4 24H10 M46 24H52');
const ammo=shape(gray,'M3 21Q3 14 10 14H46Q53 14 53 21V35Q53 42 46 42H10Q3 42 3 35Z')+
  line(ink,2.1,'M10 14V42M19 14V42M28 14V42M37 14V42M46 14V42M3 25H53')+
  line(rust,3,'M12 23H17M39 23H44');
const cargo=shape(gray,'M4 16H52V41H4Z')+shape(pale,'M6 12H50V15H6Z')+
  line(ink,2,'M4 29H52M17 16V41M39 16V41M28 16V41')+
  pair(ink,17,29,6.5)+pair(steel,17,29,5.17)+line(rust,2.41,'M11 14H17');
const drum=shape(gray,'M16 12Q16 8 28 8Q40 8 40 12V43Q40 48 28 48Q16 48 16 43Z')+
  line(ink,2.51,'M17 22H39M17 28H39M17 34H39')+shape(steel,'M19 5H37V11H19Z')+
  line(rust,3,'M17 16H39')+line(dark,9,'M28 23V33')+spot(pale,28,24,2.26)+spot(pale,28,33,2.26);
const water=shape(gray,'M14 9H42Q50 28 42 47H14Q6 28 14 9Z')+line(steel,5,'M15 8H41M15 47H41')+
  line(ink,2.25,'M11 28H44M17 21V34M24 21V34M31 21V34M38 21V34')+line('#6799b1',3,'M15 9H41');
const medcase=shape(pale,'M8 16Q8 12 14 12H42Q48 12 48 16V40Q48 43 42 43H14Q8 43 8 40Z')+
  line(dark,6,'M8 28H48')+line(ink,5,'M16 28H40')+line('#6ccee0',2,'M25 28H34')+
  spot(rust,20,28,1.74)+pair(gray,16,44,2.25);
const screen=shape(steel,'M15 10 20 7H36L41 10 42 19 38 46H18L14 19Z')+
  shape(pale,'M14 19 15 10 20 7H36L41 10 42 19 32 28V45H24V28Z')+
  shape(ink,'M19 13H37L38 17 36 20H20L18 17Z')+
  line(gray,3.6,'M16 47H40')+line(gold,1.6,'M17 24L20 27M39 24L36 27');
const power=shape(steel,'M6 20 11 15H45L50 20V41H6Z')+
  shape(ink,'M7 24H49V36H7Z')+shape(gray,'M11 15 15 10H20L24 15ZM6 20H50V24H6ZM6 36H50V41H6Z')+
  line(steel,2.2,'M10 25V35M15 25V35M20 25V35M25 25V35M30 25V35M35 25V35M40 25V35M45 25V35')+
  line(gold,2,'M32 17H41');
const pallet=shape(dark,'M4 23l24-10 24 10v9L28 43 4 32Z')+
  shape(gray,'M4 22l24-10 24 10-24 12Z')+shape(steel,'m10 22 18-7 18 7-18 9Z')+
  shape(gold,'M21 22l7-3 7 3-7 4Z')+mirror(shape(ink,'M9 29l13 6v6L9 35Z'));
const holo=shape(steel,'M13 30h30v11q-15 8-30 0Z')+
  shape(pale,'M5 27q4-8 23-8t23 8v6q-23 14-46 0Z')+
  shape(dark,'M10 27q17-11 36 0-17 11-36 0Z')+
  shape('#68cce6','M14 27l9-11 4 6 7-12 8 17q-14 6-28 0Z');
const reel=shape(steel,'M12 17h32v24H12Z')+line(ink,2,'M18 18v22m5-22v22m5-22v22m5-22v22m5-22v22')+
  mirror(shape(gold,'M8 14h6v29H8z')+line(gray,2.5,'M9 27H5v18h23'));
const rayShield=shape(gray,'M28 34 4 42 8 47 28 41 48 47 52 42Z')+shape(pale,'M18 9H38L41 15 38 20H18L15 15Z')+
  line(dark,2.6,'M19 20V36M37 20V36')+line('#58b4f2',4,'M28 21V35')+shape(steel,'M17 35H39L42 43H14Z');
const shieldField=line('#58b4f2',2.4,'M5 44A23 27 0 0 1 51 44Z')+line('#8fd0f5',1.5,'M28 18 37 23V33L28 38 19 33V23ZM37 23 46 21M19 23 10 21M37 33 45 39M19 33 11 39M28 38V44');
const spawnBeacon=line('#58b4f2',3,'M12 13A16 5 0 1 0 44 13A16 5 0 1 0 12 13')+line(gray,3,'M28 13V26')+
  shape(pale,'M22 25H34L35 41H21Z')+line(steel,4,'M23 40 8 48M33 40 48 48');
const gnkStation=shape(gray,'M4 45H52V50H4Z')+shape(steel,'M5 24H17V44H5ZM39 24H51V44H39Z')+
  shape(pale,'M20 9H36L39 23H17ZM18 26H38L35 39H21Z')+line(ink,2.4,'M16 24.5H40M24 40V45M32 40V45')+shape(ink,'M23 12H33V19H23Z');
const ewebNest=line(steel,4.6,'M4 17 16 20')+shape(pale,'M16 13H35L42 11V25L35 23H16Z')+line(gray,3,'M27 23V31M27 30 16 38M27 30 38 38')+
  shape(steel,'M4 36 18 33 20 48 7 50ZM21 33H35L36 48H20ZM38 33 52 36 49 50 36 48Z');
const astromech=shape(gray,'M8 22H15V44H18V50H5V44H8ZM41 22H48V44H51V50H38V44H41Z')+shape(pale,'M16 20H40V42L36 46H20L16 42Z')+shape(steel,'M16 18A12 11 0 0 1 40 18Z')+line('#a67a34',3,'M16 16.5H40M19 25H37M28 30V39')+shape(ink,'M25 9H31V14H25Z');
const gnkDroid=shape(pale,'M16 10H40L44 28H12Z')+shape(steel,'M11 28H45V32H11Z')+shape(pale,'M14 33H42L37 43H19Z')+line(ink,4,'M22 43V48M34 43V48')+shape(ink,'M20 14H36V22H20Z');
const badges={gnkDroid,astromech,rayShield,shieldField,spawnBeacon,gnkStation,ewebNest,garPallet:pallet,garDrum:drum,reel,holo,pallet,power,screen,medcase,water,drum,cargo,ammo,wall,cube,laat,b1,b2,droideka:dd,ddkSniper:dd,bx,magna,tactical,superTac,aqua,dwarf,homing,tri,crab};
export function machineBadge(spec,vehicle) {
  return '<svg class="badge" aria-hidden="true" viewBox="0 0 56 56">'+(badges[spec.machine]||(vehicle?tank:droid))+'</svg>';
}
