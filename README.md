# QuickCart

> **A dummy app built for learning.** QuickCart is a small guest-checkout storefront created to show how OpenSpec specs drive a real build: proposal, specs, design, stories, tasks, then implementation. It is not a real shop, takes no payments, and holds no real customer data.

Generated using a customised OpenSpec workflow, with reference to [openspec-feature-with-multiple-stories](https://github.com/karthicktvmurugan/openspec-feature-with-multiple-stories).

## What it does

- Browse a catalogue of 11 products
- Add items to a cart and change quantities
- See a free-shipping threshold (A$60.00) and how far away you are from it
- Apply one promo code at checkout:
  - `SAVE5` takes 5% off the merchandise subtotal
  - `FREESHIP` waives the standard A$5.99 fee on carts below A$60.00
- Place a guest order and see a confirmation with the pricing breakdown and GST

## How it was built

The features were specified before any code was written, using the OpenSpec workflow:

- [`openspec/specs/`](openspec/specs/): behaviour contracts for each capability (product catalogue, shopping cart, order pricing, shipping charges, guest checkout)
- [`openspec/changes/`](openspec/changes/): completed changes. [`checkout-promo-codes`](openspec/changes/checkout-promo-codes/) is a worked example, from proposal through specs, design, story map, stories and tasks
- [`openspec/schemas/`](openspec/schemas/): the gated workflow this project uses

To see the process end to end, read the `checkout-promo-codes` change in the order listed above.

## Repository layout

```
artifacts/
  quickcart/          React storefront (Vite, Tailwind)
  api-server/         Express API
lib/
  pricing/            Pricing and GST rules, shared by API and UI
  store/              JSON-file store for catalogue, carts and orders
  api-spec/           OpenAPI document, source of the generated clients
  api-zod/            Generated request and response validators
  api-client-react/   Generated React Query client
openspec/             Specs, changes and workflow schema
```

## Getting started

**Requirements:** Node.js and pnpm. Tested with Node 24 and pnpm 12.

1. **Install dependencies** from the repository root:

   ```bash
   pnpm install
   ```

2. **Choose two free ports**, one for the API and one for the storefront. Any unused ports work.

3. **Start the API** in one terminal, from `artifacts/api-server`:

   ```bash
   PORT=<api-port> pnpm run dev
   ```

4. **Start the storefront** in a second terminal, from `artifacts/quickcart`. Point it at the API with `API_PROXY_TARGET`:

   ```bash
   PORT=<storefront-port> BASE_PATH=/ API_PROXY_TARGET=http://127.0.0.1:<api-port> pnpm run dev
   ```

5. **Open** `http://localhost:<storefront-port>/` in your browser.

Replace each `<…>` with your chosen port number. If you see "catalogue could not be loaded", the API isn't running or `API_PROXY_TARGET` doesn't match its port.

The API stores its data in `artifacts/api-server/.data/quickcart.json`. This file is created on first run and is git-ignored. Delete it to reset the catalogue, carts and orders.

## Working with the code

Run these from the location stated in each line:

```bash
pnpm run typecheck                              # repository root: typecheck all libraries and apps
pnpm test                                       # lib/pricing and lib/store: run each library's tests
pnpm --filter @workspace/api-spec run codegen   # repository root: regenerate clients after changing openapi.yaml
```

Money is stored as integer cents throughout. Prices are GST-inclusive at 10%. GST is calculated as the total divided by 11, rounded up to the cent.

## Limitations

- Not a production system: no authentication, no payments, no real email.
- Single-process JSON storage, so it isn't suitable for concurrent use.
- The catalogue and promo codes are fixed in code.

## Licence

Released under the MIT licence (see `package.json`).
