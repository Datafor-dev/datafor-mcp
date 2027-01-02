<p align="center">
  <a href="https://datafor.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/datafor-logo-on-dark.svg">
      <img src="./assets/datafor-logo.svg" alt="datafor.dev" height="56">
    </picture>
  </a>
</p>

<h3 align="center">Clean web data back.</h3>

<p align="center">
  datafor.dev gives AI agents clean data back from the web: fixed JSON fields from tested code, with no page noise and no model guessing.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/datafor-mcp"><img src="https://img.shields.io/npm/v/datafor-mcp?color=1d6fa5&label=npm" alt="npm"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-1d6fa5" alt="MIT license"></a>
  <a href="https://datafor.dev/docs/mcp"><img src="https://img.shields.io/badge/docs-datafor.dev-0a1730" alt="Docs"></a>
  <a href="https://app.datafor.dev"><img src="https://img.shields.io/badge/free%20plan-no%20card-2ea44f" alt="Free plan"></a>
</p>

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-datafor-dev-datafor-mcp-e242c11c/badge.svg)](https://www.tensorblock.co/mcp/servers/github-datafor-dev-datafor-mcp-e242c11c)

---

The official [datafor.dev](https://datafor.dev) MCP server. Web data API & MCP server for AI agents: thousands of ready-made scrapers, any URL as clean Markdown, search results and keyword data behind one API key. Up to 59x fewer tokens than sending the page to an LLM, and the same record every time. This server gives Claude, Cursor and any MCP client those tools, so you can ask in plain language and get clean data back.

## What you can ask

| If you are… | Ask your assistant | datafor.dev tools it uses |
|---|---|---|
| **An SEO analyst** | "Who ranks top 10 for *running shoes* in Germany, and which shopping ads show?" · "Expand *protein powder* into the long tail people type in the UK." | `google_serp`, `google_keyword_suggestor` |
| **A digital marketer** | "Read these five competitor landing pages and compare their offers and claims." · "Which topics around *meal prep* have real search volume?" | `url_scraper`, `google_keyword_suggestor`, `google_ads_keyword_planner` |
| **An analyst who needs data from any site** | "Get every product on this category page with name, price and stock." · "Pull the spec table from these product pages." | `url_scraper` with `extract_fields` or `extract_schema` |
| **A marketplace seller** (Amazon, Trendyol) | "Who else sells this product on Trendyol, and who is cheapest?" · "Search Amazon.de for *standing desk*: prices, ratings, is Amazon the seller?" | `trendyol_product_detail`, `trendyol_search`, `trendyol_store_products`, `amazon_search` |
| **A Google Ads advertiser** | "Monthly volume, competition and CPC range for these 20 keywords in the US." · "Who shows shopping ads for *wireless earbuds*?" | `google_ads_keyword_planner`, `google_serp` |
| **Tracking competitors' products** | "List everything this Shopify store sells, with sizes, prices and stock." · "What did Massimo Dutti add as new arrivals in Spain?" | `shopify_products`, `inditex_products`, `trendyol_store_products` |

Ask *"What can datafor.dev do?"* and the assistant answers in plain language with examples (the free `what_can_datafor_do` tool).

## Connect

### Option 1: remote server (recommended, no key)

If your client supports remote MCP servers, connect the hosted endpoint and sign in with your datafor.dev account. Nothing to install.

```
https://mcp.datafor.dev/mcp
```

Claude Code:

```bash
claude mcp add --transport http --scope user datafor https://mcp.datafor.dev/mcp
```

Claude.ai and Claude Desktop: **Settings → Connectors → Add custom connector**, paste the URL above. Step-by-step guides for Cursor, VS Code, Windsurf, Codex, Gemini CLI and ChatGPT: [datafor.dev/docs/mcp](https://datafor.dev/docs/mcp).

### Option 2: local server with an API key (this package)

For clients that run a command, CI jobs and agents without a browser sign-in. Create a key at [app.datafor.dev/api-keys](https://app.datafor.dev/api-keys) (the free plan needs no card).

**Claude Desktop** (`claude_desktop_config.json`), **Cursor** (`~/.cursor/mcp.json`), **Windsurf** and most other clients:

```json
{
  "mcpServers": {
    "datafor": {
      "command": "npx",
      "args": ["-y", "datafor-mcp"],
      "env": { "DATAFOR_API_KEY": "sk_your_key" }
    }
  }
}
```

**Claude Code:**

```bash
claude mcp add datafor --env DATAFOR_API_KEY=sk_your_key -- npx -y datafor-mcp
```

**VS Code** (`.vscode/mcp.json`):

```json
{
  "servers": {
    "datafor": {
      "type": "stdio",
      "command": "npx",
      "args": ["-y", "datafor-mcp"],
      "env": { "DATAFOR_API_KEY": "sk_your_key" }
    }
  }
}
```

**Docker:**

```bash
docker build -t datafor-mcp . && docker run -i --rm -e DATAFOR_API_KEY=sk_your_key datafor-mcp
```

Requires Node.js 20 or newer.

## Tools

| Tool | What it returns | Credits |
|---|---|---|
| `google_serp` | Live Google results: organic ranking, shopping ads and product cards with prices, by country (up to 3 pages) | 5 per results page |
| `google_keyword_suggestor` | Keyword ideas from Google autocomplete, one or two levels deep | 5 per lookup |
| `google_ads_keyword_planner` | Keyword Planner data without an Ads account: monthly volume, competition, CPC bids, 12-month trend | 5 per request |
| `url_scraper` | Any public page as JSON with only the fields you name (`extract_fields`, `extract_schema`, `extract_prompt`), its own structured data, Markdown without menus and footers, HTML, links, images or a screenshot; from a chosen country or as a phone | 1 per page; JSON extraction +4 per 60,000 characters of page text |
| `amazon_search` | Amazon search in 23 marketplaces: prices, ratings, and whether Amazon or another seller sells it | 1 per page |
| `trendyol_search` | Trendyol search: price, brand, rating and seller of every listing | 1 per page |
| `trendyol_store_products` | Everything a Trendyol store sells, best sellers first | 1 per page |
| `trendyol_product_detail` | One product's price at every Trendyol seller | 1 per product |
| `trendyol_reviews`, `amazon_product_detail` | Product reviews on Trendyol; one Amazon product with price, stock, rating breakdown and details | 1 per request |
| `shopify_products` | Any Shopify store's catalog: products, variants, prices, stock, new arrivals | 1 per 250 products |
| `inditex_products` | Bershka, Pull&Bear, Stradivarius, Massimo Dutti, Oysho and Lefties by country | 1 per 100 products |
| `mango_products` | Mango in 82 countries: categories, products with colours, sizes and prices | 1 per request |
| `akinon_products`, `ticimax_products`, `hybris_products`, `magento_products` | Stores on these platforms: Koton, Lacoste, English Home, Koçtaş, Penti, Rossmann and more | 1 per request |
| `brand_store_products`, `gulf_store_products` | Single-brand stores such as DeFacto, Levi's and Jarir (five Gulf countries); Sharaf DG, Xcite and Safat Home | 1 per request |
| `migros_products`, `sok_products`, `hepsiburada` | Grocery and marketplace catalogs in Turkey: search, categories, product detail | 1 per request (`hepsiburada` 10 with `residential`) |
| `idefix` | Idefix: search, category, brand, seller and campaign products, product detail, every seller's offer, stock, 30-day price history, reviews, questions, all product URLs | 1 per request; product detail, seller offers and price history 2 |
| `n11` | N11: search, category and store products, product detail, the sellers a product page shows, stock per size and color, seller profiles | 1 per request |
| `pazarama` | Pazarama: category, brand and store products, product detail, stock, every category and product URL | 1 per request; the category list 2 |
| `mediamarkt` | MediaMarkt Turkey: category products, product detail, stock and delivery dates, marketplace sellers, reviews, every product URL | 1 per request |
| `akakce` | Akakçe price comparison and retailer brochures | 10 per request (residential IPs) |
| `booking` | Booking.com in every country: hotel search with prices for your dates, one hotel's price and price calendar, reviews, room types, every hotel of a country | 1 per request (finding a hotel by its URL adds 1) |
| `dominos_tr`, `trendyol_go_food`, `yemeksepeti` | Restaurants near a location, menus, reviews and campaigns | 1 per request |
| `linkedin_jobs`, `linkedin_job_detail`, `linkedin_company`, `linkedin_post` | Job search, a job's full text, a company page, a public post | 1 per request |
| `car_prices`, `vehicle_listings` | New-car price lists by brand and country; used-car ads in Qatar and Kuwait | 1 per request |
| `ev_stations` | EV charging stations, live availability and tariffs by operator | 1 per request |
| `what_can_datafor_do` | A plain-language overview of everything above | free |
| `get_balance` | Your credit balance | free |
| `get_run` | A past run's result by id | free |

Search and URL tools take a list too (`queries`, `urls`, `products`), so one call can cover several keywords or pages. Each tool's description in your client states its exact price.

## Credits and approvals

- Only requests that return data are billed. Failed requests are refunded automatically.
- Ordinary calls run without a question, so scheduled jobs keep working. datafor.dev asks only before a large call (over 250 credits by default): clients that can show forms get a confirmation with the cost and your balance; elsewhere the assistant asks you in the chat first. You can change or turn off the threshold per key at [app.datafor.dev/api-keys](https://app.datafor.dev/api-keys).
- Free plan: 1,000 credits at sign-up, then 150 every month, no credit card. Paid plans start at $20/month for 15,000 credits. [Pricing](https://datafor.dev/pricing)

## Beyond these tools

The MCP tools cover the most-used scrapers. The full catalog has **thousands of APIs** for brands and countries around the world (fashion, retail, e-commerce, travel, automotive, EV charging, grocery); live ones run today through the REST API, and the rest are on the roadmap and built on request. Browse them at [datafor.dev/catalogs](https://datafor.dev/catalogs) or in [datafor-dev/catalogs](https://github.com/datafor-dev/catalogs).

The [Logo API](https://datafor.dev/products/logo-api) returns any company's logo from its domain or name, ready for an `<img>` tag, at no credit cost.

## How this package works

`datafor-mcp` is a thin local bridge: it speaks MCP over stdio to your client and forwards each request to `https://mcp.datafor.dev/mcp` with your API key as a bearer token. Tool definitions, prices, approvals and results all come from the hosted server, so the package never goes out of date when a tool is added.

- Your key is read from `DATAFOR_API_KEY` and sent only to `mcp.datafor.dev`.
- No telemetry. Diagnostics go to stderr.
- Without a key, the server still starts and lists its tools (from a bundled snapshot); each call then explains how to get a key.

| Variable | Default | |
|---|---|---|
| `DATAFOR_API_KEY` | none | Your secret key (`sk_…`) |
| `DATAFOR_MCP_URL` | `https://mcp.datafor.dev/mcp` | Override only to test another deployment |

## Listed on

- [Official MCP Registry](https://registry.modelcontextprotocol.io/?q=dev.datafor) as `dev.datafor/datafor`
- [Glama: this package](https://glama.ai/mcp/servers/Datafor-dev/datafor-mcp) and [Glama: the hosted server](https://glama.ai/mcp/connectors/dev.datafor/datafor)

[![Datafor-dev/datafor-mcp MCP server](https://glama.ai/mcp/servers/Datafor-dev/datafor-mcp/badges/score.svg)](https://glama.ai/mcp/servers/Datafor-dev/datafor-mcp)

On Glama you can browse every tool and its quality score, and try the server online in the [Glama MCP Inspector](https://glama.ai/mcp/inspector) before you install anything.

Or run it locally in the [MCP Inspector](https://github.com/modelcontextprotocol/inspector):

```bash
npx @modelcontextprotocol/inspector -e DATAFOR_API_KEY=sk_your_key -- npx -y datafor-mcp
```

## Development

```bash
npm install
npm test              # builds, then runs the bridge against a fake hosted server
DATAFOR_API_KEY=sk_your_key npm run snapshot   # refresh the bundled tool list (free)
```

## Links

[Website](https://datafor.dev) · [Docs](https://datafor.dev/docs) · [MCP docs](https://datafor.dev/docs/mcp) · [Catalogs](https://datafor.dev/catalogs) · [Pricing](https://datafor.dev/pricing) · [Privacy](https://datafor.dev/privacy) · [LinkedIn](https://www.linkedin.com/company/datafor-dev) · [YouTube](https://www.youtube.com/@Datafor_Dev)

## License

[MIT](./LICENSE). datafor.dev is an independent startup based in Tallinn, Estonia.
