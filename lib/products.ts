import type { Product } from "./types";

export const categories = [
  "All products",
  "Wall lights",
  "Ceiling lights",
  "Hanging lights",
  "Outdoor lights",
  "Fans",
  "Switches and sockets",
  "Breakers and MCB boxes",
  "Bulbs and tube lights",
  "Wires and cables",
  "Electrical essentials"
];

export const initialProducts: Product[] = [
  {
    id: "wall-073",
    code: "HT-WL-073",
    name: "Halo wall and ceiling lamp",
    category: "Wall lights",
    price: 4850,
    image: "/products/wall-light.jpg",
    images: ["/products/wall-light.jpg", "/products/wall-light-2.jpg", "/products/wall-light-3.jpg"],
    highlights: ["Warm, focused accent light", "Brass-finish fitting", "Ideal for living spaces and entrances"],
    description: "A circular accent lamp for warm, focused light in living spaces and entrances.",
    stockStatus: "in_stock",
    featured: true,
    newArrival: true,
    warranty: "2 years"
  },
  {
    id: "hang-103",
    code: "HT-HL-103",
    name: "Five-light dining pendant",
    category: "Hanging lights",
    price: 20390,
    image: "/products/pendant-light.jpg",
    description: "A statement pendant arrangement for dining tables, counters and double-height spaces.",
    stockStatus: "low_stock",
    featured: true
  },
  {
    id: "outdoor-204",
    code: "HT-OL-204",
    name: "Twin-beam outdoor wall light",
    category: "Outdoor lights",
    price: 6750,
    image: "/products/outdoor-light.jpg",
    description: "Weather-ready wall lighting with an architectural up-and-down beam.",
    stockStatus: "in_stock",
    featured: true,
    warranty: "2 years"
  },
  {
    id: "panel-042",
    code: "HT-PL-042",
    name: "Akra crystal LED panel",
    category: "Ceiling lights",
    price: null,
    image: "/products/ceiling-panel.jpg",
    description: "Bright ceiling panel with a crystal edge detail and efficient LED output.",
    stockStatus: "in_stock",
    newArrival: true,
    warranty: "2 years"
  },
  {
    id: "fan-086",
    code: "HT-CF-086",
    name: "Aeroflow ceiling fan",
    category: "Fans",
    price: 18500,
    image: "/products/ceiling-fan.jpg",
    images: ["/products/ceiling-fan.jpg", "/products/ceiling-fan-2.jpg", "/products/ceiling-fan-3.jpg"],
    variantLabel: "Blade size",
    variants: [{ id: "48", label: "48 inch", price: 18500 }, { id: "56", label: "56 inch", price: 21500 }, { id: "60", label: "60 inch", price: 23900 }],
    highlights: ["Quiet, energy-efficient motor", "Five-blade clean profile", "Suitable for bedrooms, living rooms and workspaces", "Includes mounting hardware"],
    description: "A clean-profile ceiling fan suited to bedrooms, living rooms and workspaces.",
    stockStatus: "preorder",
    newArrival: true
  },
  {
    id: "flood-400",
    code: "HT-FL-400",
    name: "LED flood light 400W",
    category: "Outdoor lights",
    price: null,
    image: "/products/flood-light.jpg",
    description: "High-output outdoor lighting available in daylight and warm-white options.",
    stockStatus: "in_stock"
  },
  {
    id: "switch-101",
    code: "HT-SW-101",
    name: "Domestic tip switch",
    category: "Switches and sockets",
    price: null,
    image: "/products/tip-switch.jpg",
    images: ["/products/tip-switch.jpg", "/products/tip-switch-2.jpg", "/products/tip-switch-3.jpg"],
    variantLabel: "Colour",
    variants: [{ id: "white", label: "White", price: null }, { id: "ivory", label: "Ivory", price: null }, { id: "black", label: "Black", price: null }],
    highlights: ["Standard domestic wall fitting", "Smooth, positive switching action", "Fits common wall boxes"],
    description: "A practical domestic wall switch. Final brand, colour and specification to be confirmed.",
    stockStatus: "in_stock"
  },
  {
    id: "mcb-201",
    code: "HT-MCB-201",
    name: "Domestic MCB breaker",
    category: "Breakers and MCB boxes",
    price: null,
    image: "/products/mcb-breaker.jpg",
    images: ["/products/mcb-breaker.jpg", "/products/mcb-breaker-2.jpg", "/products/mcb-breaker-3.jpg"],
    variantLabel: "Rating",
    variants: [{ id: "16", label: "16 A", price: null }, { id: "32", label: "32 A", price: null }, { id: "63", label: "63 A", price: null }],
    highlights: ["DIN-rail mounting", "Overload and short-circuit protection", "Available in common ratings"],
    description: "Circuit protection for domestic installations. Ratings and brand options will be added from the owner catalogue.",
    stockStatus: "in_stock"
  },
  {
    id: "bulb-012",
    code: "HT-LB-012",
    name: "Energy-saving LED bulb",
    category: "Bulbs and tube lights",
    price: null,
    image: "/products/led-bulb.jpg",
    images: ["/products/led-bulb.jpg", "/products/led-bulb-2.jpg", "/products/led-bulb-3.jpg"],
    variantLabel: "Wattage",
    variants: [{ id: "9", label: "9 W", price: null }, { id: "12", label: "12 W", price: null }, { id: "18", label: "18 W", price: null }],
    highlights: ["Energy-saving LED", "E27 screw base", "Long-life, low heat output"],
    description: "Everyday LED lighting with wattage and colour-temperature options to be confirmed.",
    stockStatus: "in_stock"
  },
  {
    id: "wire-100",
    code: "HT-WR-100",
    name: "Domestic electrical wire",
    category: "Wires and cables",
    price: null,
    image: "/products/electrical-wire.jpg",
    description: "Domestic wiring supplied in multiple sizes and colours. Brand and roll lengths are placeholders.",
    stockStatus: "preorder"
  }
];
