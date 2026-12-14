<p align="center">
  <a href="https://datafor.dev">
    <picture>
      <source media="(prefers-color-scheme: dark)" srcset="./assets/datafor-logo-on-dark.svg">
      <img src="./assets/datafor-logo.svg" alt="datafor.dev" height="56">
    </picture>
  </a>
</p>

<h3 align="center">Stop writing scrapers. 2,500+ are ready for your agent.</h3>

<p align="center">
  The official <a href="https://datafor.dev">datafor.dev</a> MCP server: live Google results and keyword data,<br>
  Amazon, Trendyol, Shopify and Inditex products, and any web page as Markdown or as JSON with only the fields you name, inside Claude, Cursor or any MCP client.
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/datafor-mcp"><img src="https://img.shields.io/npm/v/datafor-mcp?color=1d6fa5&label=npm" alt="npm"></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-1d6fa5" alt="MIT license"></a>
  <a href="https://datafor.dev/docs/mcp"><img src="https://img.shields.io/badge/docs-datafor.dev-0a1730" alt="Docs"></a>
  <a href="https://app.datafor.dev"><img src="https://img.shields.io/badge/free%20plan-no%20card-2ea44f" alt="Free plan"></a>
</p>

---

datafor.dev is a web data API and MCP server for AI agents: 2,500+ ready-made scrapers, search results and keyword data behind one API key. This server gives your assistant those tools, so you can ask in plain language and get fresh data back.

## What you can ask

| If you are… | Ask your assistant | Datafor tools it uses |
|---|---|---|
| **An SEO analyst** | "Who ranks top 10 for *running shoes* in Germany, and which shopping ads show?" · "Expand *protein powder* into the long tail people type in the UK." | `google_serp`, `google_keyword_suggestor` |
| **A digital marketer** | "Read these five competitor landing pages and compare their offers and claims." · "Which topics around *meal prep* have real search volume?" | `url_scraper`, `google_keyword_suggestor`, `google_ads_keyword_planner` |
| **An analyst who needs data from any site** | "Get every product on this category page with name, price and stock." · "Pull the spec table from these product pages." | `url_scraper` with `extract_fields` or `extract_schema` |
| **A marketplace seller** (Amazon, Trendyol) | "Who else sells this product on Trendyol, and who is cheapest?" · "Search Amazon.de for *standing desk*: prices, ratings, is Amazon the seller?" | `trendyol_product_detail`, `trendyol_search`, `trendyol_store_products`, `amazon_search` |
| **A Google Ads advertiser** | "Monthly volume, competition and CPC range for these 20 keywords in the US." · "Who shows shopping ads for *wireless earbuds*?" | `google_ads_keyword_planner`, `google_serp` |
| **Tracking competitors' products** | "List everything this Shopify store sells, with sizes, prices and stock." · "What did Massimo Dutti add as new arrivals in Spain?" | `shopify_products`, `inditex_products`, `trendyol_store_products` |

Ask *"What can Datafor do?"* and the assistant answers in plain language with examples (the free `what_can_datafor_do` tool).

## Connect

### Option 1: remote server (recommended, no key)

If your client supports remote MCP servers, connect the hosted endpoint and sign in with your Datafor account. Nothing to install.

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
| `shopify_products` | Any Shopify store's catalog: products, variants, prices, stock, new arrivals | 1 per 250 products |
| `inditex_products` | Bershka, Pull&Bear, Stradivarius, Massimo Dutti, Oysho and Lefties by country | 1 per 100 products |
| `what_can_datafor_do` | A plain-language overview of everything above | free |
| `get_balance` | Your credit balance | free |
| `get_run` | A past run's result by id | free |

Search and URL tools take a list too (`queries`, `urls`, `products`), so one call can cover several keywords or pages. Each tool's description in your client states its exact price.

## Credits and approvals

- Only requests that return data are billed. Failed requests are refunded automatically.
- Ordinary calls run without a question, so scheduled jobs keep working. Datafor asks only before a large call (over 250 credits by default): clients that can show forms get a confirmation with the cost and your balance; elsewhere the assistant asks you in the chat first. You can change or turn off the threshold per key at [app.datafor.dev/api-keys](https://app.datafor.dev/api-keys).
- Free plan, no credit card. Paid plans start at $20/month for 10,000 credits. [Pricing](https://datafor.dev/pricing)

## Beyond these tools

The MCP tools cover the most-used scrapers. The full catalog has **2,500+ APIs** across 900+ brand and country catalogs (fashion, retail, e-commerce, travel, automotive, EV charging, grocery); live ones run today through the REST API, and the rest are on the roadmap and built on request. Browse them at [datafor.dev/catalogs](https://datafor.dev/catalogs) or in [datafor-dev/catalogs](https://github.com/datafor-dev/catalogs).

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
