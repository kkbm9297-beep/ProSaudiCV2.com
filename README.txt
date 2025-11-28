Server example instructions
---------------------------
1. Make a directory and copy server.js into it.
2. npm init -y
3. npm install express stripe body-parser cors
4. Replace STRIPE_SECRET_KEY with your Stripe test/live key.
5. Run: node server.js
6. Use the /create-checkout-session endpoint from your frontend to get session URL and redirect the user to Stripe Checkout.
7. Implement webhook endpoint to verify payment and mark user as paid in your DB.
