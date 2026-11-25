import { tool } from "@langchain/core/tools";
import { z } from "zod";
import { CATEGORIES, bundleTotal, checkStock, filterProducts, searchProduct } from "./catalogue.js";

const productName = z.string().trim().min(1).describe("Product name, for example MacBook Air");
const store = (data) => JSON.stringify({ source: "our store", currency: "INR", ...data });

export const searchTool = tool(async (input) => store(searchProduct(input.productName)), {
  name: "search_product",
  description: "Look up one product in our store by name: price, RAM, category and stock.",
  schema: z.object({ productName }),
});

export const filterTool = tool(async (input) => store(filterProducts(input)), {
  name: "filter_products",
  description:
    "List our store's products in a category, optionally by maximum price (inclusive) and minimum RAM. Includes out-of-stock products, marked inStock: false.",
  schema: z.object({
    category: z.string().trim().min(1).describe(`Store category: ${CATEGORIES.join(" or ")}`),
    maxPrice: z.number().nonnegative().optional().describe("Maximum price in INR, inclusive"),
    minRamGB: z.number().positive().optional().describe("Minimum RAM in GB (laptops only)"),
  }),
});

export const stockTool = tool(async (input) => store(checkStock(input.productName)), {
  name: "check_stock",
  description: "Check whether a product is available in our store right now.",
  schema: z.object({ productName }),
});

export const bundleTool = tool(async ({ items, budget }) => store(bundleTotal(items, budget)), {
  name: "calculate_bundle_total",
  description: "Add up the price of several store products and compare it with a budget. Use it for any combined price.",
  schema: z.object({
    items: z.array(z.object({ productName, quantity: z.number().int().positive() })).min(1),
    budget: z.number().nonnegative().optional().describe("Budget in INR"),
  }),
});

export const storeTools = [searchTool, filterTool, stockTool, bundleTool];
