This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/pages/api-reference/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `pages/index.tsx`. The page auto-updates as you edit the file.

[API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) can be accessed on [http://localhost:3000/api/hello](http://localhost:3000/api/hello). This endpoint can be edited in `pages/api/hello.ts`.

The `pages/api` directory is mapped to `/api/*`. Files in this directory are treated as [API routes](https://nextjs.org/docs/pages/building-your-application/routing/api-routes) instead of React pages.

This project uses [`next/font`](https://nextjs.org/docs/pages/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn-pages-router) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/pages/building-your-application/deploying) for more details.

---

## Local Development

1. Install dependencies

```bash
npm install
```

2. Configure environment variables (create `.env.local` in project root)

```
MAYA_CLIENT_ID=your_client_id_here
MAYA_CLIENT_SECRET=your_client_secret_here
MAYA_ISSUING_BASE_URL=https://connect-sb-issuing.paymaya.com
```

3. Start dev server

```bash
npm run dev
```

Visit http://localhost:3000 and http://localhost:3000/bills.

## API Endpoints

All endpoints are server-side Next.js API routes under `/pages/api`.

- POST `/api/maya/token`
  - Description: Retrieves an access token from Maya (client_credentials).
  - Request: none (server-side reads env vars)
  - Response: `{ access_token: string, token_type: 'Bearer', expires_in: number }`
  - Errors: `{ error: string, details?: string }`

- POST `/api/payments/bills`
  - Description: Create a bill payment (placeholder implementation; replace with real provider call).
  - Request body (JSON):
    ```json
    {
      "biller": "Meralco",
      "accountNumber": "1234567890",
      "amount": 1000,
      "wallet": "maya"
    }
    ```
  - Response (JSON):
    ```json
    {
      "transactionId": "ABCDEF123456",
      "biller": "Meralco",
      "accountNumber": "1234567890",
      "amount": 1000
    }
    ```
  - Validation: zod schema enforces fields and types; returns 400 for invalid input.

- POST `/api/wallets/cash-in`
  - Description: Create a wallet cash-in (placeholder implementation; replace with real provider call).
  - Request body (JSON):
    ```json
    {
      "wallet": "maya",
      "recipient": "09171234567",
      "amount": 500,
      "method": "bills"
    }
    ```
  - Response (JSON):
    ```json
    {
      "transactionId": "ABCDEF123456",
      "wallet": "maya",
      "recipient": "09171234567",
      "amount": 500,
      "method": "bills"
    }
    ```
  - Validation: zod schema enforces fields and types; returns 400 for invalid input.

## Notes

- The UI at `/bills` uses these endpoints and displays loading states and error messages.
- When integrating real provider flows, replace the placeholder sections in `/utils/maya.ts` consumers with provider-specific calls.

## Git & Branch Protection

1. Create a feature branch and push:

```bash
git checkout -b feat/turbopack-api
git add .
git commit -m "feat(api): add bills and cash-in endpoints with zod validation; wire UI"
# create repo and push (requires GitHub CLI and auth):
gh repo create <org>/<repo> --source . --private --push
```

2. Protect `main` (requires GitHub CLI):

```bash
gh api -X PUT repos/<org>/<repo>/branches/main/protection \
  -f required_status_checks.strict=true \
  -f enforce_admins=true \
  -f required_linear_history=true \
  -F required_status_checks='{"strict":true,"contexts":[]}' \
  -F restrictions='null' \
  -F required_pull_request_reviews='{"required_approving_review_count":1}'
```
