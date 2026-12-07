// Randomness that feels fair at a family table.
//
// Pure randomness is fair over hundreds of games but not over an evening: with
// four players, the same person ends up the Faker twice in three games about
// one time in six. People notice that and call the shuffle broken. So roles
// go through fairPick, which favours whoever has had the role least and
// almost never repeats last game's pick.
const buf = new Uint32Array(1);

export function random() {
  if (globalThis.crypto?.getRandomValues) {
    globalThis.crypto.getRandomValues(buf);
    return buf[0] / 4294967296;
  }
  return Math.random();
}

export const pick = (arr, rng = random) => arr[Math.floor(rng() * arr.length)];

export function shuffle(arr, rng = random) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Choose `count` ids. history: { id: timesChosenBefore }, last: ids chosen last game.
export function fairPick(ids, count, history = {}, last = [], rng = random) {
  const min = Math.min(...ids.map(id => history[id] ?? 0));
  const pool = ids.map(id => ({
    id,
    w: (1 / (1 + (history[id] ?? 0) - min) ** 2) * (last.includes(id) ? 0.1 : 1),
  }));
  const out = [];
  while (out.length < count && pool.length) {
    let r = rng() * pool.reduce((t, p) => t + p.w, 0);
    let i = pool.findIndex(p => (r -= p.w) < 0);
    if (i < 0) i = pool.length - 1;
    out.push(pool.splice(i, 1)[0].id);
  }
  return out;
}

// Shuffle bag: every item comes out once before any repeats. `used` is mutated.
export function bagPick(items, used, rng = random) {
  let fresh = items.filter(x => !used.includes(x));
  if (!fresh.length) {
    used.length = 0;
    fresh = items;
  }
  const choice = pick(fresh, rng);
  used.push(choice);
  return choice;
}
