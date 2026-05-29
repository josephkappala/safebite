import type { Category, Chef, Dish, Order } from "@/lib/types";

export const categories: Category[] = [
  { id: "cat-all", name: "All meals", slug: "all" },
  { id: "cat-breakfast", name: "Breakfast", slug: "breakfast" },
  { id: "cat-lunch", name: "Lunch", slug: "lunch" },
  { id: "cat-dinner", name: "Dinner", slug: "dinner" },
  { id: "cat-snacks", name: "Snacks", slug: "snacks" },
  { id: "cat-healthy", name: "Healthy", slug: "healthy" }
];

export const chefs: Chef[] = [
  {
    id: "chef-meera",
    name: "Safe Plate Kitchen",
    location: "Indiranagar",
    avatarUrl: "https://images.unsplash.com/photo-1551836022-d5d88e9218df?auto=format&fit=crop&w=200&q=80",
    rating: 4.9,
    ordersCount: 1260,
    bio: "Ingredient-tagged North Indian meals with clear dairy, gluten, and spice information."
  },
  {
    id: "chef-arun",
    name: "Joseph's Home Foods",
    location: "Koramangala",
    avatarUrl: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=200&q=80",
    rating: 4.8,
    ordersCount: 870,
    bio: "Comfort food kitchen with nut, dairy, and egg visibility on every menu item."
  },
  {
    id: "chef-nisha",
    name: "Green Bowl House",
    location: "Jayanagar",
    avatarUrl: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=200&q=80",
    rating: 4.9,
    ordersCount: 1504,
    bio: "Health-conscious bowls, vegan options, millet breakfasts, and lighter spice profiles."
  }
];

const byCategory = Object.fromEntries(categories.map((category) => [category.slug, category]));
const byChef = Object.fromEntries(chefs.map((chef) => [chef.id, chef]));

