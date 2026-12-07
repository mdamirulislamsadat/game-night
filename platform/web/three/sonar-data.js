// SONARGAON's board as plain data, shared by the rules (games/sonargaon) and the
// 3D board (sonar3d.js): the 19 fields, the 40-square river ring, and the
// island's corners (where villages stand) and sides (where roads run).
// No three.js here, so it runs in Node tests too. Created by S.A.D.A.T.

// The five goods and the Sundarbans.
export const FIELD = {
  dhan: { bn: 'ধান', en: 'Rice', top: 0x93d35c, side: 0x5a8f34, deco: 'paddy' },
  goru: { bn: 'গরু', en: 'Cows', top: 0xa8d873, side: 0x6a9a3c, deco: 'pasture' },
  kath: { bn: 'কাঠ', en: 'Timber', top: 0x3f8f4f, side: 0x255a32, deco: 'forest' },
  int: { bn: 'ইট', en: 'Bricks', top: 0xdb7b4b, side: 0x8f3f22, deco: 'kiln' },
  moni: { bn: 'মণি', en: 'Gems', top: 0x9a8f86, side: 0x6a5f58, deco: 'mine' },
  ban: { bn: 'সুন্দরবন', en: 'Sundarbans', top: 0x2f6a4a, side: 0x1d4a32, deco: 'mangrove' },
};
export const GOODS = ['dhan', 'goru', 'kath', 'int', 'moni'];

export const LAYOUT = {
  kinds: ['dhan', 'kath', 'goru', 'int', 'moni', 'dhan', 'goru', 'kath', 'int', 'ban', 'moni', 'dhan', 'kath', 'goru', 'int', 'moni', 'dhan', 'goru', 'kath'],
  nums: [10, 2, 9, 12, 6, 4, 10, 9, 11, null, 3, 8, 8, 3, 4, 5, 5, 6, 11],
};
export const SUNDARBANS = 9;
export const HEX19 = (() => { const out = []; for (let r = -2; r <= 2; r++) for (let q = -2; q <= 2; q++) if (Math.abs(q + r) <= 2) out.push([q, r]); return out; })();

export const RIVER = {
  buriganga: [0x7a4a2a, 'বুড়িগঙ্গা', 'Buriganga'], turag: [0x7ec8e3, 'তুরাগ', 'Turag'], shitalakshya: [0xc2569b, 'শীতলক্ষ্যা', 'Shitalakshya'],
  meghna: [0xe8892b, 'মেঘনা', 'Meghna'], padma: [0xd63a3a, 'পদ্মা', 'Padma'], jamuna: [0xe6c619, 'যমুনা', 'Jamuna'],
  karnaphuli: [0x2e9d57, 'কর্ণফুলী', 'Karnaphuli'], sundarbans: [0x2a4fa0, 'সুন্দরবন', 'Sundarbans'],
};

