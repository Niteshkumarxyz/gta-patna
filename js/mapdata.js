'use strict';
// Asli Patna ka naksha: OpenStreetMap (ODbL) ki sadkon ke mod naap kar banaya. Har sadak, chauraha, flyover aur jagah ka kram, disha aur ghumav wahi hai, bas doori chhoti.
// x = purab, z = dakshin. Ganga uttar-pashchim (Digha) se dakshin-purab (Patna City) ki taraf behti hai.
const RING = { x: -1252, z: -657, r: 24, w: 13 }; // Digha Golambar
const ND = {
  // JP Ganga Path (Marine Drive): Digha Golambar se Didarganj
  x2: [-1492, -668], x1: [-1448, -706], x0: [-1357, -692],
  g2: [-1162, -602], g2a: [-1057, -496], g2b: [-997, -438], g3: [-907, -390], g3a: [-817, -357], g4: [-719, -336], g5: [-565, -301], g5a: [-457, -303], g6: [-367, -318], g6a: [-277, -310], g7: [-180, -285], g8: [-67, -255], g8a: [83, -229], g9: [248, -202], g9a: [338, -213], g10: [443, -255], g10a: [533, -289], g11: [593, -301], g11a: [683, -247], g12: [773, -170], g12a: [863, -80], g13: [945, 14], g13a: [1028, 49], g14: [1103, 84], g15: [1193, 113], g16: [1300, 118], g16a: [1370, 160], g16b: [1398, 262], g17: [1410, 350],
  // Ashok Rajpath: Danapur se Patna City
  a0: [-1482, -622], a9: [-1348, -612], a1: [-1282, -574], a1a: [-1222, -556], a1b: [-1147, -505], a2: [-1072, -425], a2a: [-997, -357], a3: [-922, -312], a3a: [-840, -283], a4: [-742, -268], a4a: [-660, -260], a5p: [-589, -233], a5: [-557, -185], a5a: [-470, -238], a6: [-385, -226], a7: [-209, -180],
  b0: [215, -27], b1: [420, -85], b2: [593, -95], b3: [650, -85], b4: [773, -10], b4a: [833, 37], b5: [911, 70], b6: [1028, 118], b6a: [1100, 195], b7: [1178, 205], b8: [1283, 257], b8a: [1325, 325], b9: [1361, 422],
  // Gandhi Maidan ke chaaron taraf
  m1: [-80, -109], m2: [135, 1], m3: [80, 109], m4: [-135, -1], m5: [-1, 67],
  // Boring Canal Road, Buddha Marg, Fraser Road, Exhibition Road, Beerchand Patel Path
  k0: [-607, 333], k1: [-580, 203], kx: [-560, 80], k2: [-551, -50], kb: [-500, 245], u1: [-378, -80], u3: [-372, 30], ub: [-360, 205], u4: [-352, 330], u5: [-440, 330], u6: [-496, 430], f1: [-146, 40], dk: [-205, 262], e2: [-20, 205], e1: [-38, 307],
  // Bailey Road (Nehru Path)
  w00: [-1595, 262], dps: [-1519, 287], dps2: [-1534, 345], dps3: [-1512, 425], gs: [-1500, 293], nl4: [-1371, 336], ws1: [-1760, 185], ws2: [-1910, 118], sg: [-2040, 60],
  // Danapur: Ashok Rajpath ka pashchim, Digha Nala Road, Gola Road, Saguna More, Khagaul
  nl0: [-1522, -626], nl1: [-1481, -285], nl2: [-1441, -73], nl3: [-1394, 166], nl5: [-1379, 531], nl6: [-1406, 710], bf0: [-1620, -600], aw2: [-1740, -530], aw3: [-1800, -470], aw4: [-1850, -432], aw5: [-1950, -400], aw6: [-2050, -385], aw7: [-2200, -365], aw8: [-2350, -350],
  gl1: [-1548, 60], gl2: [-1650, -190], bf1: [-1590, -420], as1: [-1900, -150], cr1: [-2044, -250], cr2: [-2038, -90], kg1: [-2010, 300], kg2: [-1985, 560], kg3: [-1950, 800], kg4: [-1700, 845], kg5: [-1530, 790], w0: [-1334, 348], w1: [-1262, 373], w1r: [-1135, 421], w2a: [-1087, 440], w2: [-968, 470], w2c: [-907, 468], w3: [-817, 442], w4: [-682, 378], u2: [-408, 205], r0: [30, 352],
  // Atal Path, Boring Road, Patliputra, Rajiv Nagar
  t4a: [-1229, -447], t4: [-1192, -305], t3a: [-1139, -155], t3: [-1072, -50], t2c: [-990, -32], t2b: [-895, -28], t2a: [-845, 17], t2: [-830, 160], t1: [-820, 280], t1a: [-780, 335], t0a: [-679, 475], t0b: [-664, 536], o1a: [-800, -20], o1: [-742, 100], o2: [-869, -128], o3: [-1035, -190], o4: [-787, -155], s2a: [-1334, -365], s2: [-1289, -20], s1: [-1244, 220], s3: [-1180, -45], s4: [-1040, 170],
  // AIIMS Digha sadak
  d1: [-1444, -290], d1a: [-1405, -80], d2: [-1357, 160], d3: [-1342, 535], d3a: [-1369, 715], y3: [-1409, 895],
  // Station Road, Harding Road, Strand Road, Airport Road
  h0: [-577, 557], h0a: [-457, 528], st1: [-352, 500], st2: [-205, 459], st3: [-65, 420], h1: [-682, 602], h2: [-817, 632], h2a: [-925, 660], h2b: [-997, 705], h5: [-983, 588], h4: [-1170, 500], h3: [-1200, 585], h3a: [-1136.8, 642.8], ap1: [-1202, 636], ap2: [-1196, 670], ap3: [-1150, 670], bv1: [-1262, 583], bv2: [-1268, 676], h2c: [-1085, 690],
  // Nala Road, Bari Path, Rajendra Nagar, Khazanchi Road, Arya Kumar Road, Musallahpur
  nA: [185, 182], nr: [285, 188], r1: [190, 300], st4: [143, 385], r2: [343, 325], r3: [470, 310], c2: [405, 60], c3: [545, 58], c4: [560, -15], c5: [505, 190], c6: [623, 85], c7: [700, 150], p4: [735, 250], p3: [893, 200], r4: [272, 500], rt1: [348, 488], rt2: [342, 578], st5: [425, 475], st8: [452, 555], st7: [600, 562],
  // Kankarbagh, purana aur naya bypass, Zero Mile, Anisabad, Phulwari
  o5: [-790, 742], o6: [-640, 690], o7: [-480, 650], q0: [-337, 650], qa: [-235, 600], q1: [-100, 585], q1a: [60, 640], q2: [203, 680], q3: [413, 692], q4: [578, 667], qx: [653, 602], qy: [743, 527], p2: [858, 480], q5: [835, 650], zm: [791, 842], sz1: [812, 950], sz2: [800, 1075], sz3: [782, 1150],
  n0: [-862, 805], n1: [-761, 925], n1b: [-547, 950], n2: [-412, 965], n2a: [-330, 980], n3: [-70, 1005], n4: [165, 1012], n5: [413, 1000], n6: [530, 970], n6a: [650, 920], mb: [-305, 850], n3a: [-85, 850], n4a: [178, 858], n5a: [432, 858], n6b: [552, 850], n7a: [923, 730], n7: [1148, 640], n8: [1250, 640], j1: [-800, 1085], y1: [-990, 880], y2: [-1102, 948], y2a: [-1230, 975],
  // Patna City dakshin
  sd0: [922, 290], sd1: [1030, 330], ps1: [1284, 456], sd2: [1195, 395], sd3: [1300, 405],
  // Uttar kinara: Pahleja, Sonepur, Hajipur; JP Setu ke mod
  jn1: [-1262, -745], jn2: [-1298, -850], J0: [-1314, -930], J1: [-1276, -1430], jn3: [-1230, -1525], v0: [-1150, -1560], v1: [-800, -1578], v2: [-400, -1563], v3: [0, -1533], v4: [260, -1494], z0: [738, -1288],
};
const GPK = 'x2 x1 x0 g1 g2 g2a g2b g3 g3a g4 g5 g5a g6 g6a g7 g8 g8a g9 g9a g10 g10a g11 g11a g12 g12a g13 g13a g14 g15 g16 g16a g16b g17'.split(' ');
// [naam, chaudai, raasta, khaas]. rE rS rW rN = Digha Golambar ke chaar munh
const RD = [
  ['JP Ganga Path', 18, 'rE ' + GPK.slice(4).join(' ') + ' b9'],
  ['AIIMS Digha Link', 14, 'rW x0 x1 x2 a0'], ['Digha Ghat Road', 12, 'rS a1'],
  ['Danapur Main Road', 12, 'a0 nl0 bf0 aw2 aw3 aw4 aw5 aw6 aw7 aw8'], ['Digha Nala Road', 10, 'nl0 nl1 nl2 nl3 nl4 nl5 nl6'], ['Gola Road', 12, 'gs gl1 gl2 aw4'], ['Danapur Cantt Road', 14, 'aw6 cr1 cr2 sg'], ['Khagaul Station Road', 14, 'sg kg1 kg2 kg3 kg4 kg5 nl6'], ['AIIMS Canal Crossing', 10, 'nl6 d3a'],
  ['Ranjan Path', 10, 'ws1 gl2'], ['Biscuit Factory Road', 10, 'bf0 bf1 gl2'], ['Arya Samaj Mandir Road', 10, 'ws2 as1 aw5'],
  ['Ashok Rajpath', 12, 'a0 a9 a1 a1a a1b a2 a2a a3 a3a a4 a4a a5p a5 a5a a6 a7 m1'], ['North Gandhi Maidan Road', 12, 'm1 m2'], ['Ashok Rajpath', 16, 'm2 b0 b1 b2 b3'], ['Ashok Rajpath', 12, 'b3 b4 b4a b5 b6 b6a b7 b8 b8a b9'],
  ['East Gandhi Maidan Road', 12, 'm2 m3'], ['South Gandhi Maidan Road', 12, 'm4 m5 m3'], ['West Gandhi Maidan Road', 12, 'm1 m4'],
  ['Bailey Road', 18, 'sg ws2 ws1 w00 dps gs nl4 w0 w1 w1r w2a w2 w2c w3 w4 k0 kb u2 ub dk'], ['Delhi Public School Road', 10, 'dps dps2 dps3'], ['Dak Bungalow Road', 14, 'dk e1'], ['Bhattacharya Road', 14, 'e1 r0'], ['Fraser Road', 12, 'm4 f1 dk st2'], ['Exhibition Road', 14, 'm5 e2 e1 st3'],
  ['Buddha Marg', 12, 'a6 u1 u3 ub u4'], ['Buddha Marg', 16, 'u4 st1'], ['Beerchand Patel Path', 14, 'u2 u5 u6 h0'], ['Bank Road', 10, 'u3 f1'], ['Kidwaipuri Road', 10, 'k2 u1'], ['Boring Canal Road', 14, 'a5 k2 kx k1 k0'], ['Boring Road', 12, 'k1 o1 o1a o2'],
  ['Patliputra Road', 12, 'o2 o3'], ['Nehru Nagar Road', 10, 'o2 o4 a5'], ['P&M Mall Road', 12, 't3 o3 a2a'], ['Kurji More', 10, 'a3 g3'], ['LCT Ghat Road', 10, 'a4 g4'], ['Rajapur Pul', 10, 'a5p g5'], ['Golghar Road', 10, 'a7 g7'],
  ['Atal Path', 18, 'a1 t4a t4 t3a t3 t2c t2b t2a t2 t1 t1a w4 t0a t0b h0'], ['Ashiana Digha Road', 12, 'a9 s2a s2 s1 w1'], ['Rajiv Nagar Road', 10, 't3 s3 s2'], ['60 Feet Road', 10, 't2 s4 s1'],
  ['AIIMS Digha Road', 20, 'a0 d1 d1a d2 w0 d3 d3a y3'],
  ['Harding Road', 16, 'h1 h0 h0a'], ['Station Road', 16, 'h0a st1'], ['Station Road', 14, 'st1 st2 st3 r0'], ['Harding Road', 14, 'h1 h2 h2a h2b'], ['Taylor Road', 12, 'w2 h5 h2b'], ['Riding Road', 12, 'w1r h4 h3'], ['Airport Road', 12, 'h3 h3a h2c h2b'], ['Airport Terminal Road', 12, 'h3 ap1 ap2 ap3 h3a'], ['B.V. College Road', 10, 'h3 bv1 bv2'], ['Chitkohra Flyover', 12, 'h2b n0', 'fly'],
  ['Bari Path', 12, 'm3 nA nr c2 c3'], ['Rajendra Path', 12, 'nr r1 st4 r0'], ['Musallahpur Road', 10, 'c3 c6 c7 p4'], ['Kumhrar Road', 12, 'p4 p3'], ['Krishna Ghat Road', 10, 'g11 b2'], ['Makhania Kuan Road', 10, 'b1 c2 r2'], ['Saidpur Road', 12, 'b2 c4 c3 c5 r3'], ['Nala Road', 10, 'r1 r2 r3'], ['Rajendra Nagar Road', 16, 'r2 r4'], ['Telephone Exchange Road', 12, 'r4 rt1 st5'], ['Rajendra Nagar Station Road', 10, 'rt1 rt2'], ['Bahadurpur Road', 12, 'st5 st8 st7 qx'], ['Saidpur Road', 16, 'r3 st5'],
  ['Gandhi Setu Approach', 16, 'g13 b5 p3'], ['Agam Kuan Flyover', 14, 'p3 p2', 'fly'], ['Zero Mile Road', 16, 'p2 q5 zm'], ['Khajekalan Ghat Road', 10, 'g15 b7'], ['Sudarshan Path', 12, 'p3 sd0 sd1 sd2 sd3 b9'], ['Patna Sahib Station Road', 10, 'sd3 ps1'], ['Chowk Shikarpur Flyover', 12, 'sd2 n7', 'fly'],
  ['Khagaul Road', 12, 'n0 o5 o6 o7 q0'], ['Kankarbagh Main Road', 16, 'q0 qa q1 q1a q2 q3 q4 qx qy p2'],
  ['New Bypass Road', 18, 'n0 n1 n1b n2 n2a n3 n4 n5 n6 n6a zm n7a n7 n8'], ['Didarganj Flyover', 14, 'n8 b9', 'fly'],
  ['Mithapur Bypass Road', 16, 'q0 mb n2a'], ['Chiraiyatand Road', 16, 'q1 n3a n3'], ['Malahi Pakri Road', 16, 'q2 n4a'], ['90 Feet Road', 16, 'n4a n4'], ['Kanti Factory Road', 16, 'q3 n5a n5'], ['Bhootnath Road', 10, 'q4 n6b n6'], ['Kankarbagh Colony Road', 10, 'mb n3a n4a n5a n6b'],
  ['Patna Gaya Road', 16, 'zm sz1 sz2 sz3'], ['Beur Road', 10, 'n1 j1'], ['Phulwari AIIMS Road', 14, 'n0 y1 y2 y2a y3'],
  ['JP Setu', 12, 'rN jn1 jn2 J0 J1 jn3 v0', 'setu', { H: 13.6, rp: 235 }], ['Gandhi Setu', 18, 'g13 hj0', 'setu', { H: 12, rp: 165 }],
  ['Hajipur Road', 12, 'hj0 hj1 hj2 hj3 hj0'], ['Gandak Bridge', 12, 'z0 sn1', 'fly', { H: 5, rp: 62 }], ['Hajipur Sonepur Road', 12, 'hj1 z0'], ['Harihar Nath Road', 12, 'sn1 sn2 sn3 sn0'], ['Sonepur Mela Road', 12, 'sn0 sn1'], ['Sonepur Mela Road', 12, 'v4 sn0'], ['Pahleja Ghat Road', 12, 'v0 v1 v2 v3 v4'],
];
// Sadak ke upar chalne wale flyover: [naam, chaudai, raasta, shuru se doori, ant se doori, unchai, dhalaan, khambe]
const OV = [
  ['AIIMS Digha Elevated Road', 11, 'a0 d1 d1a d2 w0 d3 d3a y3', 45, 45, 8.4, 100, 'round'],
  ['Bailey Road Flyover', 9.5, 'w0 w1 w1r w2a w2 w2c w3', 34, 40, 7, 85, 'T'],
  ['Atal Path Flyover', 9.5, 't4 t3a t3 t2c t2b t2a', 50, 25, 7, 85, 'T'],
  ['Ashok Rajpath Double Decker', 8, 'm2 b0 b1 b2 b3', 24, 22, 12.8, 128, 'portal'],
  ['Ashok Rajpath Lower Deck', 8, 'b0 b1 b2', 12, 34, 6.4, 62, ''],
  ['R Block Flyover', 8.5, 'h1 h0 h0a st1', 20, 34, 7, 85, 'T'],
  ['Mithapur Flyover', 8, 'u4 st1 q0 mb', 60, 85, 7, 85, 'T'],
  ['Chiraiyatand Flyover', 8.5, 'e1 st3 q1 n3a', 30, 150, 7, 85, 'T'],
  ['Rajendra Nagar Flyover', 8.5, 'r2 r4 q2 n4a', 30, 55, 7, 85, 'T'],
  ['Dhanush Setu Flyover', 8.5, 'r3 st5 q3 n5a', 50, 45, 7, 85, 'T'],
];
// Jo purane tukde asli jagah par chhote plot mein aate hain: [chaudai, gehrai]
const TSZ = { '1,0': [108, 80], '1,3': [104, 92], '2,3': [90, 100], '3,3': [94, 108], '4,3': [50, 46], '0,2': [94, 104], '0,1': [88, 100] };
// Purane sheher ke tukde: [x, z, ghumav] ya ['a b', t, baju, samna(n s e w), aage peeche]
const TILE = {
  '2,1': ['a6 a7', .56, 1, 'n'], '3,1': [0, 0, 27], '3,4': ['st1 st3', .5, 1, 'n'], '5,1': [-190, -70, 0], '5,0': ['b0 b1', .897, -1, 's'], '2,2': ['ub dk', .42, -1, 'n'], '3,2': [-101, 190, 90], '1,2': [-606, 436, 0], '0,2': [-912, 535, 0],
  '4,0': ['b0 b1', .42, 1, 'n'], '5,3': [484, -23.5, -3], '4,2': [53, 200, 0], '6,1': ['r1 r2', .41, 1, 'n'], '6,0': ['b6a b7', .3, 1, 'n'], '2,4': [-172, 745, 0], '0,3': ['w1 w1r', .43, 1, 'n'],
  '0,0': ['o3 a2a', .52, -1, 'n'], '3,0': ['b3 b4', .6, -1, 's'], '0,1': ['k2 u1', .4, 1, 'n'], '1,1': ['h1 h2', .42, 1, 's'], '1,3': [-978, -110, 20.5], '1,4': ['y2a y3', .5, -1, 'n'], '2,3': ['b0 b1', .42, -1, 'n'], '3,3': [-291, 315, 3], '4,3': [-464, 283, -75], '5,4': [972, 190, 0], '6,3': [300, 925, 0], '5,2': [90, 765, 0], '6,2': ['q4 n6b', .56, 1, 'e'], '1,0': [-280, 423, -11],
};
// Bade ilaake: [local chaukor, local lungar, asli jagah, ghumav]
const REG = {
  sone: { r: [-470, -800, -250, -596], o: [-360, -600], at: [500, -1431], a: 10 },
  haji: { r: [120, -800, 480, -596], o: [420, -620], at: [1103, -1139], a: 20 },
  diara: { r: [-60, -520, 240, -360], o: [90, -436], at: [1250, -540], a: 24 },
  jail: { r: [-294, 350, -186, 480], o: [-240, 415], at: [-874, 1012], a: 90 },
};
// Khaas parisar: [id, kism, x, z, chaudai, gehrai, ghumav] ya [id, kism, 'a b', t, baju, chaudai, gehrai]
const LM = [
  ['bapu', 'bapu', 'm1 m2', .27, -1, 112, 74], ['pwc', 'col', 'kb u2', .46, -1, 104, 92], ['hc', 'hc', 'k0 kb', .435, 1, 98, 62], ['sachiv', 'sachiv', 'h2 h2a', .04, 1, 52, 52],
  ['pu', 'col', 'b1 b2', .6, -1, 76, 84], ['sci', 'col', 'b2 b3', .72, -1, 64, 78], ['stad', 'stad', 'r3 st5', .5, -1, 104, 106], ['anc', 'col', 'o1 k1', .45, 1, 92, 74], ['amity', 'amity', 'w00 dps', .52, 1, 64, 62], ['rpond', 'pond', -1641, 318, 30, 24, 18], ['bsc', 'col', 'bf0 aw2', .5, 1, 84, 56], ['cantt', 'cantt', 'cr1 cr2', .5, 1, 134, 150], ['dnr', 'rail', 'kg3 kg4', .5, 1, 124, 40], ['pptc', 'rail', -1345.6, -71, 74, 40, 79.3],
  ['kurji', 'hosp', 'a3a a4', .5, 1, 84, 58], ['xav', 'col', 'a1a a1b', .5, -1, 72, 36],
  ['igims', 'hosp', 'w1 w1r', .66, -1, 104, 88], ['zoo', 'zoo', -1080, 565, 230, 270, 0], ['golf', 'golf', -1120, 500, 80, 130, 0], ['raj', 'raj', -1004, 520, 40, 90, 0], ['air', 'air', -1196, 736, 190, 96, 0], ['kum', 'kum', 'qx qy', .42, 1, 128, 58], ['takht', 'takht', 'b7 b8', .62, 1, 84, 84],
  ['tps', 'col', 'q1 n3a', .38, -1, 96, 84], ['com', 'col', 'q2 q3', .56, 1, 108, 88], ['rjn', 'rail', 342, 610, 116, 40, 0], ['psb', 'rail', 1264, 498, 76, 40, 23.4], ['bit', 'col', 'bv1 bv2', .5, -1, 62, 42], ['isbt', 'isbt', 'sz1 sz2', .5, 1, 100, 80],
  ['ppu', 'col', 'q2 q3', .16, 1, 46, 48], ['nift', 'col', 'q0 mb', .72, 1, 54, 44], ['cnlu', 'col', 'mb n2a', .27, 1, 56, 48], ['p1', 'mall', -228, 284, 24, 30, 12], ['pmus', 'pmus', 'u3 ub', .5, 1, 72, 54],
];
// Patri: junction ke beech se (local track z ke saath)
const RAIL = [[-2900, 690], [-2050, 844.6], [-1950, 862.6], [-1700, 907.6], [-1590, 902], [-1410, 850], [-1207, 818], [-1065, 782], [-952, 755], [-847, 700], [-697, 640], [-517, 612], [-340, 574], [-51, 493], [20, 505], [90, 560], [158, 618], [248, 641], [413, 645], [533, 641], [585, 618], [645, 562], [715, 482], [780, 422], [868, 392], [960, 400], [1060, 430], [1180, 488], [1300, 540], [1700, 640]];
// JP Setu ki patri: Pahleja se setu ke andar, Digha par viaduct, AIIMS sadak ke bagal se Danapur line tak [x, z, y]
const RAILJ = [[-1190, -2500, .4], [-1235, -1880, .4], [-1262, -1600, 5.4], [-1276, -1430, 5.6], [-1314, -930, 5.6], [-1331, -710, 5.6], [-1345, -620, 5.6], [-1378, -500, 5.6], [-1412, -370, 3.6], [-1420, -290, 1.4], [-1396, -160, .4], [-1360, 30, .4], [-1336, 150, 2.6], [-1316, 270, 5.8], [-1312, 420, 6.2], [-1319, 545, 5.8], [-1330, 660, 3], [-1324, 745, .8], [-1290, 806, .4], [-1207, 818, .3]];
// Kaun sa ilaaka kahan (sabse paas wala naam dikhta hai)
const AREA = [[-1252, -657, 'Digha'], [-1160, -560, 'Digha'], [-900, -300, 'Kurji'], [-560, -240, 'Rajapur'], [-960, -110, 'Patliputra Colony'], [-1200, -60, 'Rajiv Nagar'], [-760, -30, 'S.K. Puri'], [-660, 150, 'Boring Road'], [-450, 10, 'Kidwaipuri'], [-490, 230, 'Bailey Road'], [-1000, 390, 'Rajbansi Nagar'], [-1200, 390, 'Raja Bazar'], [-1140, 425, 'Sheikhpura'], [-1030, 560, 'Patna Zoo'], [-1125, 540, 'Patna Golf Club'], [-1196, 736, 'Patna Airport'], [-912, 545, 'Eco Park'], [-735, 540, 'Vidhan Sabha'], [-835, 590, 'Secretariat'], [-526, 321, 'High Court'], [-606, 436, 'Bihar Museum'], [-305, -137, 'Golghar'], [-260, 30, 'Bank Road'], [0, 0, 'Gandhi Maidan'], [-249, 118, 'Kotwali'], [-205, 262, 'Dak Bungalow'], [-275, 335, 'Maurya Lok'], [-170, 180, 'Fraser Road'], [-20, 215, 'Exhibition Road'], [76, 203, 'Bakarganj'], [-200, 520, 'Patna Junction'], [89, 365, 'Lodipur'], [278, 182, 'Kadamkuan'], [312, 7, 'Sabzibagh'], [150, -30, 'Kargil Chowk'], [290, -110, 'PMCH'], [480, -140, 'Patna University'], [735, -100, 'NIT More'], [494, 7, 'Machhua Toli'], [400, 400, 'Rajendra Nagar'], [690, 120, 'Musallahpur'], [342, 600, 'Rajendra Nagar Terminal'], [860, 300, 'Agamkuan'], [790, 320, 'Kumhrar'], [925, 40, 'Gai Ghat'], [1030, 200, 'Gulzarbagh'], [560, 400, 'Bahadurpur'], [1150, 150, 'Khajekalan'], [1227, 288, 'Patna Sahib'], [1370, 450, 'Didarganj'], [1264, 500, 'Patna Sahib Station'], [810, 1010, 'Bairiya'], [-330, 760, 'Mithapur'], [-480, 700, 'Jakkanpur'], [-90, 650, 'Chiraiyatand'], [40, 740, 'Kankarbagh'], [560, 760, 'Bhootnath'], [791, 842, 'Zero Mile'], [1000, 760, 'Ranipur'], [-862, 805, 'Anisabad'], [-876, 1010, 'Beur'], [-1200, 985, 'Phulwari Sharif'], [-1150, -1580, 'Pahleja Ghat'], [-400, -1590, 'Nayagaon'], [120, -1550, 'Sabalpur'], [500, -1480, 'Sonepur Mela'], [670, -1450, 'Gandak'], [800, -1320, 'Konhara Ghat'], [1040, -1230, 'Hajipur'], [-1450, 250, 'Rupaspur'], [-1545, 330, 'Rupaspur'], [-1480, -300, 'Nasriganj'], [-1600, -60, 'Gola Road'], [-1690, -560, 'B.S. College'], [-1850, -432, 'Danapur Nizamat'], [-2050, -385, 'Danapur'], [-2130, -180, 'Danapur Cantt'], [-2040, 60, 'Saguna More'], [-1990, 380, 'RPS More'], [-1970, 640, 'Khagaul'], [-1830, 850, 'Danapur Junction'], [-1360, -75, 'Patliputra Junction'], [-1420, 160, 'Digha Nala Road'], [165, 1000, 'New Bypass'], [-1330, -900, 'JP Setu'], [1010, -560, 'Gandhi Setu']];
// Uttar kinara aur Gandak
const N_W = [[-2800, -1560], [-1700, -1548], [-1150, -1534], [-800, -1552], [-400, -1537], [0, -1507], [260, -1468], [400, -1448], [560, -1420], [612, -1408], [627, -1396]], GAN_W = [[623, -1490], [640, -1590], [622, -1710], [632, -2600]], GAN_E = [[707, -2600], [696, -1710], [712, -1590], [694, -1480], [696, -1262]], N_E = [[718, -1262], [1110, -1118], [1400, -1015], [1900, -900], [2800, -760]];
// Beech Ganga ke diara (ret ke tapu): [x, z, rx, rz, ghumav, hariyali]. Pehla Raghopur
const ISL = [[1250, -540, 95, 46, 24, 1], [-420, -900, 240, 62, 3, .5], [330, -820, 215, 66, 8, .7], [-900, -1010, 150, 40, 14, 0]];
const GHAT = [['Digha Ghat', -1120], ['LCT Ghat', -640], ['Collectorate Ghat', 40], ['Kali Ghat', 330], ['Gandhi Ghat', 560], ['Gai Ghat', 893], ['Khajekalan Ghat', 1130], ['Kangan Ghat', 1262]];
// Danapur nahar (Digha nala): AIIMS sadak ke bagal mein, Ganga se Danapur ki patri tak
const NAHAR = [[-1509, -724], [-1508, -632], [-1502, -616], [-1464, -287], [-1425, -76], [-1377, 163], [-1355, 349], [-1362, 533], [-1389, 712], [-1400, 838]];