export const dishes: Dish[] = [
  {
    id: "dish-1",
    name: "Gharwala Veg Thali",
    slug: "gharwala-veg-thali",
    description: "Two phulkas, seasonal sabzi, dal tadka, jeera rice, kachumber, and a small sweet.",
    imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=900&q=80",
    price: 219,
    rating: 4.9,
    prepMinutes: 28,
    spiceLevel: "medium",
    spiceLevels: ["mild", "medium", "hot"],
    calories: 620,
    tags: ["Vegetarian", "Jain option available", "Contains dairy", "Contains gluten"],
    ingredients: [
      "Wheat phulka",
      "Yellow dal",
      "Seasonal vegetables",
      "Basmati rice",
      "Ghee",
      "Cumin",
      "Green chilli",
      "Kachumber",
      "Homemade pickle"
    ],
    allergens: ["Dairy", "Gluten"],
    possibleAllergens: ["Mustard", "Sesame"],
    dietaryTags: ["Vegetarian", "Jain option available"],
    removableIngredients: ["Ghee", "Green chilli", "Homemade pickle", "Kachumber"],
    healthNotes: ["Can be made mild", "Jain variant removes onion/garlic-style masala"],
    ingredientDataStatus: "complete",
    variants: [
      {
        id: "variant-standard",
        name: "Standard thali",
        description: "Regular recipe with ghee tadka.",
        priceDelta: 0,
        dietaryTags: ["Vegetarian"]
      },
      {
        id: "variant-jain",
        name: "Jain thali",
        description: "No onion, garlic, or root-heavy masala.",
        priceDelta: 20,
        dietaryTags: ["Vegetarian", "Jain option available"]
      },
      {
        id: "variant-vegan",
        name: "Vegan thali",
        description: "No ghee or dairy sides.",
        priceDelta: 10,
        dietaryTags: ["Vegan option available"]
      }
    ],
    addons: [
      { id: "addon-paneer", name: "Extra paneer", price: 49, allergens: ["Dairy"], dietaryTags: ["Vegetarian", "High protein"] },
      { id: "addon-veg", name: "Extra vegetables", price: 35, allergens: [], dietaryTags: ["Vegetarian", "Vegan option available"] },
      { id: "addon-sauce", name: "Mint sauce", price: 20, allergens: ["Dairy"], dietaryTags: ["Vegetarian"] }
    ],
    category: byCategory.lunch,
    chef: byChef["chef-meera"]
  },
  {
    id: "dish-2",
    name: "Coastal Chicken Biryani",
    slug: "coastal-chicken-biryani",
    description: "Fragrant rice layered with slow-cooked chicken, mint, fried onions, and cooling raita.",
    imageUrl: "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=900&q=80",
    price: 289,
    rating: 4.8,
    prepMinutes: 34,
    spiceLevel: "hot",
    spiceLevels: ["medium", "hot"],
    calories: 760,
    tags: ["Protein rich", "Contains dairy", "Contains nuts"],
    ingredients: [
      "Chicken",
      "Basmati rice",
      "Mint",
      "Whole spices",
      "Curd",
      "Fried onions",
      "Green chilli",
      "Cashew",
      "Ghee"
    ],
    allergens: ["Dairy", "Tree nuts"],
    possibleAllergens: ["Gluten"],
    dietaryTags: ["High protein"],
    removableIngredients: ["Curd", "Cashew", "Green chilli", "Fried onions", "Ghee"],
    healthNotes: ["Nut garnish can be removed", "Not suitable for strict dairy allergy without kitchen confirmation"],
    ingredientDataStatus: "complete",
    variants: [
      {
        id: "variant-regular",
        name: "Regular biryani",
        description: "Classic chicken biryani with curd marinade.",
        priceDelta: 0,
        dietaryTags: ["High protein"]
      },
      {
        id: "variant-boneless",
        name: "Boneless chicken",
        description: "Boneless chicken pieces for easier eating.",
        priceDelta: 45,
        dietaryTags: ["High protein"]
      }
    ],
    addons: [
      { id: "addon-egg", name: "Boiled egg", price: 30, allergens: ["Egg"], dietaryTags: ["High protein"] },
      { id: "addon-raita", name: "Raita", price: 25, allergens: ["Dairy"], dietaryTags: [] },
      { id: "addon-salan", name: "Extra salan", price: 25, allergens: ["Peanuts", "Sesame"], dietaryTags: [] }
    ],
    category: byCategory.dinner,
    chef: byChef["chef-arun"]
  },
  {
    id: "dish-3",
    name: "Millet Masala Dosa",
    slug: "millet-masala-dosa",
    description: "Crisp millet dosa with potato masala, coconut chutney, tomato chutney, and sambar.",
    imageUrl: "https://images.unsplash.com/photo-1668236543090-82eba5ee5976?auto=format&fit=crop&w=900&q=80",
    price: 169,
    rating: 4.7,
    prepMinutes: 22,
    spiceLevel: "medium",
    spiceLevels: ["mild", "medium"],
    calories: 430,
    tags: ["Vegetarian", "Gluten conscious", "Contains dairy"],
    ingredients: [
      "Millet batter",
      "Potato",
      "Curry leaves",
      "Coconut",
      "Lentils",
      "Mustard seeds",
      "Ghee",
      "Green chilli",
      "Tomato chutney"
    ],
    allergens: ["Dairy"],
    possibleAllergens: ["Mustard"],
    dietaryTags: ["Vegetarian", "Gluten conscious"],
    removableIngredients: ["Ghee", "Green chilli", "Tomato chutney"],
    healthNotes: ["Millet batter is gluten conscious", "Ask kitchen to avoid ghee for dairy-free preference"],
    ingredientDataStatus: "complete",
    variants: [
      {
        id: "variant-plain",
        name: "Plain dosa",
        description: "No potato masala filling.",
        priceDelta: -20,
        dietaryTags: ["Vegetarian", "Gluten conscious"]
      },
      {
        id: "variant-vegan",
        name: "Vegan dosa",
        description: "No ghee on the pan.",
        priceDelta: 0,
        dietaryTags: ["Vegan option available", "Gluten conscious"]
      }
    ],
    addons: [
      { id: "addon-extra-sambar", name: "Extra sambar", price: 25, allergens: [], dietaryTags: ["Vegetarian", "Vegan option available"] },
      { id: "addon-cheese", name: "Cheese", price: 40, allergens: ["Dairy"], dietaryTags: ["Vegetarian"] }
    ],
    category: byCategory.breakfast,
    chef: byChef["chef-nisha"]
  },
  {
    id: "dish-4",
    name: "Paneer Tikka Wrap",
    slug: "paneer-tikka-wrap",
    description: "Smoky paneer tikka, crunchy onions, mint chutney, and soft roomali-style wrap.",
    imageUrl: "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80",
    price: 189,
    rating: 4.8,
    prepMinutes: 20,
    spiceLevel: "medium",
    spiceLevels: ["mild", "medium", "hot"],
    calories: 520,
    tags: ["Vegetarian", "Contains dairy", "Contains gluten"],
    ingredients: [
      "Paneer",
      "Onion",
      "Capsicum",
      "Mint chutney",
      "Whole wheat wrap",
      "Curd marinade",
      "Tikka spices",
      "Cabbage",
      "Lemon"
    ],
    allergens: ["Dairy", "Gluten"],
    possibleAllergens: ["Soy"],
    dietaryTags: ["Vegetarian", "High protein"],
    removableIngredients: ["Onion", "Mint chutney", "Curd marinade", "Cabbage", "Lemon"],
    healthNotes: ["Onion can be removed", "Cheese add-on increases dairy risk"],
    ingredientDataStatus: "complete",
    variants: [
      {
        id: "variant-wrap",
        name: "Whole wheat wrap",
        description: "Standard wrap.",
        priceDelta: 0,
        dietaryTags: ["Vegetarian"]
      },
      {
        id: "variant-bowl",
        name: "No-wrap bowl",
        description: "Paneer and vegetables served without wheat wrap.",
        priceDelta: 20,
        dietaryTags: ["Vegetarian", "Gluten conscious"]
      }
    ],
    addons: [
      { id: "addon-cheese", name: "Cheese", price: 35, allergens: ["Dairy"], dietaryTags: ["Vegetarian"] },
      { id: "addon-extra-paneer", name: "Extra paneer", price: 55, allergens: ["Dairy"], dietaryTags: ["Vegetarian", "High protein"] },
      { id: "addon-sauce", name: "Peri peri sauce", price: 20, allergens: ["Soy"], dietaryTags: ["Vegetarian"] }
    ],
    category: byCategory.snacks,
    chef: byChef["chef-meera"]
  },
  {
    id: "dish-5",
    name: "Rainbow Protein Bowl",
    slug: "rainbow-protein-bowl",
    description: "Brown rice, chana, roasted vegetables, greens, pickled onion, and lemon tahini drizzle.",
    imageUrl: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=900&q=80",
    price: 249,
    rating: 4.9,
    prepMinutes: 18,
    spiceLevel: "mild",
    spiceLevels: ["mild", "medium"],
    calories: 540,
    tags: ["Healthy", "High fiber", "Vegan option available", "Contains sesame"],
    ingredients: [
      "Brown rice",
      "Chana",
      "Greens",
      "Roasted carrots",
      "Tahini",
      "Sesame",
      "Pickled onion",
      "Cucumber",
      "Lemon dressing"
    ],
    allergens: ["Sesame"],
    possibleAllergens: ["Tree nuts"],
    dietaryTags: ["Vegan option available", "High fiber", "Gluten conscious"],
    removableIngredients: ["Tahini", "Sesame", "Pickled onion", "Lemon dressing"],
    healthNotes: ["Tahini contains sesame", "Good fit for plant-forward preference if sesame is safe"],
    ingredientDataStatus: "complete",
    variants: [
      {
        id: "variant-vegan",
        name: "Vegan bowl",
        description: "Plant-forward bowl with tahini dressing.",
        priceDelta: 0,
        dietaryTags: ["Vegan option available"]
      },
      {
        id: "variant-high-protein",
        name: "High-protein bowl",
        description: "Extra chana and greens.",
        priceDelta: 35,
        dietaryTags: ["High protein", "Vegan option available"]
      }
    ],
    addons: [
      { id: "addon-egg", name: "Boiled egg", price: 30, allergens: ["Egg"], dietaryTags: ["High protein"] },
      { id: "addon-vegetables", name: "Extra vegetables", price: 35, allergens: [], dietaryTags: ["Vegan option available"] },
      { id: "addon-sauce", name: "Extra tahini sauce", price: 25, allergens: ["Sesame"], dietaryTags: ["Vegan option available"] }
    ],
    category: byCategory.healthy,
    chef: byChef["chef-nisha"]
  },
  {
    id: "dish-6",
    name: "Methi Thepla Breakfast Box",
    slug: "methi-thepla-breakfast-box",
    description: "Soft methi theplas packed with curd, pickle, and jaggery peanuts for a clean start.",
    imageUrl: "https://images.unsplash.com/photo-1505253716362-afaea1d3d1af?auto=format&fit=crop&w=900&q=80",
    price: 149,
    rating: 4.6,
    prepMinutes: 16,
    spiceLevel: "mild",
    spiceLevels: ["mild", "medium"],
    calories: 390,
    tags: ["Vegetarian", "Contains nuts", "Contains dairy", "Contains gluten"],
    ingredients: [
      "Whole wheat",
      "Fresh methi",
      "Curd",
      "Pickle",
      "Peanuts",
      "Sesame",
      "Jaggery",
      "Green chilli",
      "Ghee"
    ],
    allergens: ["Peanuts", "Dairy", "Gluten", "Sesame"],
    possibleAllergens: [],
    dietaryTags: ["Vegetarian"],
    removableIngredients: ["Curd", "Pickle", "Peanuts", "Sesame", "Green chilli", "Ghee"],
    healthNotes: ["Peanut side can be removed", "Not recommended for peanut allergy unless kitchen confirms no cross-contact"],
    ingredientDataStatus: "complete",
    variants: [
      {
        id: "variant-standard",
        name: "Standard box",
        description: "Thepla with curd, pickle, and peanut side.",
        priceDelta: 0,
        dietaryTags: ["Vegetarian"]
      },
      {
        id: "variant-no-peanut",
        name: "No peanut side",
        description: "Peanut side removed and replaced with fruit.",
        priceDelta: 10,
        dietaryTags: ["Vegetarian"]
      }
    ],
    addons: [
      { id: "addon-curd", name: "Extra curd", price: 20, allergens: ["Dairy"], dietaryTags: ["Vegetarian"] },
      { id: "addon-cheese", name: "Cheese", price: 35, allergens: ["Dairy"], dietaryTags: ["Vegetarian"] },
      { id: "addon-vegetables", name: "Fresh vegetables", price: 30, allergens: [], dietaryTags: ["Vegetarian", "Vegan option available"] }
    ],
    category: byCategory.breakfast,
    chef: byChef["chef-meera"]
  }
];

export const testimonials = [
  {
    quote: "I can see every ingredient, remove what worries me, and save the note before it reaches the cart.",
    name: "Ananya R.",
    meta: "Avoids dairy and peanuts"
  },
  {
    quote: "The High Risk badge makes the problem obvious before I customize a dish for my family.",
    name: "Rohit M.",
    meta: "Health-conscious buyer"
  }
];

export const demoOrders: Order[] = [
  {
    id: "demo-order-1028",
    status: "preparing",
    customerName: "Demo Customer",
    customerPhone: "+91 98765 43210",
    deliveryAddress: "Confirm dairy-free prep and avoid peanut cross-contact.",
    subtotal: 508,
    deliveryFee: 0,
    total: 508,
    notes: "Mild spice and no ghee.",
    estimatedDeliveryAt: new Date(Date.now() + 32 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    items: [
      {
        id: "demo-item-1",
        dishName: "Gharwala Veg Thali",
        quantity: 1,
        unitPrice: 219
      },
      {
        id: "demo-item-2",
        dishName: "Coastal Chicken Biryani",
        quantity: 1,
        unitPrice: 289
      }
    ]
  }
];
