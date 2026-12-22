# AARNA Jewellery — friends' test website

This branch prepares a test-only online demo. The original `main` branch is unchanged.

## Free setup (₹0 only)
1. Create a Neon Postgres project using its Free plan. The current Free plan is $0/month and does not require a payment card.
2. Copy the Postgres connection string privately. Never paste it into chat or GitHub.
3. In Render, create a Free Web Service from this private GitHub repository and choose branch `online-demo-setup`.
4. Set Build Command to `npm install` and Start Command to `npm start`.
5. Add environment variable `DATABASE_URL` with your Neon connection string.
6. Add environment variable `ADMIN_KEY` with a long random private value. Keep it private.
7. Deploy, then test a nickname-only order and check `/admin.html`.

## Free-plan limits
- Render Free web services sleep after 15 minutes without traffic and can take about one minute to wake.
- Render Free web services have temporary local storage. This demo stores orders and product edits in Neon instead.
- Existing product images committed in this repository remain available. New photo uploads are disabled because local uploads would not persist.
- Neon Free has monthly compute and bandwidth limits. If a limit is reached, the database may pause until the next billing period. Do not upgrade.
- Do not add a payment method, choose a paid plan, or accept any upgrade prompt. If a screen asks for payment, stop and ask an adult you trust to review it.

## Safety
This is only a friends' test demo, not a real shop. No payment, shipping, or delivery happens. Visitors should use nicknames only and must not enter real names, phone numbers, addresses, or payment details. Keep the admin key private.

## Files
- `jewer.html`: customer storefront
- `server.js`: Express API and server
- `admin.html`: private owner dashboard
- `my-orders.html`: test order lookup
- `products.json` and `images/`: catalogue and product photos
