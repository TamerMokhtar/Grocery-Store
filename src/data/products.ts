import type { Category, Product } from '../types';

type Extras = { organic?: boolean; discount?: number; rating?: number; reviews?: number; stock?: number };

let seq = 0;
function p(
  name: string,
  category: Category,
  price: number,
  unit: string,
  emoji: string,
  description: string,
  extras: Extras = {},
): Product {
  seq += 1;
  return {
    id: `p${String(seq).padStart(3, '0')}`,
    name,
    category,
    price,
    unit,
    emoji,
    description,
    organic: extras.organic ?? false,
    discountPercent: extras.discount ?? 0,
    rating: extras.rating ?? 4.5,
    reviews: extras.reviews ?? 40 + seq * 7,
    stock: extras.stock ?? 25,
  };
}

/** Static seed data. In a real app this would live behind an HTTP API (see ProductRepository). */
export const products: Product[] = [
  // Fruits
  p('Organic Bananas', 'Fruits', 1.29, 'lb', '🍌', 'Naturally sweet, perfectly ripe bananas. Great for smoothies, oatmeal or a quick snack.', { organic: true, rating: 4.8 }),
  p('Red Apples', 'Fruits', 2.49, 'lb', '🍎', 'Crunchy, juicy and sweet-tart. Grown by family orchards and picked at peak ripeness.', { discount: 10, rating: 4.6 }),
  p('Strawberries', 'Fruits', 4.99, 'pack', '🍓', 'Plump, fragrant strawberries – a one-pound pack of summer in every bite.', { discount: 15, rating: 4.9, stock: 12 }),
  p('Hass Avocados', 'Fruits', 1.79, 'each', '🥑', 'Creamy, buttery avocados ready to eat. Perfect for toast, salads and guacamole.', { organic: true, rating: 4.7 }),
  p('Sweet Cherries', 'Fruits', 5.49, 'pack', '🍒', 'Plump, dark-red cherries with a burst of sweet-tart juiciness.', { organic: true, rating: 4.8, stock: 8 }),
  p('Golden Pineapple', 'Fruits', 3.99, 'each', '🍍', 'Tropical, ultra-sweet pineapple with a juicy golden centre.', { rating: 4.4 }),
  p('Seedless Grapes', 'Fruits', 3.49, 'lb', '🍇', 'Crisp, sweet and seedless – ideal for lunchboxes or a cheese board.', { discount: 20, rating: 4.5 }),
  // Vegetables
  p('Broccoli Crowns', 'Vegetables', 2.29, 'lb', '🥦', 'Tender green florets packed with vitamin C. Steam, roast or stir-fry.', { organic: true, rating: 4.5 }),
  p('Baby Carrots', 'Vegetables', 1.49, 'bag', '🥕', 'Sweet, crunchy and washed – no peeling required.', { rating: 4.6 }),
  p('Vine Tomatoes', 'Vegetables', 2.99, 'lb', '🍅', 'Juicy vine-ripened tomatoes with real tomato flavour.', { discount: 10, rating: 4.7 }),
  p('Sweet Corn', 'Vegetables', 0.99, 'each', '🌽', 'Freshly picked sweet corn on the cob. Grill it, boil it, butter it.', { rating: 4.3 }),
  p('Chili Peppers', 'Vegetables', 1.99, 'bag', '🌶️', 'Fiery red chili peppers to add a kick to curries, salsas and stir-fries.', { organic: true, rating: 4.4 }),
  // Dairy
  p('Whole Milk', 'Dairy', 3.49, 'gal', '🥛', 'Fresh, creamy whole milk from local farms. Vitamin D fortified.', { rating: 4.7 }),
  p('Sharp Cheddar', 'Dairy', 4.99, 'block', '🧀', 'Aged sharp cheddar with a rich, tangy bite. Slice, shred or snack.', { discount: 10, rating: 4.8 }),
  p('Free-range Eggs', 'Dairy', 3.99, 'dozen', '🥚', 'A dozen large free-range eggs from happy, pasture-raised hens.', { organic: true, rating: 4.9 }),
  p('Salted Butter', 'Dairy', 4.29, 'lb', '🧈', 'Slow-churned butter with a clean, creamy flavour.', { rating: 4.6 }),
  // Bakery
  p('Sourdough Loaf', 'Bakery', 4.49, 'loaf', '🍞', 'Slow-fermented sourdough with a crackly crust and chewy crumb.', { rating: 4.9 }),
  p('Butter Croissants', 'Bakery', 5.99, '4-pack', '🥐', 'Flaky, buttery croissants baked fresh every morning.', { discount: 15, rating: 4.8, stock: 10 }),
  p('Plain Bagels', 'Bakery', 3.99, '6-pack', '🥯', 'Chewy, golden bagels – toast them and add cream cheese.', { rating: 4.4 }),
  // Meat & Fish
  p('Chicken Breast', 'Meat & Fish', 7.99, 'lb', '🍗', 'Boneless, skinless chicken breast. Lean, versatile and high in protein.', { rating: 4.5 }),
  p('Atlantic Salmon', 'Meat & Fish', 12.99, 'lb', '🐟', 'Fresh salmon fillet rich in omega-3. Perfect pan-seared or baked.', { discount: 10, rating: 4.8, stock: 9 }),
  p('Ribeye Steak', 'Meat & Fish', 14.99, 'lb', '🥩', 'Well-marbled ribeye with deep, beefy flavour. Sear it hot and rest it well.', { rating: 4.9, stock: 6 }),
  p('Jumbo Shrimp', 'Meat & Fish', 9.99, 'lb', '🦐', 'Peeled and deveined jumbo shrimp, ready for the grill or the pan.', { rating: 4.5 }),
  // Beverages
  p('Orange Juice', 'Beverages', 3.99, 'carton', '🍊', 'Cold-pressed orange juice, no sugar added, never from concentrate.', { rating: 4.6 }),
  p('Green Tea', 'Beverages', 4.49, 'box', '🍵', 'Smooth, grassy green tea – 20 individually wrapped bags.', { organic: true, rating: 4.5 }),
  p('Sparkling Water', 'Beverages', 0.99, 'bottle', '💧', 'Crisp, bubbly and calorie-free. Naturally refreshing.', { rating: 4.3, stock: 60 }),
  p('Roasted Coffee Beans', 'Beverages', 9.99, 'bag', '☕', 'Medium-roast whole beans with notes of chocolate and caramel.', { discount: 20, rating: 4.8 }),
  // Snacks
  p('Dark Chocolate', 'Snacks', 3.49, 'bar', '🍫', '70% cocoa dark chocolate. Rich, smooth and not too sweet.', { rating: 4.7 }),
  p('Sea-salt Popcorn', 'Snacks', 2.49, 'bag', '🍿', 'Light and airy popcorn with a pinch of sea salt.', { rating: 4.2 }),
  p('Oat Cookies', 'Snacks', 3.99, 'box', '🍪', 'Chewy oat cookies made with real butter and a hint of cinnamon.', { discount: 10, rating: 4.5 }),
  // Pantry
  p('Tomato Passata', 'Pantry', 2.99, 'jar', '🥫', 'Smooth, sun-ripened tomato passata – the base of every great pasta sauce.', { organic: true, rating: 4.9 }),
  p('Spaghetti Pasta', 'Pantry', 1.99, 'box', '🍝', 'Classic durum wheat spaghetti that cooks up al dente.', { rating: 4.4, stock: 80 }),
  p('Wildflower Honey', 'Pantry', 6.49, 'jar', '🍯', 'Raw, unfiltered honey from local beekeepers.', { organic: true, rating: 4.8 }),
  p('Jasmine Rice', 'Pantry', 5.99, '2 lb', '🍚', 'Fragrant long-grain jasmine rice. Fluffy and aromatic.', { rating: 4.5 }),
];
