// Maple Lane Market Tycoon — tuning numbers and definitions.
// Every building, staff role and rule the simulation uses lives here so the
// rest of the game reads like a rulebook, not a pile of magic numbers.

export const VIEW = { width: 1280, height: 720 };

export const DAY_LENGTH = 75; // seconds of play in one market day
export const START_MONEY = 520;
export const DAILY_RENT = 25; // the lane charges every shopkeeper the same ground rent
export const SELL_REFUND = 0.5; // selling a stall returns half its build cost

// The market plot: nine buildable pitches in three rows above the lane road.
export const PLOT = {
  x: 36,
  y: 96,
  cols: 3,
  rows: 3,
  slotWidth: 252,
  slotHeight: 128,
  gapX: 18,
  gapY: 16,
};
export const ROAD = { y: 560, height: 64 }; // customers stroll along this road
export const SIDEBAR = { x: 896, width: 348, y: 96 };

// Five stalls, from a pocket-money lemonade jug to a full evening cinema.
export const BUILDINGS = [
  {
    id: 'lemonade',
    name: 'Lemonade Stand',
    short: 'Lemonade',
    cost: 60,
    price: 4, // what one happy customer pays
    service: 3.2, // seconds a customer spends at the counter
    upkeep: 2, // paid every morning
    appeal: 1, // how strongly it draws passers-by
    queue: 2, // customers who will wait for it at once
    color: '#f7c948',
    roof: '#f2a541',
    blurb: 'Cheap, cheerful, and always thirsty work.',
  },
  {
    id: 'flowers',
    name: 'Flower Cart',
    short: 'Flowers',
    cost: 120,
    price: 7,
    service: 3.8,
    upkeep: 4,
    appeal: 2,
    queue: 2,
    color: '#ff8fb3',
    roof: '#e86a92',
    blurb: 'Bouquets for every occasion on the lane.',
  },
  {
    id: 'bakery',
    name: 'Sunny Bakery',
    short: 'Bakery',
    cost: 250,
    price: 12,
    service: 4.6,
    upkeep: 8,
    appeal: 3,
    queue: 3,
    color: '#d99a5b',
    roof: '#a86532',
    blurb: 'Warm rolls out of the oven all day long.',
  },
  {
    id: 'toys',
    name: 'Toy Shop',
    short: 'Toy Shop',
    cost: 420,
    price: 20,
    service: 5.4,
    upkeep: 14,
    appeal: 4,
    queue: 3,
    color: '#5aa9e6',
    roof: '#2f6fb2',
    blurb: 'Kites, dolls and wooden trains galore.',
  },
  {
    id: 'cinema',
    name: 'Starlight Cinema',
    short: 'Cinema',
    cost: 750,
    price: 35,
    service: 7.0,
    upkeep: 25,
    appeal: 6,
    queue: 4,
    color: '#9b7ede',
    roof: '#6a4fb0',
    blurb: 'The lane stays up late for the evening show.',
  },
];

export const UPGRADE_COST = [0, 180, 320, 520]; // level 1 -> 2, 2 -> 3, 3 -> 4
export const MAX_LEVEL = 4;

// Three kinds of hired help. Each one is a little person on the lane.
export const STAFF = [
  {
    id: 'cashier',
    name: 'Cashier',
    wage: 30, // per day
    blurb: 'Serves 35% faster at every stall.',
    hat: '#2f6fb2',
  },
  {
    id: 'promoter',
    name: 'Promoter',
    wage: 25,
    blurb: 'Waves a sign: +45% more visitors.',
    hat: '#e4572e',
  },
  {
    id: 'cleaner',
    name: 'Cleaner',
    wage: 20,
    blurb: 'Keeps the lane tidy: happier visitors.',
    hat: '#3d9b57',
  },
];
export const MAX_STAFF_PER_ROLE = 2;

export const HAPPINESS_START = 78;
export const QUEUE_PATIENCE = 14; // seconds a customer waits before storming off
