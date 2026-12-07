// SONARGAON rules data (design version). Catan's every-roll harvest and
// trading, Monopoly's ports, coast sets and tolls, none of the elimination.
// Created by S.A.D.A.T.

export const GLORY_TO_WIN = 10;
export const START_GOLD = 6;

export const GOODS = ['rice', 'jute', 'fish', 'bricks', 'tea'];
export const GOOD_NAME = { rice: 'Rice', jute: 'Jute', fish: 'Fish', bricks: 'Bricks', tea: 'Tea' };

// Five coasts, two ports each. Own both and the toll doubles (+1 glory).
export const COASTS = {
  meghna: { name: 'Meghna coast', color: 0xe8574a, css: '#e8574a' },
  south: { name: 'Southern isles', color: 0xf0a23a, css: '#f0a23a' },
  sundarbans: { name: 'Sundarbans coast', color: 0x2fbf71, css: '#2fbf71' },
  chattogram: { name: 'Chattogram coast', color: 0x3d8bff, css: '#3d8bff' },
  teknaf: { name: 'Teknaf coast', color: 0xb18cff, css: '#b18cff' },
};

// Each port: price, coast, and the one good it buys (and for how much gold).
export const PORTS = {
  1: { name: 'Narayanganj', coast: 'meghna', price: 3, buys: 'jute', pays: 2, fact: 'The old jute-trading river port.' },
  3: { name: 'Chandpur', coast: 'meghna', price: 3, buys: 'fish', pays: 2, fact: 'The capital of ilish, the hilsa fish.' },
  5: { name: 'Barishal', coast: 'south', price: 4, buys: 'rice', pays: 2, fact: 'Called the granary of Bengal.' },
  7: { name: 'Bhola', coast: 'south', price: 4, buys: 'fish', pays: 2, fact: 'The biggest island of the delta.' },
  9: { name: 'Mongla', coast: 'sundarbans', price: 4, buys: 'bricks', pays: 2, fact: 'The port at the edge of the Sundarbans.' },
  11: { name: 'Khulna', coast: 'sundarbans', price: 4, buys: 'jute', pays: 2, fact: 'Home of the great jute mills.' },
  13: { name: "Cox's Bazar", coast: 'chattogram', price: 5, buys: 'fish', pays: 3, fact: 'The longest sea beach in the world.' },
  15: { name: 'Chattogram', coast: 'chattogram', price: 5, buys: 'tea', pays: 3, fact: 'Where the tea ships leave for the world.' },
  17: { name: 'Teknaf', coast: 'teknaf', price: 3, buys: 'rice', pays: 2, fact: 'The southern tip of the country.' },
  19: { name: 'Saint Martin', coast: 'teknaf', price: 3, buys: 'fish', pays: 2, fact: 'The coral island in the Bay.' },
};

export const toll = (port, owner, state) => {
  const pair = Object.entries(PORTS).filter(([, p]) => p.coast === PORTS[port].coast).map(([i]) => Number(i));
  const full = pair.every(i => state.owners[i] === owner);
  return (full ? 2 : 1) + 2 * (state.warehouses[port] ?? 0);
};

export const COST = {
  village: { rice: 1, jute: 1, fish: 1, bricks: 1 },
  city: { rice: 2, bricks: 2, tea: 1 },
  embankment: { bricks: 2 },
  warehouse: { bricks: 2, gold: 2 },
};

export const GLORY = { village: 1, city: 2, port: 1, coast: 1, warehouse: 1 };

export const SIGNAL_START = 6;
export const SIGNAL_LANDFALL = 10;
export const SIGNAL_AFTER = 5;
