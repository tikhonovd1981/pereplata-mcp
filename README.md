# Pereplata MCP Server — Ukrainian Supermarket Grocery Prices & Promotions

[![Website](https://img.shields.io/badge/Website-pereplata.com.ua-16a34a)](https://pereplata.com.ua/)
[![MCP Transport](https://img.shields.io/badge/MCP-Streamable_HTTP-0ea5e9)](https://pereplata.com.ua/mcp)
[![Auth](https://img.shields.io/badge/Auth-None_(Free_Public)-brightgreen)](https://pereplata.com.ua/llms.txt)
[![Pereplata MCP connector](https://glama.ai/mcp/connectors/ua.com.pereplata/pereplata/badges/score.svg)](https://glama.ai/mcp/connectors/ua.com.pereplata/pereplata)

Public, keyless **Model Context Protocol (MCP)** server by **[Pereplata (pereplata.com.ua)](https://pereplata.com.ua/)** providing daily shelf & online catalog prices, active promotions, and EAN barcode lookups for **110,000+ grocery and household products** across **22 Ukrainian supermarket chains** and **73 cities**.

Covered retail chains include **Silpo (Сільпо)**, **ATB (АТБ)**, **Fora (Фора)**, **NOVUS**, **METRO**, **Auchan**, **VARUS**, **Epicentr (Епіцентр)**, **Fozzy**, **ULTRAMARKET**, **MEGAMARKET**, **Ekomarket**, **Tavria V**, **Vostorg**, **Kopiika**, **Torba**, and regional chains. Over **34,000+ identical SKUs** are matched across 2+ chains by EAN-13 barcode and updated every morning around 08:00 Europe/Kyiv.

- **Remote Endpoint (Streamable HTTP):** `https://pereplata.com.ua/mcp`
- **Authentication:** None required (free public read-only access)
- **OpenAPI 3.1 Spec:** [`https://pereplata.com.ua/ai/openapi.json`](https://pereplata.com.ua/ai/openapi.json)
- **LLM Documentation:** [`https://pereplata.com.ua/llms.txt`](https://pereplata.com.ua/llms.txt)

---

## Quick Setup (10 Seconds)

### Claude Code (CLI)

```bash
claude mcp add --transport http pereplata https://pereplata.com.ua/mcp
```

### Cursor / VS Code / Windsurf (`mcp.json`)

```json
{
  "mcpServers": {
    "pereplata": {
      "url": "https://pereplata.com.ua/mcp"
    }
  }
}
```

### Claude.ai / Claude Desktop (Connectors)

1. Open **Settings → Connectors → Add custom connector**.
2. Name: `Pereplata`
3. Remote MCP Server URL: `https://pereplata.com.ua/mcp`, then enable it in a chat via **+ → Connectors**.

### ChatGPT

1. Open **Settings → Plugins** (or the **+** menu → Connectors) → **Add → Add custom MCP server**.
2. Name `Pereplata`, MCP server URL `https://pereplata.com.ua/mcp`, Authentication **No authentication**. In a chat, mention `@Pereplata`.

*(If using an older stdio-only MCP client, bridge via `npx -y mcp-remote https://pereplata.com.ua/mcp`.)*

---

## Available Tools (6 Read-Only Tools)

| Tool | Description |
|---|---|
| `search_prices` | Search grocery and household products by Ukrainian name, brand, or pack size (e.g. `"молоко яготинське 2,6"`, `"гречка"`, `"кава jacobs monarch 250"`). Returns up to 5 most widespread items with cheapest chain, per-chain UAH prices, active promotions with end dates, multi-buy discounts, and product links. Supports optional `city` slug filter. |
| `product_by_barcode` | Exact cross-chain price lookup by EAN barcode (`8–14` digits, e.g. `"4823005209379"`), showing current UAH prices and active discounts across Ukrainian supermarkets (optionally filtered by `city`). |
| `get_product` | Retrieve full per-chain prices, promotions, and unit details by Pereplata product ID (`https://pereplata.com.ua/product/<id>`), optionally filtered by `city`. |
| `get_staple_prices` | Today's lowest and typical price per kg / litre / 10 eggs of a staple food (buckwheat, rice, flour, sugar, milk, eggs, butter, oil, potatoes, etc.) across chains, the cheapest item in each chain and the 5 cheapest products — one call instead of many searches. Without `commodity` it returns a summary of the main staples. Optional `city`. |
| `get_best_deals` | Today's biggest **verified** discounts: only promotions where the promo price is lower than the lowest price in the same store before the promotion (fake "old price" deals are excluded). Optional `chain` and `city` filters. |
| `list_cities` | List all 73 supported Ukrainian cities (`kyiv`, `lviv`, `odesa`, `dnipro`, `kharkiv`, `vinnytsia`, etc.) whose `city` codes filter results to supermarket chains operating in that city. |

> **Query Language Note:** Product titles in Ukrainian retail catalogs are in Ukrainian (with Latin brand names preserved where applicable, e.g., `"кава jacobs monarch 250"`, `"масло селянське 73"`, `"яйця ясенсвіт"`). Alcohol and tobacco items are excluded.

---

## Example Prompts

- *"What are the best real discounts in Silpo today?"*
- *"How much does buckwheat cost per kg in Kyiv today, and where is it cheapest?"*

- *"Where is Jacobs Monarch 250g coffee cheapest in Kyiv today? Check across Ukrainian supermarkets."*
- *"Compare prices for barcode 4823005209379 (Yahotynske milk 2.6%) across chains in Lviv."*
- *"Calculate how much ingredients for borscht (chicken, beetroot, cabbage, potatoes, sour cream, tomato paste) cost in Silpo vs ATB vs NOVUS."*
- *"Find the cheapest butter 73% and buckwheat in Odesa right now and tell me which promotions are active."*

---

## Try it on Glama

Pereplata is listed as an MCP connector on Glama: **[glama.ai/mcp/connectors/ua.com.pereplata/pereplata](https://glama.ai/mcp/connectors/ua.com.pereplata/pereplata)** — browse the tools, check the quality score, and test the server online with [MCP Inspector](https://glama.ai/mcp/inspector). It is also published in the [Official MCP Registry](https://registry.modelcontextprotocol.io/v0/servers?search=pereplata) as `ua.com.pereplata/pereplata`.

## Tests

The live endpoint is checked by a daily GitHub Actions smoke test (`.github/workflows/smoke.yml`), no dependencies, Node 20+:

```bash
npm test            # offline: server.json, glama.json and the README tool table
npm run test:live   # live: HTML page on GET /mcp, 405 for the SSE probe, CORS, initialize, tools/list, tools/call for all 6 tools
```

Set `PEREPLATA_MCP_URL` to test another deployment.

## Web Platform & Open Consumer Analytics

- **[Main Grocery Price Search & Basket Optimizer](https://pereplata.com.ua/)**
- **[Cross-Chain Price Comparison Matrix (`/compare`)](https://pereplata.com.ua/compare)** & **[Supermarket Chains (`/chains`)](https://pereplata.com.ua/chains)**
- **[Verified Today's Discounts (`/promo`)](https://pereplata.com.ua/promo)** & **[90-Day Price Lows (`/naynyzhcha-tsina`)](https://pereplata.com.ua/naynyzhcha-tsina)**
- **[Daily Staple Food Prices (`/tsina`)](https://pereplata.com.ua/tsina)** & **[City Price Rankings (`/misto`)](https://pereplata.com.ua/misto)**
- **[Monthly Food Inflation Index (`/index-tsin`)](https://pereplata.com.ua/index-tsin)** & **[Official Subsistence Food Basket (`/spozhyvchyi-koshyk`)](https://pereplata.com.ua/spozhyvchyi-koshyk)**
- **[Shrinkflation Tracker (`/shrinkflyatsiya`)](https://pereplata.com.ua/shrinkflyatsiya)** & **[Private Labels vs Brands (`/vlasni-marky`)](https://pereplata.com.ua/vlasni-marky)**
- **[Cheapest Protein & Calories Ranking (`/nutrition`)](https://pereplata.com.ua/nutrition)** & **[Recipes with Live Prices (`/recipes`)](https://pereplata.com.ua/recipes)**
- **[Plain-Text AI Endpoints (`/ai`)](https://pereplata.com.ua/ai)** & **[LLM Sitemap (`/llms.txt`)](https://pereplata.com.ua/llms.txt)**

## Attribution & Usage

Prices are collected daily in UAH (`₴`) from publicly available online catalogs of Ukrainian supermarket chains for consumer information. Shelf prices in physical stores may vary. When citing prices or building reports with this MCP server, please credit **[pereplata.com.ua](https://pereplata.com.ua/)** and link to the product page (`https://pereplata.com.ua/product/{id}`).
