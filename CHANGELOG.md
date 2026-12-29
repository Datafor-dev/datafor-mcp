# Changelog

## 1.4.1 (2026-12-29)

- Tool list snapshot from the hosted server 1.7.0: `brand_store_products` reads Jarir in Saudi Arabia, Kuwait, Qatar, the United Arab Emirates and Bahrain, and `url_scraper` opens pages built with JavaScript in a browser on its own, for the same 1 credit.
- Fixed on the hosted server, so nothing to update: a call with several `urls`, `queries` or `products` now shows the assistant the results, not only the run ids.

## 1.4.0 (2026-12-28)

- Tool list snapshot from the hosted server 1.6.0, with four new tools for Turkish stores: `idefix` (search, product lists, product detail, every seller's offer, 30-day price history, reviews and questions), `n11` (search, product lists, product detail, sellers, stock per size and color), `pazarama` (product lists, product detail, stock, every category and product URL) and `mediamarkt` (product lists, product detail, stock and delivery dates, sellers, reviews).

## 1.3.1 (2026-12-28)

- README and registry entry: up to 59x fewer tokens, the largest figure we measured (it said 46x).
- Tool list snapshot from the hosted server 1.4.3: the descriptions of `google_serp` and `url_scraper` say when to use them, and `google_serp` searches from the United States when `country` is left out (it was Kuwait).

## 1.3.0 (2026-12-23)

- Tool list snapshot from the hosted server 1.4.0, with one new tool: `booking` (Booking.com hotel search with prices for your dates, one hotel's price and price calendar, reviews, room types, and every hotel of a country).

## 1.2.3 (2026-12-16)

- New wording in the package, the registry entry and the README: clean web data back. The product name is written datafor.dev everywhere, also in the messages the bridge returns.
- README: all 36 tools are in the table.
- Tool list snapshot from the hosted server 1.3.3 (same tools and parameters).

## 1.2.2 (2026-12-15)

- Tool list snapshot from the hosted server 1.3.2: `shopify_products` takes `product` (a product URL or handle) and returns that one product with its description, images and every variant with price and stock, for 2 credits.

## 1.2.1 (2026-12-15)

- Tool list snapshot from the hosted server 1.3.1: the same 36 tools and parameters with shorter descriptions, about 15% fewer tokens in the model's context (30,730 to 26,087, counted with Anthropic's token counter). Text every tool repeated now lives once in the server instructions.

## 1.2.0 (2026-12-14)

- Tool list snapshot from the hosted server 1.3.0, with 18 new tools: stores built on Akinon (`akinon_products`: Koton, Lacoste, Gap Türkiye…), Ticimax (`ticimax_products`: English Home, Avva, Tekzen…), SAP Commerce (`hybris_products`: Koçtaş, Penti, Mopaş, Avansas, ADL) and Magento (`magento_products`: Rossmann, Armağan Oyuncak, Gait), Mango in 82 countries (`mango_products`), single-brand stores (`brand_store_products`), Hepsiburada (`hepsiburada`), Akakçe (`akakce`), Şok Market (`sok_products`), Sharaf DG, Xcite and Safat Home (`gulf_store_products`), food delivery (`dominos_tr`, `trendyol_go_food`, `yemeksepeti`), used-car ads in Qatar and Kuwait (`vehicle_listings`) and LinkedIn (`linkedin_jobs`, `linkedin_job_detail`, `linkedin_company`, `linkedin_post`).

## 1.1.1 (2026-12-14)

- Tool list snapshot from the hosted server 1.2.1: `url_scraper` returns only the fields you name as JSON (`extract_fields`, `extract_schema`, `extract_prompt`, +4 credits per 60,000 characters of page text), the page's own structured data, and Markdown without menus and footers (`only_main_content`).
- `amazon_search` and `amazon_product_detail` default to amazon.com when `country` is left out (they used amazon.com.tr).
- Ordinary calls run without a credit question; Datafor asks only before a large call (over 250 credits by default).

## 1.1.0 (2026-12-11)

- Tool list snapshot from the hosted server 1.2.0: five new tools, `car_prices` (new-car prices from 29 brands' own sites), `ev_stations` (EV charging stations from 18 operators), `migros_products` (Migros, Macrocenter, Tazedirekt, Mion, Petimo), `amazon_product_detail` (23 Amazon marketplaces) and `trendyol_reviews`; `amazon_search` takes a `category`.

## 1.0.1 (2026-12-07)

- Package metadata points to `github.com/Datafor-dev/datafor-mcp` with the organization's exact letter case, so npm provenance from GitHub Actions matches.
- README links the Glama listings for this package and for the hosted server.
- First release published from GitHub Actions with npm trusted publishing.

## 1.0.0 (2026-12-07)

- First release: a stdio bridge to the hosted datafor.dev MCP server (`https://mcp.datafor.dev/mcp`) with `DATAFOR_API_KEY`.
- 13 tools: Google SERP, keyword suggestions, Keyword Planner, URL to Markdown, Amazon (23 marketplaces), Trendyol, Shopify and Inditex products, plus free `what_can_datafor_do`, `get_balance` and `get_run`.
- Credit approval forms from the hosted server are shown in clients that support MCP elicitation.
- Without a key, tools are still listed from a bundled snapshot and calls explain how to get a key.
