// ---------------------------------------------------------------------------
// MENU — edit this list to change what's for sale.
// Each item: id (unique, no spaces), name, description, price (number), emoji.
// Prices are in US dollars. Change them freely — nothing else needs updating.
// ---------------------------------------------------------------------------

export const MENU = [
  {
    id: "classic",
    name: "Classic Pizza Fritta",
    description: "Fried pizza dough with San Marzano tomato & melted mozzarella.",
    price: 8,
    emoji: "🍕",
  },
  {
    id: "sugar",
    name: "Sweet Fried Dough",
    description: "Golden fried dough dusted with powdered sugar. A feast classic.",
    price: 6,
    emoji: "🍩",
  },
  {
    id: "nutella",
    name: "Nutella Pizza Fritta",
    description: "Warm fried dough filled with rich Nutella.",
    price: 7,
    emoji: "🍫",
  },
  {
    id: "ricotta",
    name: "Ricotta & Honey",
    description: "Fried dough with sweet ricotta and a drizzle of honey.",
    price: 8,
    emoji: "🍯",
  },
  {
    id: "water",
    name: "Bottled Water",
    description: "Ice-cold water to go with your fritta.",
    price: 2,
    emoji: "💧",
  },
];

// Event / booth details shown around the app. Edit as needed.
export const EVENT = {
  name: "St. Roch Feast",
  location: "Greenwich, CT",
  boothNote: "Pizza Fritta booth",
};
