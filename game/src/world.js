// Species table and pure helpers for Lantern Tide.
// Rarity is driven by cast depth: far casts reach rarer water.

export const SPECIES = [
  { id:'sardine',  name:'Silver Sardine',  minKg:0.2, maxKg:0.9,  value:6,   depth:0.00, color:'#cfd8dc', accent:'#78909c', fight:0.55 },
  { id:'mackerel', name:'Kite Mackerel',   minKg:0.6, maxKg:2.4,  value:14,  depth:0.10, color:'#4fc3f7', accent:'#01579b', fight:0.75 },
  { id:'snapper',  name:'Ember Snapper',   minKg:1.2, maxKg:4.8,  value:32,  depth:0.30, color:'#ff8a65', accent:'#bf360c', fight:1.00 },
  { id:'grouper',  name:'Moon Grouper',    minKg:2.5, maxKg:9.0,  value:70,  depth:0.52, color:'#9575cd', accent:'#4527a0', fight:1.30 },
  { id:'tuna',     name:'Lantern Tuna',    minKg:5.0, maxKg:18.0, value:150, depth:0.72, color:'#ffd54f', accent:'#ff8f00', fight:1.65 },
  { id:'koi',      name:'Glass Koi',       minKg:1.0, maxKg:3.0,  value:320, depth:0.90, color:'#f8bbd0', accent:'#ad1457', fight:1.45 },
];

export function pickSpecies(depth01, roll) {
  const pool = SPECIES.filter(s => depth01 >= s.depth - 0.18);
  const weights = pool.map(s => Math.max(0.04, 1.15 - Math.abs(depth01 - (s.depth + 0.12)) * 1.5));
  const total = weights.reduce((a, b) => a + b, 0);
  let r = roll * total;
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i];
    if (r <= 0) return pool[i];
  }
  return pool[pool.length - 1];
}

export function fishWeight(species, roll) {
  const kg = species.minKg + (species.maxKg - species.minKg) * Math.pow(roll, 1.6);
  return Math.round(kg * 10) / 10;
}

export function fishPrice(species, kg, golden) {
  const base = species.value * (0.55 + kg / species.maxKg);
  return Math.max(1, Math.round(base * (golden ? 3 : 1)));
}

export const UPGRADES = [
  { id:'bait', name:'Glow Bait',   cost:60,  desc:'Fish bite sooner' },
  { id:'rod',  name:'Bamboo Rod+', cost:140, desc:'Wider tension zone' },
  { id:'lamp', name:'Bright Lamp', cost:220, desc:'Rarer fish drift in' },
];
