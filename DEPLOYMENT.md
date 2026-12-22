# AARNA Jewellery — friends' test website

This branch prepares the existing AARNA site for a **test-only** online demo.

## What it does
- Keeps the existing jewellery catalogue and image files.
- Lets visitors create test orders using a nickname only.
- Does not ask test visitors for phone numbers, addresses, or payment details.
- Shows the owner a private admin dashboard protected by a generated admin key.
- Stores products, uploaded photos, and test orders in the persistent data directory configured by the host.

## Important
This is a friends' testing demo, not a real shop. No payment, shipping, or delivery is performed. Do not enter real personal information. The admin dashboard URL should not be shared with visitors.

## Deploy
1. Connect the private GitHub repository to Render.
2. Choose **New > Blueprint** and select this repository and the `online-demo-setup` branch.
3. Review the `render.yaml` service and persistent disk settings, then deploy.
4. In the Render service environment settings, reveal/copy the generated `ADMIN_KEY` and keep it private. Never put it in this repository or share it in chat.
5. Open the service URL to test the product catalogue and submit a sample order.
6. Open `/admin.html` and enter the private admin key when prompted.

The persistent disk is important: without persistent storage, orders and uploaded changes may disappear when a hosting instance restarts or is redeployed.

## Files
- `jewer.html`: customer-facing storefront
- `server.js`: Express API and server
- `admin.html`: private owner dashboard
- `my-orders.html`: test order lookup by order ID
- `products.json` and `images/`: existing catalogue and product photos

The original `main` branch is left unchanged. This deployment preparation is on `online-demo-setup`.
