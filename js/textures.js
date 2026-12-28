'use strict';
// Saare textures yahin canvas par bante hain: sadak, deewar, dukaan, sign board, patte, paani.
const mkCanvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const mkTex = (c, srgb = true, rep = true) => { const t = new THREE.CanvasTexture(c); if (srgb) t.encoding = THREE.sRGBEncoding; if (rep) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };

function grain(x, w, h, amt) { const d = x.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) { const n = (Math.random() - .5) * amt; a[i] += n; a[i + 1] += n; a[i + 2] += n; } x.putImageData(d, 0, 0); }
function blots(x, w, h, n, r0, r1, rgb, al) {
  for (let i = 0; i < n; i++) {
    const r = R(r0, r1), X = R(0, w), Y = R(0, h), a = R(.2, 1) * al;
    for (const ox of [-w, 0, w]) for (const oy of [-h, 0, h]) {
      const px = X + ox, py = Y + oy; if (px < -r || py < -r || px > w + r || py > h + r) continue;
      const g = x.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(1, `rgba(${rgb},0)`); x.fillStyle = g; x.fillRect(px - r, py - r, r * 2, r * 2);
    }
  }
}

const SIGNS = [
  ['RAJU LITTI CENTRE', '#c4161c', '#fff'], ['MAGADH SWEETS', '#f7b500', '#7a1020'], ['PATLIPUTRA MEDICAL', '#0c7a3d', '#fff'], ['GANGA MOBILE', '#0b4ea2', '#fff'],
  ['BPSC ADDA COACHING', '#fff', '#c4161c'], ['BIHAR TAILORS', '#4b1d6b', '#ffd34d'], ['SHARMA BOOK DEPOT', '#f3f0e6', '#163d7a'], ['TEA POINT', '#6b2d12', '#ffe9c4'],
  ['HANDI HOUSE', '#8b0f1a', '#ffd34d'], ['JANAKI SAREE HOUSE', '#d61f69', '#fff'], ['NEW PATNA ELECTRONICS', '#111', '#4de1ff'], ['SATTU JUICE CORNER', '#e98b00', '#fff'],
  ['IIT-JEE | NEET CLASSES', '#ffd400', '#111'], ['ASHOK HOTEL', '#7a1020', '#fff'], ['GROCERY STORE', '#19713a', '#ffe14d'], ['CYBER CAFE & XEROX', '#fff', '#0b4ea2'],
  ['ROYAL SALOON', '#101a2c', '#e8c46a'], ['LASSI CORNER', '#0f7f8c', '#fff'], ['PINTU AUTO PARTS', '#24272d', '#ff7a1a'], ['MITHILA JEWELLERS', '#5a0d25', '#f1cf7a'],
  ['SPOKEN ENGLISH 60 DAYS', '#fff', '#0c7a3d'], ['BIRYANI POINT', '#0a5c36', '#ffd34d'], ['KHAJA SWEETS', '#f7b500', '#a11212'], ['SK FOOTWEAR', '#d9d9d9', '#a11212'],
  ['GATI TRAVELS', '#0c4f8a', '#ffe14d'], ['GOLGHAR GENERAL STORE', '#c4161c', '#ffe14d'], ['KANKARBAGH OPTICALS', '#fff', '#111'], ['SINGH DHABA', '#ff6a00', '#fff'],
  ['BANK ATM 24x7', '#123a8c', '#fff'], ['VEGETABLE MARKET', '#2f7d1f', '#fff'], ['MAURYA FURNITURE', '#5b3517', '#ffe9c4'], ['SSC | RAILWAY | BANK', '#c4161c', '#fff'],
  ['HOTEL CHANDRAGUPTA', '#0f1c2e', '#ffd9a0'], ['PAAN SHOP', '#0c7a3d', '#ffe14d'], ['DIGITAL PHOTO STUDIO', '#e01b84', '#fff'], ['PINTU SPEED GARAGE', '#ff7a1a', '#111'],
  ['PATNA JUNCTION', '#0b3f8a', '#fff'], ['PATNA JUNCTION', '#0b3f8a', '#fff'], ['KOTWALI POLICE STATION', '#0a2a66', '#fff'], ['KOTWALI POLICE STATION', '#a11212', '#fff'],
  ['PMCH HOSPITAL', '#c4161c', '#fff'], ['EMERGENCY', '#fff', '#c4161c'], ['BIHAR MUSEUM', '#4a2314', '#f3e2cf'], ['PATLIPUTRA MALL', '#e01b84', '#fff'],
  ['PATLIPUTRA BANK', '#123a8c', '#ffd34d'], ['DIARA FM STUDIO', '#17060d', '#ff4f9a'], ['CLUB JHUMRI', '#2a0a3a', '#4de1ff'], ['SHANKAR BOAT HOUSE', '#1f5f7a', '#fff'],
];
// Volume 1 se 8 tak ki jagahon ke board: [id, naam, rang, akshar, neeche ki line]
const SG = {}, SIGN2 = [
  ['vidhan', 'BIHAR VIDHAN SABHA', '#7a1020', '#ffe9c4', 'HIGH SECURITY ZONE'], ['cdac', 'C-DAC PATNA', '#0b3f8a', '#fff', 'STPI DATA CENTRE'], ['vidyut', 'VIDYUT BHAWAN', '#f7b500', '#3b0a1e', 'POWER GRID CONTROL'], ['nit', 'NIT PATNA', '#0a2a66', '#ffd34d', 'Ashok Rajpath'],
  ['aiims', 'AIIMS PATNA', '#0c6b6b', '#fff', 'Phulwari Sharif'], ['nmch', 'NMCH HOSPITAL', '#c4161c', '#fff', 'Agamkuan'], ['court', 'PATNA CIVIL COURT', '#5b3517', '#ffe9c4', 'CIVIL COURT'], ['maurya', 'MAURYA LOK', '#a11212', '#ffe14d', '800+ SHOPS'],
  ['pm', 'P&M MALL', '#111', '#ffd34d', 'Patliputra'], ['jail', 'BEUR CENTRAL JAIL', '#3b2a1e', '#ffe9c4', 'BEUR CENTRAL JAIL'], ['mela', 'SONEPUR FAIR', '#c4161c', '#ffe14d', 'HARIHAR KSHETRA'], ['hari', 'BABA HARIHARNATH TEMPLE', '#e98b00', '#7a1020'],
  ['kuan', 'WELL OF DEATH', '#17060d', '#ff4f3a', 'TICKET Rs 20'], ['metro', 'PATNA METRO', '#0b4ea2', '#fff', 'BLUE LINE'], ['wmetro', 'WATER METRO', '#0f7f8c', '#fff', 'Digha - Gandhi Ghat'], ['tapri', 'CHACHA TEA STALL', '#6b2d12', '#ffe9c4', 'SAVE YOUR GAME HERE'],
  ['sabzi', 'SABZIBAGH', '#19713a', '#fff', 'OLD PATNA MARKET'], ['gm', 'G.M. ROAD MEDICINE MARKET', '#0c7a3d', '#fff'], ['tikia', 'CHAUHATTA - TIKIA TOLI', '#5a0d25', '#f1cf7a'], ['khaz', 'KHAZANCHI ROAD', '#24272d', '#ff7a1a', 'BOOK MARKET'],
  ['bakar', 'BAKARGANJ JEWELLERS LANE', '#5a0d25', '#f1cf7a', 'GOLD AND SILVER'], ['thakur', 'THAKURBARI ROAD', '#7a1020', '#fff'], ['langar', 'LANGARTOLI - MACHHUA TOLI', '#0b4ea2', '#fff', 'LANGARTOLI'], ['kadam', 'LOHANIPUR - KADAMKUAN', '#4b1d6b', '#ffd34d'],
  ['nala', 'NALA ROAD - BARI PATH', '#24272d', '#ffd34d', 'NUMBER PLATES MADE HERE'], ['mitha', 'MITHAPUR - JAKKANPUR', '#c4161c', '#fff'], ['anisa', 'ANISABAD - GARDANIBAGH', '#0a5c36', '#ffd34d'], ['raja', 'RAJA BAZAR - SHEIKHPURA', '#101a2c', '#e8c46a'],
  ['khaj', 'KHAJEKALAN - HAJIGANJ', '#6b2d12', '#ffe9c4', 'PATNA CITY'], ['maruf', 'MARUFGANJ - MALSALAMI', '#8b0f1a', '#ffd34d', 'PATNA CITY'], ['pintu', 'PINTU SPEED GARAGE', '#ff7a1a', '#111', 'Paint, engine, number plate'], ['kela', 'CHINIA BANANA MARKET', '#2f7d1f', '#ffe14d', 'HAJIPUR'],
  ['sadar', 'SADAR HOSPITAL', '#c4161c', '#fff', 'HAJIPUR'], ['sone', 'SONEPUR HOSPITAL', '#c4161c', '#fff'], ['ika', 'CLUB IKA', '#2a0a3a', '#ff4f9a', 'BORING ROAD'], ['fm', 'DIARA FM 104.8', '#17060d', '#4de1ff', 'ON AIR'],
  ['mess', 'PRISON MESS', '#5b3517', '#ffe9c4'], ['shop2', 'WORKSHOP', '#24272d', '#ffd34d'], ['ward', 'BARRACK A', '#24272d', '#fff'], ['clinic', 'MISHRA CLINIC', '#0c7a3d', '#fff', 'DR. SANJAY MISHRA'],
  ['mlaadda', 'SURYAKANT SINGH, MLA', '#ff6a00', '#fff', 'PUBLIC MEETING OFFICE'], ['platform', 'KHEMNICHAK', '#0b4ea2', '#fff', 'BLUE LINE PLATFORM 1'],
];
// College, bank, mall, thana, ghat ke board (alag tasveer): [id, naam, rang, akshar, neeche ki line]
const SIGN3 = [
  ['pu', 'PATNA UNIVERSITY', '#d9dbe2', '#14306a', 'ESTABLISHED 1917'], ['pcol', 'PATNA COLLEGE', '#5b1a12', '#ffe9c4', 'ESTABLISHED 1863'], ['sci', 'PATNA SCIENCE COLLEGE', '#5b1a12', '#ffd34d', 'ESTABLISHED 1927'], ['pwc', "PATNA WOMEN'S COLLEGE", '#12306e', '#fff', 'BAILEY ROAD'],
  ['anc', 'A.N. COLLEGE', '#0a5c36', '#ffd34d', 'ANUGRAH NARAYAN COLLEGE'], ['xav', "ST. XAVIER'S COLLEGE", '#8b0f1a', '#fff', 'DIGHA'], ['tps', 'T.P.S. COLLEGE', '#123a8c', '#fff', 'CHIRAIYATAND'], ['com', 'COLLEGE OF COMMERCE', '#4b1d6b', '#ffd34d', 'ARTS AND SCIENCE, KANKARBAGH'],
  ['bn', 'B.N. COLLEGE', '#7a1020', '#ffd34d', 'BIHAR NATIONAL COLLEGE, 1889'], ['mm', 'MAGADH MAHILA COLLEGE', '#a01860', '#fff', 'GANDHI MAIDAN'], ['law', 'PATNA LAW COLLEGE', '#24272d', '#e8c46a', 'ASHOK RAJPATH'], ['bd', 'B.D. COLLEGE', '#0b4ea2', '#fff', 'MITHAPUR'],
  ['bit', 'BIT PATNA', '#0a2a66', '#ffd34d', 'BIRLA INSTITUTE'], ['cnlu', 'CNLU PATNA', '#3b2a1e', '#ffe9c4', 'CHANAKYA LAW UNIVERSITY'], ['nift', 'NIFT PATNA', '#111', '#fff', 'FASHION INSTITUTE'], ['aku', 'ARYABHATTA UNIVERSITY', '#0c6b6b', '#fff', 'MITHAPUR'],
  ['ppu', 'PATLIPUTRA UNIVERSITY', '#e98b00', '#3b0a1e', 'KANKARBAGH'], ['jdw', "J.D. WOMEN'S COLLEGE", '#7a1a5a', '#fff', 'BAILEY ROAD'], ['rnc', 'R.N. COLLEGE', '#0a5c36', '#fff', 'RAJ NARAIN COLLEGE, HAJIPUR'], ['mtc', 'MOUNT CARMEL SCHOOL', '#1a4f8a', '#fff', 'BAILEY ROAD'],
  ['igims', 'IGIMS HOSPITAL', '#0c7a3d', '#fff', 'INSTITUTE OF MEDICAL SCIENCES'], ['kurji', 'HOLY FAMILY HOSPITAL', '#c4161c', '#fff', 'KURJI'],
  ['sbi', 'STATE BANK OF INDIA', '#1a4fa0', '#fff', 'WEST GANDHI MAIDAN'], ['rbi', 'RESERVE BANK OF INDIA', '#3b2a1e', '#ffe9c4', 'SOUTH GANDHI MAIDAN'], ['pnb', 'PUNJAB NATIONAL BANK', '#a01c3a', '#ffd34d', 'PATNA BRANCH'], ['canara', 'CANARA BANK', '#0a6bb0', '#ffd34d', 'PATNA BRANCH'],
  ['hdfc', 'HDFC BANK', '#0a2f6e', '#fff', 'EXHIBITION ROAD'], ['icici', 'ICICI BANK', '#a8461a', '#fff', 'BORING CANAL ROAD'], ['axis', 'AXIS BANK', '#8a1548', '#fff', 'BORING ROAD'], ['union', 'UNION BANK OF INDIA', '#c4161c', '#fff', 'PATNA BRANCH'],
  ['bob', 'BANK OF BARODA', '#e0591a', '#fff', 'PATNA BRANCH'], ['boi', 'BANK OF INDIA', '#12487a', '#ffb43a', 'PATNA BRANCH'], ['cbi', 'CENTRAL BANK OF INDIA', '#1a3a7a', '#ff9a7a', 'PATNA BRANCH'], ['uco', 'UCO BANK', '#1a5fa8', '#ffe14d', 'PATNA BRANCH'],
  ['indian', 'INDIAN BANK', '#12306e', '#ff9a3a', 'PATNA BRANCH'], ['kotak', 'KOTAK MAHINDRA BANK', '#b3121d', '#fff', 'PATLIPUTRA'], ['bandhan', 'BANDHAN BANK', '#0f3f7a', '#fff', 'KURJI'], ['idbi', 'IDBI BANK', '#0a6b5a', '#ffb43a', 'PATNA BRANCH'],
  ['gramin', 'BIHAR GRAMIN BANK', '#0a5c36', '#ffd34d', 'HAJIPUR'], ['atm', 'ATM  24 HOURS', '#0b4ea2', '#fff'], ['bapu', 'BAPU SABHAGAR', '#5b3517', '#ffe9c4', 'SAMRAT ASHOK CONVENTION CENTRE'], ['hc', 'PATNA HIGH COURT', '#3b2a1e', '#ffe9c4', 'BAILEY ROAD'],
  ['sachiv', 'OLD SECRETARIAT', '#7a1020', '#ffe9c4', 'GOVERNMENT OF BIHAR'], ['stad', 'MOIN-UL-HAQ STADIUM', '#0a5c36', '#fff', 'RAJENDRA NAGAR'], ['zoo', 'PATNA ZOO', '#1f6b2a', '#ffe14d', 'SANJAY GANDHI BIOLOGICAL PARK'], ['air', 'PATNA AIRPORT', '#0b4ea2', '#fff', 'JAY PRAKASH NARAYAN AIRPORT'],
  ['kum', 'KUMHRAR PARK', '#6b2d12', '#ffe9c4', 'REMAINS OF MAURYAN PATALIPUTRA'], ['takht', 'TAKHT SRI HARMANDIR SAHIB', '#0a2a66', '#ffd34d', 'PATNA SAHIB'], ['rjn', 'RAJENDRA NAGAR TERMINAL', '#f7c600', '#111', 'EAST CENTRAL RAILWAY'], ['psb', 'PATNA SAHIB', '#f7c600', '#111', 'EAST CENTRAL RAILWAY'],
  ['isbt', 'PATLIPUTRA BUS TERMINAL', '#0d6b4f', '#fff', 'BAIRIYA, PATNA GAYA ROAD'], ['mahavir', 'MAHAVIR MANDIR', '#7a0f12', '#ff5a3a', 'PATNA JUNCTION'], ['smriti', 'BUDDHA SMRITI PARK', '#a86a12', '#fff', 'FRASER ROAD'], ['p1', 'PATNA ONE MALL', '#e01b84', '#fff', 'DAK BUNGALOW'],
  ['cc', 'CITY CENTRE MALL', '#17060d', '#4de1ff', 'BUDDHA MARG'], ['pcm', 'PATNA CENTRAL MALL', '#c4161c', '#ffe14d', 'FRASER ROAD'], ['mona', 'MONA CINEMA', '#7a1020', '#ffd34d', 'GANDHI MAIDAN'], ['regent', 'REGENT CINEMA', '#101a2c', '#e8c46a', 'GANDHI MAIDAN'],
  ['thgm', 'GANDHI MAIDAN POLICE STATION', '#0a2a7a', '#fff', 'BIHAR POLICE'], ['thpb', 'PIRBAHORE POLICE STATION', '#0a2a7a', '#fff', 'BIHAR POLICE'], ['thkb', 'KANKARBAGH POLICE STATION', '#0a2a7a', '#fff', 'BIHAR POLICE'], ['thdg', 'DIGHA POLICE STATION', '#0a2a7a', '#fff', 'BIHAR POLICE'],
  ['thpt', 'PATLIPUTRA POLICE STATION', '#0a2a7a', '#fff', 'BIHAR POLICE'], ['thak', 'AGAMKUAN POLICE STATION', '#0a2a7a', '#fff', 'BIHAR POLICE'],
  ...[['thrn', 'RAJIV NAGAR'], ['thkk', 'KADAMKUAN'], ['thgb', 'GARDANIBAGH'], ['thjk', 'JAKKANPUR'], ['thsn', 'SHASTRI NAGAR']].map(([i, n]) => [i, n + ' POLICE STATION', '#0a2a7a', '#fff', 'BIHAR POLICE']),
  ['maurya', 'HOTEL MAURYA PATNA', '#3b1a10', '#ffd9a0', 'SOUTH GANDHI MAIDAN'], ['taj', 'TAJ CITY CENTRE', '#141414', '#e8c46a', 'PATNA'], ['lemon', 'LEMON TREE PREMIER', '#1f5a2a', '#ffe14d', 'EXHIBITION ROAD'], ['chanak', 'HOTEL CHANAKYA', '#5b1a12', '#ffe9c4', 'BEERCHAND PATEL MARG'], ['panache', 'THE PANACHE', '#2a1230', '#ffd9f0', 'PATNA'], ['ginger', 'GINGER PATNA', '#d9531a', '#fff', 'HOTEL'], ['gargee', 'GARGEE GRAND', '#0f2a4a', '#ffd9a0', 'EXHIBITION ROAD'], ['golden', 'HOTEL GOLDEN CRYSTAL', '#4a3208', '#ffe9a0', 'KANKARBAGH'], ['sidh', 'HOTEL SIDH VEDANTHA', '#123a5a', '#fff', 'BYPASS ROAD'], ['inn', 'CHANAKYA INN', '#7a1020', '#fff', 'PATNA JUNCTION'],
  ['centro', 'RELIANCE CENTRO MALL', '#a11212', '#fff', 'FRASER ROAD'], ['vasu', 'VASUNDHARA METRO MALL', '#123a8c', '#ffe14d', 'BAILEY ROAD'], ['gravity', 'GRAVITY MALL', '#17060d', '#7ae0ff', 'OLD BYPASS ROAD'],
  ['paras', 'PARAS HOSPITAL', '#0b5f8a', '#fff', 'BAILEY ROAD'], ['medanta', 'JAY PRABHA MEDANTA', '#a11226', '#fff', 'KANKARBAGH'], ['ford', 'FORD HOSPITAL', '#0a4a8a', '#fff', 'BYPASS ROAD'], ['ruban', 'RUBAN HOSPITAL', '#0a6b4a', '#fff', 'PATLIPUTRA'], ['cancer', 'MAHAVIR CANCER SANSTHAN', '#c4461c', '#fff', 'PHULWARI SHARIF'],
  ['pia', 'PATLIPUTRA INDUSTRIAL AREA', '#24506a', '#fff', 'BIADA'], ['flour', 'FLOUR MILL', '#e8c46a', '#5b1a12', 'FLOUR AND SEMOLINA'], ['pipe', 'PVC PIPE FACTORY', '#1f5fa8', '#fff', 'PATLIPUTRA INDUSTRIAL AREA'], ['makhana', 'MAKHANA FACTORY', '#0a6b3a', '#fff', 'MITHILA MAKHANA'], ['shoe', 'SHOE FACTORY', '#2a2a30', '#ffd34d', 'PATLIPUTRA INDUSTRIAL AREA'], ['steel', 'STEEL WORKS', '#5b3517', '#ffe9c4', 'DIDARGANJ'], ['dairy', 'PATNA DAIRY', '#0b4ea2', '#fff', 'PHULWARI SHARIF'], ['biscuit', 'BISCUIT FACTORY', '#c4161c', '#ffe14d', 'BYPASS ROAD'], ['pptc', 'PATLIPUTRA JUNCTION', '#f7c600', '#111', 'EAST CENTRAL RAILWAY'], ['phul', 'PHULWARI SHARIF', '#f7c600', '#111', 'EAST CENTRAL RAILWAY'], ['gulz', 'GULZARBAGH', '#f7c600', '#111', 'EAST CENTRAL RAILWAY'],
  ['amity', 'AMITY UNIVERSITY', '#1c3f94', '#fff', 'BAILEY ROAD, RUPASPUR'], ['bsc', 'B.S. COLLEGE', '#7a1020', '#ffe9c4', 'DANAPUR'], ['cantt', 'DANAPUR CANTT', '#2f4a24', '#ffe14d', 'ESTABLISHED 1765'], ['dnr', 'DANAPUR JUNCTION', '#f7c600', '#111', 'EAST CENTRAL RAILWAY'], ['thdn', 'DANAPUR POLICE STATION', '#0a2a7a', '#fff', 'BIHAR POLICE'], ['thrp', 'RUPASPUR POLICE STATION', '#0a2a7a', '#fff', 'BIHAR POLICE'], ['sdh', 'DANAPUR HOSPITAL', '#0c7a3d', '#fff', 'SUB DIVISIONAL HOSPITAL'], ['vmm', 'VISHAL MEGA MART', '#c4161c', '#ffe14d', 'DANAPUR'], ['rglory', 'HOTEL R GLORY', '#3b1a10', '#ffd9a0', 'SAGUNA MORE'], ['museum', 'BIHAR MUSEUM', '#5b2f1a', '#ffe9c4', 'BAILEY ROAD'], ['bcst', 'BIHAR COUNCIL OF SCIENCE', '#16181c', '#fff', 'AND TECHNOLOGY'], ['sabhyata', 'SABHYATA DWAR', '#7a2a1a', '#ffe9c4', 'GANDHI MAIDAN'], ['mhospital', 'MILITARY HOSPITAL', '#2f4a24', '#fff', 'DANAPUR CANTT'], ['eco', 'ECO PARK', '#1f6b2a', '#ffe14d', 'STRAND ROAD'],
  ['nexa', 'NEXA RUPASPUR', '#0d0f14', '#fff', 'CAR SHOWROOM'], ['bbq', 'BARBEQUE COMPANY', '#1a1210', '#ff9a3a', 'BAILEY ROAD, RUPASPUR'],
  ...['Digha Ghat', 'LCT Ghat', 'Collectorate Ghat', 'Kali Ghat', 'Gandhi Ghat', 'Gai Ghat', 'Khajekalan Ghat', 'Kangan Ghat'].map((n, i) => [n, n.toUpperCase(), '#0f5f7c', '#fff', 'GANGA RIVER FRONT']),
], S3R = 32, signUV3 = k => { const c = k % 4, r = k / 4 | 0; return [c / 4 + .002, 1 - (r + 1) / S3R + .001, (c + 1) / 4 - .002, 1 - r / S3R - .001]; };
SIGN3.forEach((s, i) => { SG[s[0]] = 128 + i; });
const ACR = /^(SBI|HDFC|ICICI|UCO|IDBI|CNLU|NIFT|BIT|IGIMS|PVC|LCT|ATM|PNB|[A-Z]\.([A-Z]\.)*)$/, signName = id => { if (id === 'pbank') return 'Patliputra Bank'; if (id === 'mahavir') return 'Mahavir Mandir'; const s = SIGN3.find(q => q[0] === id); return s ? s[1].split(' ').map(w => ACR.test(w) ? w : w === 'OF' ? 'of' : w[0] + w.slice(1).toLowerCase()).join(' ') : id; };
const S_PLATE = 48, S_POLICE = 52, S_HORN = 53, S_BUS = 54, S_TRUCK = 55, S_WHITE = 63;
const signUV = k => { const c = k % 4, r = k / 4 | 0; return [c / 4 + .002, 1 - (r + 1) / 32 + .0006, (c + 1) / 4 - .002, 1 - r / 32 - .0006]; };
const WHITE_UV = [3.5 / 4, 1 - 15.5 / 32];

