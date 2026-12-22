# AARNA Jewellery — friends' test website

This branch prepares a test-only online demo. The original `main` branch is unchanged.

## Zero-cost setup (₹0)
1. With a parent/guardian's help if needed, create a Neon Postgres project on its Free plan. Neon currently lists this as $0/month with no credit card required.
2. Copy the Postgres connection string privately. Never paste it into chat or GitHub.
3. In Render, create a Free Web Service from this private GitHub repository and choose branch `online-demo-setup`.
4. Set Build Command to `npm install` and Start Command to `npm start`.
5. Add environment variable `DATABASE_URL` with your Neon connection string.
6. Add environment variable `ADMIN_KEY` with a long random private value. Keep it private.
7. Deploy only if the dashboard clearly shows the Free plan and no payment method or paid add-on is required. If it asks for a card, payment, upgrade, or billing authorization, STOP. Do not continue.
8. After deployment, test a nickname-only order and check `/admin.html`.

## Free-plan limits
- Render Free web services sleep after 15 minutes without incoming traffic and may take about one minute to wake.
- Render Free web services have temporary local storage. This demo stores orders and product edits in Neon instead.
- Render says it may suspend a Free web service if it initiates an unusually high amount of outbound internet traffic; this setup uses an external database, so free availability is not guaranteed.
- Neon Free is $0/month, has no time limit, and currently does not require a credit card. It has monthly compute and data-transfer limits; if a limit is reached, database compute can be suspended until the next monthly period.
- Existing product images committed in this repository remain available. New photo uploads are disabled because local uploads would not persist.
- Do not add a payment method, choose a paid plan, or accept an upgrade prompt.

## Safety
This is only a friends' test demo, not a real shop. No payment, shipping, or delivery happens. Visitors should use nicknames only and must not enter real names, phone numbers, addresses, or payment details. Keep the admin key private.

## Files
- `jewer.html`: customer storefront
- `server.js`: Express API and server
- `admin.html`: private owner dashboard
- `my-orders.html`: test order lookup
- `products.json` and `images/`: catalogue and product photos
