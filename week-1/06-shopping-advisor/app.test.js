import test from "node:test";
import assert from "node:assert/strict";
import { fakeModel } from "@langchain/core/testing";
import { createApp } from "./app.js";
import { searchProduct, filterProducts, checkStock, bundleTotal } from "./catalogue.js";
import { filterTool } from "./tools.js";
import { post, ai, fakeSearch, toolResultsSeenBy } from "../shared/test-helpers.js";

const names = (result) => result.products.map((p) => p.name);

function setup(llm, result = { results: [{ url: "https://shop.example/asus", content: "INR 57,990" }] }) {
  const { search, queries } = fakeSearch(result);
  const app = createApp({ llm, searchTool: search });
  return { queries, send: (prompt) => post(app, "/shopping/chat", { prompt }) };
}

test("product search ignores case and spacing", () => {
  assert.equal(searchProduct(" macbook  AIR ").products[0].price, 90000);
  assert.equal(searchProduct("asus vivobook laptop").products[0].name, "ASUS Vivobook");
  assert.equal(searchProduct("iPhone").found, false);
});

test("maxPrice is inclusive and out-of-stock items are marked", () => {
  const result = filterProducts({ category: "laptop", maxPrice: 60000 });
  assert.deepEqual(names(result), ["Lenovo IdeaPad", "ASUS Vivobook", "Dell Inspiron"]);
  assert.equal(result.products.find((p) => p.name === "Dell Inspiron").inStock, false);
});

test("RAM is compared as a number and combined with price", () => {
  assert.deepEqual(names(filterProducts({ category: "Laptops", maxPrice: 60000, minRamGB: 16 })), ["ASUS Vivobook", "Dell Inspiron"]);
  assert.deepEqual(names(filterProducts({ category: "laptop", minRamGB: 32 })), []);
});

test("accessories have no RAM, so a RAM filter excludes them", () => {
  assert.equal(filterProducts({ category: "accessories" }).products.length, 2);
  assert.equal(filterProducts({ category: "accessories", minRamGB: 8 }).products.length, 0);
});

test("stock check", () => {
  assert.deepEqual(checkStock("Dell Inspiron").products, [{ name: "Dell Inspiron", stock: 0, inStock: false }]);
  assert.equal(checkStock("ThinkPad").found, false);
});

test("bonus: bundle total, quantities, budget and problems", () => {
  const ok = bundleTotal([{ productName: "ASUS Vivobook", quantity: 1 }, { productName: "Logitech Mouse", quantity: 2 }], 60000);
  assert.equal(ok.total, 58000);
  assert.equal(ok.withinBudget, true);
  assert.deepEqual(ok.problems, []);
  assert.match(bundleTotal([{ productName: "Dell Inspiron", quantity: 1 }]).problems[0], /stock/);
  const unknown = bundleTotal([{ productName: "iPhone", quantity: 1 }], 100);
  assert.match(unknown.problems[0], /not found/);
  assert.equal(unknown.withinBudget, undefined);
});

test("filter tool rejects negative budgets and zero RAM", async () => {
  await assert.rejects(filterTool.invoke({ category: "laptop", maxPrice: -1 }));
  await assert.rejects(filterTool.invoke({ category: "laptop", minRamGB: 0 }));
});

test("a store question uses the catalogue and not the web", async () => {
  const llm = fakeModel()
    .respondWithTools([{ name: "filter_products", args: { category: "laptop", maxPrice: 60000, minRamGB: 16 } }])
    .respond(ai("ASUS Vivobook"));
  const { send, queries } = setup(llm);
  assert.deepEqual(await send("16GB laptop within 60000?"), { status: 200, body: { response: "ASUS Vivobook" } });
  assert.deepEqual(names(toolResultsSeenBy(llm)[0]), ["ASUS Vivobook", "Dell Inspiron"]);
  assert.equal(queries.length, 0);
});

test("a market comparison combines both sources and drops invented links", async () => {
  const llm = fakeModel()
    .respondWithTools([
      { name: "search_product", args: { productName: "ASUS Vivobook" } },
      { name: "tavily_search", args: { query: "ASUS Vivobook 16GB price India" } },
    ])
    .respond(ai("Store: INR 55,000. Online: https://shop.example/asus and https://fake.example/deal"));
  const { send, queries } = setup(llm);
  const res = await send("Compare ASUS Vivobook with online prices");
  assert.equal(res.body.response, "Store: INR 55,000. Online: https://shop.example/asus and [unverified link removed]");
  assert.equal(queries.length, 1);
});

test("general questions need no tool", async () => {
  assert.equal((await setup(fakeModel().respond(ai("Software that manages hardware."))).send("What is an operating system?")).status, 200);
});

test("400 for a blank prompt, 502 for a provider failure", async () => {
  const unused = fakeModel();
  assert.equal((await setup(unused).send("")).status, 400);
  assert.equal(unused.callCount, 0);
  assert.equal((await setup(fakeModel().alwaysThrow(new Error("down"))).send("hi")).status, 502);
});
