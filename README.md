
# Amazon Clone

This project is a shopping website that looks like Amazon website

## Technologies

 - [Next.js]()
 - [React]()
 - [Redux-ToolKit]()
 - [Tailwind CSS]()
 - [Cloudinary]()
 - [MongoDB]()
 


## Features

- Home Page with Swiper
- Product Page includes Sizes, Colors...
- Product reviews with photos
- Cart Page
- Checkout Page with Coupon section
- Order Page with Payment
- Profile page (address, list orders, reset password,...)
- Login/Signup User Account
- Google / GitHub Authentication
- Search Page
- Browse Page (Filter By Category, Size, Color, ...)
- Admin Dashboard (products, categories, sub-categories,...)

### Admin features added in this version
- Admin area protected: page redirects plus an admin check on every admin API
- Dashboard with revenue, order/user/product counts, 7-day sales chart and latest orders
- Order management: filter by paid/status and update order status
- User management: search users, promote or remove admins (not yourself)
- Coupon management: create, edit, delete with validation
- Jest unit tests for validation and admin-check logic (`npm test`)
 

## Screenshot

![Home page](screenshots/home.jpg)

## How To Use

```bash
# Clone the repository
git clone https://github.com/globalkali/Amazon-Clone.git

# Go into the directory
cd Amazon-Clone

# Copy the environment template, then fill in MONGODB_URI, JWT_SECRET, ADMIN_USERNAME and ADMIN_PASSWORD
# (or set DEMO_MODE=true and a JWT_SECRET to try it without a database)
cp .env.example .env.local

# Install dependencies
npm i
# or
yarn

# Run the development server
npm run dev
# or
yarn dev
```
Open http://localhost:3100 with your browser to see the result.
    
## Author

- [@globalkali](https://github.com/globalkali) - admin features, security fixes, tests


## Testing

```bash
npm test
```
