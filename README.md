# MoanCart website

Next.js (App Router) storefront and admin panel. It reads everything from the API in `../moancart-backend`.

## Run it

1. Start the API first (see the backend README).
2. Then, here:

```bash
npm install
cp .env.example .env.local
npm run dev        # http://localhost:3000
```

| Variable | Meaning |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Address of the API |
| `NEXT_PUBLIC_CURRENCY` | Currency on every price, e.g. `INR` or `USD`. Changes the symbol only, not the amounts. |

The store's name is in `src/lib/site.ts`, the colours are in `src/app/globals.css`.

Customers who forget their password use `/forgot-password`; the API must have an email account set up (`SMTP_*`).

## Admin panel

Open `/admin` and sign in. Make the first account in the backend folder with `pnpm admin:create <email>`; it prints a password, which you can change under Password. Add other people and choose their roles under Team; Activity shows who did what. Coupons holds the codes customers type in at the cart, and Reviews lets you hide a review. A product with sizes has its own stock for each size. For products you buy on Meesho when they are ordered, fill in the Meesho link and cost: the order page then shows the profit, opens the product on Meesho, copies the address and keeps the Meesho order number. You place the order on Meesho yourself. Fill in Store details first: the contact and policy pages use them, and customers can ask for returns only after that. Returns shows what customers want to send back; you pay refunds yourself and note them there. Profit shows sales, refunds and cost of each month.

Changes to products, categories and banners reach the shop within about a minute.

## Where things are

- `src/app`: pages
- `src/app/admin`, `src/components/admin`, `src/lib/admin*.ts`: the admin panel
- `src/components`: UI
- `src/context/ShopContext.tsx`: customer, cart, wishlist, messages
- `src/lib/*Api.ts`: calls to the API
- `public/products`, `public/banners`, `public/categories`: demo pictures

## Before going live

Product pictures are demo pictures from dummyjson.com, some recoloured, and may show real brands' products. Replace them with your own. Category icons are Microsoft Fluent Emoji (MIT licence).
