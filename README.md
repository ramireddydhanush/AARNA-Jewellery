# AARNA Jewellery

A demo online store for traditional South Indian jewellery, built with Node.js and Express.

**Live site:** https://aarna-jewellery.vercel.app
**Live admin page:** https://aarna-jewellery.vercel.app/admin.html

> This is a student project. No real payments are taken. Use only made-up names, numbers and addresses.

## Features

**Shop**
- Product list with price, weight and purity
- Categories: Necklace, Earrings, Bangles, Rings, Temple, Bridal
- Search by product name
- Cart and wishlist (saved in your browser)
- Demo checkout
- Order tracking by mobile number
- Indicative live gold rates and a jewellery price calculator

**Admin**
- View products and demo orders
- Add and delete products, change prices and photos

## Screenshots

Taken from the app running locally with sample details.

### Home
![Home page](screenshots/home.png)

### Products
![Product list](screenshots/products.png)

### Cart
![Shopping cart](screenshots/cart.png)

### Checkout
![Demo checkout](screenshots/checkout.png)

### My Orders
![Order tracking](screenshots/my-orders.png)

### Admin dashboard
![Admin dashboard](screenshots/admin.png)

### Admin orders
![Customer orders](screenshots/admin-orders.png)

## Technology

- HTML, CSS and JavaScript
- Node.js and Express
- Multer for photo uploads
- JSON files for storage
- Vercel for hosting

## Run it on your computer

You need [Node.js](https://nodejs.org) 18 or newer.

```bash
git clone https://github.com/ramireddydhanush/AARNA-Jewellery.git
cd AARNA-Jewellery
npm install
node server.js
```

Then open http://localhost:3000 (admin: http://localhost:3000/admin.html).

On Windows, after `npm install`, you can also double-click `START AARNA.bat`.

## Project files

| File or folder | Purpose |
|---|---|
| `server.js` | Server and API |
| `jewer.html` | Shop page |
| `my-orders.html` | Order tracking |
| `admin.html` | Admin dashboard |
| `products.json` | Product data |
| `images/` | Product photos |

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/products`, `/api/products/:id` | Get products |
| POST | `/api/orders` | Place a demo order |
| GET | `/api/orders/track?mobile=` | Find orders by mobile number |
| GET | `/api/admin/orders` | List all orders |
| POST | `/api/admin/products` | Add a product |
| PUT | `/api/admin/products/:id` | Change a price |
| DELETE | `/api/admin/products/:id` | Delete a product |
| POST | `/api/admin/products/:id/photo` | Upload a photo |
| GET | `/api/gold-rates` | Gold rates |

## Limitations

- The live site has no database, so orders and admin changes are not saved permanently.
- Photo upload does not work on the live site.
- The admin page and admin API have no password.

## Future improvements

- Add a database
- Add admin login
- Add online payments
Updated from my Kali laptop
