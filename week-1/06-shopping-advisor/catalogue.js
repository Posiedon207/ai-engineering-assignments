// Fictional catalogue from the assignment. Prices are in INR.
const products = [
  { id: 1, name: "Lenovo IdeaPad", category: "laptop", price: 45000, stock: 8, ram: "8GB" },
  { id: 2, name: "ASUS Vivobook", category: "laptop", price: 55000, stock: 5, ram: "16GB" },
  { id: 3, name: "MacBook Air", category: "laptop", price: 90000, stock: 3, ram: "16GB" },
  { id: 4, name: "Dell Inspiron", category: "laptop", price: 60000, stock: 0, ram: "16GB" },
  { id: 5, name: "Logitech Mouse", category: "accessories", price: 1500, stock: 20 },
  { id: 6, name: "Mechanical Keyboard", category: "accessories", price: 3500, stock: 12 },
];

export const CATEGORIES = [...new Set(products.map((p) => p.category))];

const normalise = (text) => text.toLowerCase().replace(/[^a-z0-9]/g, "");
const singular = (text) => normalise(text).replace(/s$/, "");
const withStock = (product) => ({ ...product, inStock: product.stock > 0 });

// "vivobook" and "ASUS Vivobook laptop" should both find "ASUS Vivobook".
function matchByName(productName) {
  const wanted = normalise(productName);
  if (!wanted) return [];
  return products.filter((p) => normalise(p.name).includes(wanted) || wanted.includes(normalise(p.name)));
}

export function searchProduct(productName) {
  const matches = matchByName(productName);
  return { found: matches.length > 0, products: matches.map(withStock) };
}

export function checkStock(productName) {
  const matches = matchByName(productName).map(withStock);
  return { found: matches.length > 0, products: matches.map(({ name, stock, inStock }) => ({ name, stock, inStock })) };
}

export function filterProducts({ category, maxPrice = Infinity, minRamGB }) {
  const matches = products.filter(
    (p) =>
      singular(p.category) === singular(category) &&
      p.price <= maxPrice &&
      // parseInt("16GB") is 16. A product without RAM gives NaN, which never passes the comparison.
      (minRamGB === undefined || parseInt(p.ram, 10) >= minRamGB),
  );
  return { found: matches.length > 0, availableCategories: CATEGORIES, products: matches.map(withStock) };
}

export function bundleTotal(items, budget) {
  const problems = [];
  const lines = [];
  for (const { productName, quantity } of items) {
    const matches = matchByName(productName);
    if (matches.length !== 1) {
      problems.push(matches.length ? `"${productName}" matches several products` : `"${productName}" was not found`);
      continue;
    }
    const [{ name, price, stock }] = matches;
    if (stock < quantity) problems.push(`${name}: only ${stock} in stock`);
    lines.push({ name, quantity, unitPrice: price, subtotal: price * quantity });
  }
  // A partial total would look like a real one, so only give it when every item was identified.
  if (lines.length < items.length) return { problems, lines };
  const total = lines.reduce((sum, line) => sum + line.subtotal, 0);
  return { problems, lines, total, ...(budget !== undefined && { budget, withinBudget: total <= budget }) };
}
