# Por Kan Pao

Next.js 16 storefront for Por Kan Pao with:

- customer-facing home, products, about, cart, and checkout flows
- Supabase-backed products, orders, auth, and storage
- admin product management with image uploads
- PromptPay QR support during checkout

## Stack

- Next.js 16 App Router
- React 19
- Tailwind CSS 4
- Supabase
- Zustand
- Framer Motion

## Environment Variables

Create `.env.local` from `.env.example` and fill in real values:

```bash
cp .env.example .env.local
```

Required variables:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `NEXT_PUBLIC_PROMPTPAY_ID`
- `NEXT_PUBLIC_SUPABASE_PRODUCTS_BUCKET` default is `products`

## Supabase Setup

This app expects these Supabase resources:

- table `products`
- table `orders`
- bucket `slips`
- bucket `products`

For Vercel compatibility, product images now upload to Supabase Storage instead of the local filesystem.

Minimum storage expectations:

- `slips` bucket accessible for checkout slip uploads and public URL reads
- `products` bucket accessible for admin image uploads and public URL reads

If uploads use the anon key directly, configure Storage policies so the intended users can upload safely.

## Local Development

Install dependencies and start the app:

```bash
npm install
npm run dev
```

Useful commands:

```bash
npm run lint
npm run build
```

## GitHub Prep

Before pushing:

1. Confirm `.env.local` is not committed.
2. Commit `.env.example` so deployment variables are documented.
3. Commit `package-lock.json` so Vercel uses the same dependency graph.
4. Push the repository to GitHub.

Suggested first push flow:

```bash
git init
git add .
git commit -m "Prepare app for Vercel deployment"
git branch -M main
git remote add origin <your-github-repo-url>
git push -u origin main
```

## Deploy to Vercel

1. Import the GitHub repository into Vercel.
2. Framework preset: `Next.js`.
3. Add the same environment variables from `.env.local` into Vercel for Production, Preview, and Development as needed.
4. Deploy.

## Post-Deploy Checks

After deployment, verify:

1. Home page renders correctly.
2. Product data loads from Supabase.
3. Checkout can generate PromptPay QR.
4. Slip upload works.
5. Admin login works.
6. Admin product image upload writes to the Supabase `products` bucket.

## Notes

- Do not store secrets in committed files.
- Vercel serverless functions should not be used for persistent local file storage.
- If you later want stricter admin uploads, move product uploads behind a server-side authenticated flow using a service role key stored only in Vercel.