// The ring, from Sadarghat clockwise. [kind, Bangla name, river or extra, price, English name]
export const RING = [
  ['go', 'সদরঘাট', null, null, 'Sadarghat'],
  ['ghat', 'সোয়ারীঘাট', 'buriganga', 60, 'Sowarighat'], ['letter', 'জমিদারের চিঠি', null, null, 'Zamindar’s Letter'], ['ghat', 'ওয়াইজঘাট', 'buriganga', 60, 'Wiseghat'], ['tax', 'খাজনা', null, 200, 'Khajna tax'], ['rail', 'কমলাপুর', null, 200, 'Kamalapur'],
  ['ghat', 'টঙ্গী', 'turag', 100, 'Tongi'], ['kopal', 'কপাল', null, null, 'Kopal'], ['ghat', 'গাবতলী', 'turag', 100, 'Gabtoli'], ['ghat', 'আশুলিয়া', 'turag', 120, 'Ashulia'],
  ['jail', 'থানা', null, null, 'Thana'],
  ['ghat', 'নারায়ণগঞ্জ', 'shitalakshya', 140, 'Narayanganj'], ['mill', 'পাটকল', null, 150, 'Jute Mill'], ['ghat', 'ডেমরা', 'shitalakshya', 140, 'Demra'], ['ghat', 'ঘোড়াশাল', 'shitalakshya', 160, 'Ghorashal'], ['rail', 'ঈশ্বরদী', null, 200, 'Ishwardi'],
  ['ghat', 'ভৈরব', 'meghna', 180, 'Bhairab'], ['letter', 'জমিদারের চিঠি', null, null, 'Zamindar’s Letter'], ['ghat', 'চাঁদপুর', 'meghna', 180, 'Chandpur'], ['ghat', 'দাউদকান্দি', 'meghna', 200, 'Daudkandi'],
  ['free', 'খেয়াঘাট', null, null, 'Kheya Ghat'],
  ['ghat', 'রাজশাহী', 'padma', 220, 'Rajshahi'], ['kopal', 'কপাল', null, null, 'Kopal'], ['ghat', 'গোয়ালন্দ', 'padma', 220, 'Goalanda'], ['ghat', 'মাওয়া', 'padma', 240, 'Mawa'], ['rail', 'আখাউড়া', null, 200, 'Akhaura'],
  ['ghat', 'সিরাজগঞ্জ', 'jamuna', 260, 'Sirajganj'], ['ghat', 'বাহাদুরাবাদ', 'jamuna', 260, 'Bahadurabad'], ['mill', 'বরফকল', null, 150, 'Ice Factory'], ['ghat', 'আরিচা', 'jamuna', 280, 'Aricha'],
  ['gojail', 'থানায় যাও', null, null, 'Go to Thana'],
  ['ghat', 'কাপ্তাই', 'karnaphuli', 300, 'Kaptai'], ['ghat', 'চট্টগ্রাম', 'karnaphuli', 300, 'Chattogram'], ['letter', 'জমিদারের চিঠি', null, null, 'Zamindar’s Letter'], ['ghat', 'পতেঙ্গা', 'karnaphuli', 320, 'Patenga'], ['rail', 'সান্তাহার', null, 200, 'Santahar'],
  ['kopal', 'কপাল', null, null, 'Kopal'], ['ghat', 'খুলনা', 'sundarbans', 350, 'Khulna'], ['tax', 'বিলাস কর', null, 100, 'Luxury tax'], ['ghat', 'মংলা', 'sundarbans', 400, 'Mongla'],
];
export const JAIL = 10;
export const OWNABLE = new Set(['ghat', 'rail', 'mill']);

// Same geometry as the 3D board (delta3d.js): hex radius 1.15, pointy corners.
const HR = 1.15;
const SQ3 = Math.sqrt(3);
export const hexCentre = ([q, r]) => [HR * SQ3 * (q + r / 2), HR * 1.5 * r];
export const corner = ([x, z], k) => { const a = (Math.PI / 180) * (60 * k - 90); return [x + HR * Math.cos(a), z + HR * Math.sin(a)]; };

// Corners (VERTS) and sides (EDGES) of the island, each shared by up to 3 fields.
export const { VERTS, EDGES, HEX_VERTS } = (() => {
  const VERTS = [];
  const EDGES = [];
  const HEX_VERTS = [];
  const byKey = new Map();
  const edgeKey = new Map();
  const key = ([x, z]) => `${Math.round(x * 8 + 1000)},${Math.round(z * 8 + 1000)}`;
  HEX19.forEach((h, hi) => {
    const c = hexCentre(h);
    HEX_VERTS[hi] = [];
    for (let k = 0; k < 6; k++) {
      const p = corner(c, k);
      const kk = key(p);
      if (!byKey.has(kk)) { byKey.set(kk, VERTS.length); VERTS.push({ id: VERTS.length, x: p[0], z: p[1], hexes: [], rep: { hex: hi, corner: k }, adj: [], edges: [] }); }
      const v = VERTS[byKey.get(kk)];
      v.hexes.push(hi);
      HEX_VERTS[hi].push(v.id);
    }
    for (let k = 0; k < 6; k++) {
      const a = HEX_VERTS[hi][k], b = HEX_VERTS[hi][(k + 1) % 6];
      const ek = a < b ? `${a}-${b}` : `${b}-${a}`;
      if (!edgeKey.has(ek)) {
        edgeKey.set(ek, EDGES.length);
        EDGES.push({ id: EDGES.length, a, b, rep: { hex: hi, edge: k }, hexes: [] });
        VERTS[a].adj.push(b); VERTS[b].adj.push(a);
        VERTS[a].edges.push(EDGES.length - 1); VERTS[b].edges.push(EDGES.length - 1);
      }
      EDGES[edgeKey.get(ek)].hexes.push(hi);
    }
  });
  return { VERTS, EDGES, HEX_VERTS };
})();

// How likely a number is, as dots under the disc (2 and 12: one dot, 6 and 8: five).
export const pips = n => (n ? 6 - Math.abs(7 - n) : 0);
export const BN = n => String(n).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[d]);