const Tex = {
  make() {
    // Asphalt
    { const [c, x] = mkCanvas(512, 512); x.fillStyle = '#6a6866'; x.fillRect(0, 0, 512, 512); blots(x, 512, 512, 40, 20, 90, '40,38,36', .22); blots(x, 512, 512, 24, 20, 80, '150,138,120', .16);
      grain(x, 512, 512, 46); x.strokeStyle = 'rgba(30,28,26,.5)'; x.lineWidth = 1.2; for (let i = 0; i < 7; i++) { x.beginPath(); let a = R(60, 450), b = R(60, 450); x.moveTo(a, b); for (let j = 0; j < 7; j++) { a += R(-34, 34); b += R(-34, 34); x.lineTo(a, b); } x.stroke(); }
       this.asphalt = mkTex(c); }
    // Paver footpath
    { const [c, x] = mkCanvas(512, 512); x.fillStyle = '#9c948a'; x.fillRect(0, 0, 512, 512); for (let j = 0; j < 16; j++) for (let i = 0; i < 8; i++) { const v = R(-14, 14), red = (i + j) % 5 === 0; x.fillStyle = red ? `rgb(${158 + v},${112 + v},${96 + v})` : `rgb(${160 + v},${152 + v},${142 + v})`; x.fillRect(i * 64 + (j % 2) * 32 + 1.5, j * 32 + 1.5, 61, 29); if (j % 2 && i === 7) x.fillRect(-32 + 1.5, j * 32 + 1.5, 61, 29); }
      blots(x, 512, 512, 26, 20, 90, '70,56,42', .25); grain(x, 512, 512, 26); this.paver = mkTex(c); }
    // Ghaas / mitti
    { const [c, x] = mkCanvas(512, 512); x.fillStyle = '#6f7d42'; x.fillRect(0, 0, 512, 512); blots(x, 512, 512, 34, 30, 110, '150,126,84', .45); blots(x, 512, 512, 30, 20, 80, '58,82,34', .4); for (let i = 0; i < 9000; i++) { x.strokeStyle = `rgba(${R(70, 140)},${R(105, 155)},${R(40, 70)},.55)`; const a = R(0, 512), b = R(0, 512); x.beginPath(); x.moveTo(a, b); x.lineTo(a + R(-2, 2), b - R(2, 6)); x.stroke(); } grain(x, 512, 512, 20); this.grass = mkTex(c); }
    // Plaster (Golghar, plain deewar)
    { const [c, x] = mkCanvas(512, 512); x.fillStyle = '#f1ede4'; x.fillRect(0, 0, 512, 512); blots(x, 512, 512, 30, 20, 110, '120,104,84', .16); for (let i = 0; i < 60; i++) { const a = R(0, 512), b = R(0, 300), l = R(60, 210), g = x.createLinearGradient(0, b, 0, b + l); g.addColorStop(0, 'rgba(80,72,60,.16)'); g.addColorStop(1, 'rgba(80,72,60,0)'); x.fillStyle = g; x.fillRect(a, b, R(2, 12), l); } grain(x, 512, 512, 16); this.plaster = mkTex(c); }
    this.res = this.facade('res'); this.office = this.facade('office'); this.brick = this.facade('brick'); this.govt = this.facade('govt');
    this.shops(); this.signs(); this.leaves(); this.waterN(); this.sprites();
  },

  facade(kind) {
    const [c, x] = mkCanvas(1024, 1024), [e, ex] = mkCanvas(512, 512), [r, rx] = mkCanvas(512, 512);
    ex.fillStyle = '#000'; ex.fillRect(0, 0, 512, 512);
    const W = 256, half = (f, X, Y, w, h) => f.fillRect(X / 2, Y / 2, w / 2, h / 2);
    rx.fillStyle = 'rgb(225,225,225)'; rx.fillRect(0, 0, 512, 512);
    const glass = (X, Y, w, h, lit) => {
      const g = x.createLinearGradient(X, Y, X + w * .4, Y + h); g.addColorStop(0, '#5f7680'); g.addColorStop(.5, '#2c3a42'); g.addColorStop(1, '#182126'); x.fillStyle = g; x.fillRect(X, Y, w, h);
      rx.fillStyle = 'rgb(40,40,40)'; half(rx, X, Y, w, h);
      if (lit) { ex.fillStyle = pick(['#ffcf87', '#ffe0ab', '#fff0d0', '#ffc070', '#d6e8ff']); half(ex, X + 3, Y + 3, w - 6, h - 6); ex.fillStyle = 'rgba(60,20,0,.35)'; half(ex, X + 3, Y + h * .55, w - 6, h * .4); }
    };
    if (kind === 'res') {
      x.fillStyle = '#ece8e0'; x.fillRect(0, 0, 1024, 1024); blots(x, 1024, 1024, 40, 40, 160, '110,96,78', .12);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
        const X = i * W, Y = j * W, k = (i * 5 + j * 3) % 5, lit = Math.random() < .5, fr = pick(['#6b4a30', '#e8e4da', '#3f5d4a', '#7a2c22']);
        x.fillStyle = 'rgba(70,62,52,.28)'; x.fillRect(X, Y + 246, W, 5); x.fillStyle = 'rgba(255,255,255,.35)'; x.fillRect(X, Y + 251, W, 5);
        if (k === 0) { // darwaza + khidki (balcony)
          x.fillStyle = fr; x.fillRect(X + 48, Y + 58, 76, 188); glass(X + 56, Y + 66, 60, 90, lit); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(X + 58, Y + 168, 56, 68);
          x.fillStyle = fr; x.fillRect(X + 142, Y + 84, 74, 92); glass(X + 148, Y + 90, 62, 80, lit);
        } else {
          const w = k === 2 ? 70 : 124, h = k === 2 ? 84 : 122, a = X + (W - w) / 2, b = Y + 68;
          x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(a - 12, b - 8, w + 24, 14); x.fillStyle = fr; x.fillRect(a - 7, b - 7, w + 14, h + 14); glass(a, b, w, h, lit);
          x.fillStyle = `rgba(${pick(['190,60,50', '230,200,150', '70,120,140', '220,220,210'])},.55)`; x.fillRect(a + 4, b + 4, w * R(.18, .4), h - 8);
          x.fillStyle = fr; x.fillRect(a + w / 2 - 3, b, 6, h); x.fillRect(a, b + h * .3, w, 4); x.fillStyle = 'rgba(20,20,20,.55)'; for (let g = a + 8; g < a + w; g += 12) x.fillRect(g, b, 1.6, h);
          x.fillStyle = 'rgba(255,255,255,.5)'; x.fillRect(a - 12, b + h + 7, w + 24, 7);
          const s = x.createLinearGradient(0, b + h, 0, Y + 250); s.addColorStop(0, 'rgba(70,58,44,.3)'); s.addColorStop(1, 'rgba(70,58,44,0)'); x.fillStyle = s; x.fillRect(a - 6, b + h + 12, 10, 50); x.fillRect(a + w - 6, b + h + 12, 12, 46);
          if (k === 3) { x.fillStyle = '#d9d7d0'; x.fillRect(a + w - 40, b + h + 14, 62, 38); x.fillStyle = '#8b8a85'; x.beginPath(); x.arc(a + w - 18, b + h + 33, 14, 0, TAU); x.fill(); x.strokeStyle = '#444'; x.lineWidth = 2; x.stroke(); }
        }
      }
    } else if (kind === 'office') {
      x.fillStyle = '#b9bfc2'; x.fillRect(0, 0, 1024, 1024);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) {
        const X = i * W + k * 128 + 5, Y = j * W + 8; const g = x.createLinearGradient(X, Y, X + 90, Y + 230), t = R(-14, 14); g.addColorStop(0, `rgb(${120 + t},${160 + t},${176 + t})`); g.addColorStop(.5, `rgb(${52 + t},${84 + t},${100 + t})`); g.addColorStop(1, `rgb(${28},${50 + t},${62 + t})`);
        x.fillStyle = g; x.fillRect(X, Y, 118, 186); x.fillStyle = `rgb(${44},${66},${76})`; x.fillRect(X, Y + 194, 118, 46); rx.fillStyle = 'rgb(26,26,26)'; half(rx, X, Y, 118, 232); if (Math.random() < .55) { ex.fillStyle = pick(['#e8f2ff', '#fff1d6', '#d6e6ff']); half(ex, X, Y + 6, 118, 176); }
      }
    } else if (kind === 'brick') {
      x.fillStyle = '#8d7a6a'; x.fillRect(0, 0, 1024, 1024);
      for (let j = 0; j < 64; j++) for (let i = -1; i < 26; i++) { const v = R(-20, 20); x.fillStyle = `rgb(${165 + v},${84 + v * .7},${58 + v * .5})`; x.fillRect(i * 40 + (j % 2) * 20 + 1, j * 16 + 1, 37, 13); }
      for (let i = 0; i < 4; i++) { x.fillStyle = '#a39c91'; x.fillRect(i * W - 12, 0, 24, 1024); x.fillRect(0, i * W + 226, 1024, 30); }
      x.fillRect(1012, 0, 12, 1024);
      for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const X = i * W + 70, Y = j * W + 64; x.fillStyle = '#a39c91'; x.fillRect(X - 10, Y - 14, 136, 14); if ((i + j) % 3) glass(X, Y, 116, 112, Math.random() < .35); else { x.fillStyle = '#1d1815'; x.fillRect(X, Y, 116, 112); } }
      blots(x, 1024, 1024, 30, 40, 140, '60,40,30', .2);
    } else {
      x.fillStyle = '#ded6c6'; x.fillRect(0, 0, 1024, 1024); blots(x, 1024, 1024, 30, 40, 160, '100,84,60', .14);
      for (let j = 0; j < 4; j++) { const Y = j * W; x.fillStyle = '#b5502f'; x.fillRect(0, Y + 214, 1024, 26); x.fillStyle = 'rgba(0,0,0,.25)'; x.fillRect(0, Y + 44, 1024, 10); for (let i = 0; i < 8; i++) glass(i * 128 + 14, Y + 56, 100, 120, Math.random() < .45); x.fillStyle = '#efe9dc'; for (let i = 0; i < 8; i++) { x.fillRect(i * 128 - 6, Y, 14, 256); x.fillRect(i * 128 + 61, Y + 56, 5, 120); } }
    }
    grain(x, 1024, 1024, 14);
    return { map: mkTex(c), emissiveMap: mkTex(e), roughnessMap: mkTex(r, false) };
  },

  shops() {
    const [c, x] = mkCanvas(2048, 256), [e, ex] = mkCanvas(2048, 256); ex.fillStyle = '#000'; ex.fillRect(0, 0, 2048, 256);
    for (let k = 0; k < 8; k++) {
      const X = k * 256; x.fillStyle = '#c9c0b2'; x.fillRect(X, 0, 256, 256);
      if (k < 3) { // band shutter
        const col = [[70, 110, 150], [150, 150, 146], [60, 120, 92]][k]; for (let y = 60; y < 250; y += 8) { x.fillStyle = `rgb(${col})`; x.fillRect(X + 14, y, 228, 8); x.fillStyle = 'rgba(0,0,0,.28)'; x.fillRect(X + 14, y + 5, 228, 3); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(X + 14, y, 228, 1.5); }
        x.fillStyle = 'rgba(255,255,255,.8)'; x.font = '600 26px Khand, "Nirmala UI", sans-serif'; x.textAlign = 'center'; x.fillText(['STICK NO BILLS', 'TO LET, ask inside', 'NO PARKING'][k], X + 128, 160);
      } else {
        const bg = { 3: '#6e4c25', 4: '#dfeaf5', 5: '#f2e7d6', 6: '#8c3b1b', 7: '#e9f5ee' }[k]; x.fillStyle = bg; x.fillRect(X + 12, 56, 232, 200);
        for (let y = 70; y < 200; y += 32) { x.fillStyle = 'rgba(0,0,0,.35)'; x.fillRect(X + 12, y + 26, 232, 4); for (let a = X + 16; a < X + 238;) { const w = k === 5 ? R(16, 26) : R(7, 16), h = k === 4 ? 20 : R(14, 25); x.fillStyle = k === 4 ? pick(['#111', '#1b5fd0', '#d11', '#fff', '#444']) : k === 7 ? pick(['#fff', '#2a9d5c', '#d33', '#7bb', '#fc6']) : `hsl(${R(0, 360)},${R(55, 90)}%,${R(38, 62)}%)`; x.fillRect(a, y + 26 - h, w - 2, h); a += w; } }
        x.fillStyle = pick(['#5b3a20', '#28506e', '#7a2222']); x.fillRect(X + 12, 206, 232, 50); x.fillStyle = 'rgba(255,255,255,.3)'; x.fillRect(X + 12, 204, 232, 5);
        const g = x.createLinearGradient(0, 56, 0, 120); g.addColorStop(0, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(X + 12, 56, 232, 70);
        ex.drawImage(c, X + 12, 56, 232, 190, X + 12, 56, 232, 190); ex.fillStyle = 'rgba(255,214,150,.35)'; ex.fillRect(X + 12, 56, 232, 60);
      }
    }
    grain(x, 2048, 256, 12); this.shop = { map: mkTex(c), emissiveMap: mkTex(e) };
  },

  signs() {
    const [c, x] = mkCanvas(2048, 4096); x.fillStyle = '#fff'; x.fillRect(0, 0, 2048, 4096); x.textAlign = 'center'; x.textBaseline = 'middle';
    let cell; const cellOn = x => (k, bg, fg, t, sub, size = 74) => {
      const X = k % 4 * 512, Y = (k / 4 | 0) * 128; x.fillStyle = bg; x.fillRect(X, Y, 512, 128); x.strokeStyle = fg; x.globalAlpha = .5; x.lineWidth = 4; x.strokeRect(X + 8, Y + 8, 496, 112); x.globalAlpha = 1; x.fillStyle = fg;
      let s = size; do { x.font = `700 ${s}px Khand, "Nirmala UI", sans-serif`; s -= 3; } while (x.measureText(t).width > 470); x.fillText(t, X + 256, Y + (sub ? 52 : 68)); if (sub) { x.font = '600 28px Khand, "Nirmala UI", sans-serif'; x.fillText(sub, X + 256, Y + 102); }
    };
    cell = cellOn(x); SIGNS.forEach((s, i) => cell(i, s[1], s[2], s[0], i < 36 && i % 3 === 1 ? 'SINCE 19' + (58 + i) : ''));
    ['BR 00 PT 0612', 'BR 00 GA 2345', 'BR 00 EK 7777', 'BR 00 AC 1001'].forEach((p, i) => { const k = S_PLATE + i, X = k % 4 * 512, Y = (k / 4 | 0) * 128; x.fillStyle = i === 3 ? '#ffd21f' : '#f7f7f2'; x.fillRect(X, Y, 512, 128); x.strokeStyle = '#111'; x.lineWidth = 8; x.strokeRect(X + 5, Y + 5, 502, 118); x.fillStyle = '#111'; x.font = '700 92px Khand, sans-serif'; x.fillText(p, X + 256, Y + 72); });
    cell(S_POLICE, '#0a2a7a', '#fff', 'BIHAR POLICE'); cell(S_HORN, '#ffb400', '#b3121d', 'HORN OK PLEASE'); cell(S_BUS, '#0d6b4f', '#fff', 'PATNA - GAYA EXPRESS'); cell(S_TRUCK, '#c4161c', '#ffe14d', 'KEEP DISTANCE');
    x.fillStyle = '#fff'; x.fillRect(0, 14 * 128, 2048, 256); SIGN2.forEach((s, i) => { SG[s[0]] = 64 + i; cell(64 + i, s[2], s[3], s[1], s[4] || ''); });
    this.sign = mkTex(c); this.sign.wrapS = this.sign.wrapT = THREE.ClampToEdgeWrapping;
    { const [d, w] = mkCanvas(2048, S3R * 128); w.fillStyle = '#fff'; w.fillRect(0, 0, 2048, S3R * 128); w.textAlign = 'center'; w.textBaseline = 'middle'; const q = cellOn(w); SIGN3.forEach((s, i) => q(i, s[2], s[3], s[1], s[4] || '')); this.sign3 = mkTex(d); this.sign3.wrapS = this.sign3.wrapT = THREE.ClampToEdgeWrapping; }
    // Bade hoarding
    const [b, y] = mkCanvas(2048, 1024); const ads = [
      ['#c4161c', '#ffe14d', 'BPSC ADDA', 'This time, become an officer'], ['#0a7d5a', '#fff', 'COOL SATTU', 'The real cure for summer'],
      ['#123a8c', '#ffd34d', 'PATNA PREMIER LEAGUE', 'Moin-ul-Haq Stadium, every Sunday'], ['#ff7a1a', '#3b0a1e', 'MAURYA HEIGHTS', '2 & 3 BHK flats, Bailey Road'],
    ];
    ads.forEach((a, i) => { const X = i % 2 * 1024, Y = (i / 2 | 0) * 512; y.fillStyle = a[0]; y.fillRect(X, Y, 1024, 512); y.save(); y.beginPath(); y.rect(X, Y, 1024, 512); y.clip(); y.fillStyle = a[1]; y.globalAlpha = .16; for (let k = 0; k < 24; k++) { y.beginPath(); y.moveTo(X + 820, Y + 256); y.arc(X + 820, Y + 256, 900, k / 24 * TAU, k / 24 * TAU + .13); y.fill(); } y.globalAlpha = 1; y.beginPath(); y.arc(X + 850, Y + 250, 130, 0, TAU); y.fill();
      y.fillStyle = a[0]; if (i === 0) { y.fillRect(X + 780, Y + 200, 140, 90); y.fillStyle = a[1]; y.fillRect(X + 788, Y + 208, 60, 74); y.fillRect(X + 852, Y + 208, 60, 74); } else if (i === 1) { y.beginPath(); y.moveTo(X + 800, Y + 180); y.lineTo(X + 900, Y + 180); y.lineTo(X + 885, Y + 330); y.lineTo(X + 815, Y + 330); y.fill(); } else if (i === 2) { y.save(); y.translate(X + 850, Y + 250); y.rotate(.7); y.fillRect(-18, -20, 36, 120); y.fillRect(-7, -90, 14, 80); y.restore(); } else { y.fillRect(X + 800, Y + 190, 46, 140); y.fillRect(X + 856, Y + 220, 46, 110); }
      y.fillStyle = a[1]; y.textAlign = 'left'; let s = 128; do { y.font = `700 ${s}px Khand, "Nirmala UI", sans-serif`; s -= 4; } while (y.measureText(a[2]).width > 640); y.fillText(a[2], X + 50, Y + 230); y.font = '600 50px Khand, "Nirmala UI", sans-serif'; y.fillText(a[3], X + 52, Y + 320); y.restore(); });
    this.ads = mkTex(b);
  },

  leaves() {
    const draw = (dark, light, L, W) => { const [c, x] = mkCanvas(256, 256); for (let i = 0; i < 620; i++) { const a = R(0, TAU), r = Math.sqrt(Math.random()) * 112, X = 128 + Math.cos(a) * r, Y = 128 + Math.sin(a) * r, t = i / 620; x.save(); x.translate(X, Y); x.rotate(R(0, TAU)); const m = (k) => Math.round(lerp(dark[k], light[k], t * R(.6, 1))); x.fillStyle = `rgb(${m(0)},${m(1)},${m(2)})`; x.beginPath(); x.ellipse(0, 0, L * R(.7, 1.2), W * R(.7, 1.2), 0, 0, TAU); x.fill(); x.restore(); } const t = mkTex(c, true, false); return t; };
    { const [c, x] = mkCanvas(256, 256); for (let k = 0; k < 34; k++) { const a = R(0, TAU), r = Math.sqrt(Math.random()) * 88, X = 128 + Math.cos(a) * r, Y = 128 + Math.sin(a) * r, t = k / 34, b = R(0, TAU); x.strokeStyle = '#3d3420'; x.lineWidth = 2.5; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + Math.cos(b) * 24, Y + Math.sin(b) * 24); x.stroke(); for (let i = 0; i < 9; i++) { const q = b + (i % 2 ? 1 : -1) * R(.5, 1.1), d = i * 3.6, l = R(12, 17), sh = t * R(.55, 1); x.save(); x.translate(X + Math.cos(b) * d, Y + Math.sin(b) * d); x.rotate(q); x.fillStyle = `rgb(${lerp(30, 128, sh) | 0},${lerp(50, 154, sh) | 0},${lerp(18, 60, sh) | 0})`; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .45, -l * .36, l, 0); x.quadraticCurveTo(l * .45, l * .36, 0, 0); x.fill(); x.restore(); } } this.leaf = mkTex(c, true, false); }
    const [c, x] = mkCanvas(128, 512); x.strokeStyle = '#6f7d3a'; x.lineWidth = 6; x.beginPath(); x.moveTo(64, 512); x.lineTo(64, 6); x.stroke(); for (let y = 20; y < 500; y += 7) { const w = 60 * Math.sin(Math.min(1, (y + 40) / 300) * PI * .5) * (y > 440 ? (505 - y) / 65 : 1); x.strokeStyle = `rgb(${R(58, 100)},${R(92, 130)},${R(34, 52)})`; x.lineWidth = 4.5; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(64, y); x.lineTo(64 + s * w, y - 16 + R(-3, 3)); x.stroke(); } }
    this.palm = mkTex(c, true, false);
  },

  waterN() {
    const S = 256, H = new Float32Array(S * S), W = []; for (let i = 0; i < 60; i++) W.push([Math.round(R(-20, 20)), Math.round(R(2, 26)), R(0, TAU)]);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { let h = 0; for (const w of W) h += Math.sin((x * w[0] + y * w[1]) / S * TAU + w[2]) / (6 + Math.hypot(w[0], w[1]) * 1.1); H[y * S + x] = h; }
    const [c, k] = mkCanvas(S, S), d = k.createImageData(S, S); for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) { const a = H[y * S + (x + 1) % S] - H[y * S + (x + S - 1) % S], b = H[((y + 1) % S) * S + x] - H[((y + S - 1) % S) * S + x], n = 1 / Math.hypot(a * 3, b * 3, 1), i = (y * S + x) * 4; d.data[i] = (-a * 3 * n * .5 + .5) * 255; d.data[i + 1] = (-b * 3 * n * .5 + .5) * 255; d.data[i + 2] = (n * .5 + .5) * 255; d.data[i + 3] = 255; }
    k.putImageData(d, 0, 0); this.waterNormal = mkTex(c, false);
  },

  sprites() {
    const rad = (stops, S = 128) => { const [c, x] = mkCanvas(S, S), g = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); for (const [o, k] of stops) g.addColorStop(o, k); x.fillStyle = g; x.fillRect(0, 0, S, S); return mkTex(c, false, false); };
    this.glow = rad([[0, 'rgba(255,255,255,1)'], [.25, 'rgba(255,255,255,.55)'], [.6, 'rgba(255,255,255,.12)'], [1, 'rgba(255,255,255,0)']]);
    this.blob = rad([[0, 'rgba(0,0,0,.75)'], [.5, 'rgba(0,0,0,.5)'], [1, 'rgba(0,0,0,0)']]);
    { const [c, x] = mkCanvas(128, 128); for (let i = 0; i < 26; i++) { const a = R(0, TAU), r = R(0, 30), X = 64 + Math.cos(a) * r, Y = 64 + Math.sin(a) * r, q = R(14, 32), g = x.createRadialGradient(X, Y, 0, X, Y, q); g.addColorStop(0, 'rgba(255,255,255,.22)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); } this.puff = mkTex(c, false, false); }
    { const [c, x] = mkCanvas(128, 256), g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, 'rgba(255,240,210,.0)'); g.addColorStop(.08, 'rgba(255,240,210,.6)'); g.addColorStop(1, 'rgba(255,240,210,0)'); x.fillStyle = g; x.beginPath(); x.moveTo(44, 256); x.lineTo(84, 256); x.lineTo(126, 0); x.lineTo(2, 0); x.fill(); x.globalCompositeOperation = 'destination-in'; const h = x.createLinearGradient(0, 0, 128, 0); h.addColorStop(0, 'rgba(0,0,0,0)'); h.addColorStop(.5, 'rgba(0,0,0,1)'); h.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = h; x.fillRect(0, 0, 128, 256); this.beam = mkTex(c, false, false); }
    { const [c, x] = mkCanvas(384, 256); x.fillStyle = '#ff8f1c'; x.fillRect(0, 0, 384, 86); x.fillStyle = '#fff'; x.fillRect(0, 85, 384, 86); x.fillStyle = '#0a7a28'; x.fillRect(0, 170, 384, 86); x.strokeStyle = '#0a2a8a'; x.lineWidth = 5; x.beginPath(); x.arc(192, 128, 35, 0, TAU); x.stroke(); x.lineWidth = 1.8; for (let i = 0; i < 24; i++) { x.beginPath(); x.moveTo(192, 128); x.lineTo(192 + Math.cos(i / 24 * TAU) * 34, 128 + Math.sin(i / 24 * TAU) * 34); x.stroke(); } this.flag = mkTex(c, true, false); }
  },
};
