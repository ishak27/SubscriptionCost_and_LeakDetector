# Cove API / Postman Evaluation Guide

## Start the project

1. Open a terminal in the `backend` folder.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in the MongoDB Atlas connection string and a long random JWT secret.
4. In Atlas, create a database user and allow your current IP under Network Access.
5. Run `npm run dev`.
6. Open `http://localhost:5000/Pages/index.html` (do not open the HTML with `file://`).
7. Confirm `GET http://localhost:5000/api/health` returns `{ "status": "ok", "service": "Cove API" }`.

## Optional demo data

Run `npm run seed-demo` from the `backend` folder after setting `.env`. It creates `user@demo.com` / `user123` if the account does not exist and inserts sample subscriptions only if the account has none. Do not use this demo password for a real deployment.

## Register and log in

### Register
`POST http://localhost:5000/api/auth/register`

Body → raw → JSON:
```json
{
  "name": "Demo User",
  "email": "user@example.com",
  "password": "StrongPass123"
}
```

The response contains `token` and `user`. Copy the token.

### Login
`POST http://localhost:5000/api/auth/login`

```json
{
  "email": "user@example.com",
  "password": "StrongPass123",
  "expectedRole": "user"
}
```

For protected requests, set header `Authorization: Bearer YOUR_TOKEN`.

## CRUD demonstration

### Create a subscription
`POST http://localhost:5000/api/subscriptions`

```json
{
  "name": "Spotify",
  "category": "Music",
  "cost": 119,
  "billingCycle": "monthly",
  "renewalDate": "2026-11-20",
  "paymentMethod": "UPI",
  "cardLast4": ""
}
```

### Read all subscriptions
`GET http://localhost:5000/api/subscriptions`

### Read one subscription
`GET http://localhost:5000/api/subscriptions/REPLACE_WITH_ID`

### Update a subscription
`PUT http://localhost:5000/api/subscriptions/REPLACE_WITH_ID`

Send the same JSON fields as create, changing `cost` to demonstrate the update.

### Delete a subscription
`DELETE http://localhost:5000/api/subscriptions/REPLACE_WITH_ID`

### Dashboard totals
`GET http://localhost:5000/api/dashboard`

### Budget
`GET http://localhost:5000/api/budget`

`PUT http://localhost:5000/api/budget`
```json
{ "monthlyBudget": 3200, "currency": "INR" }
```

### Current profile
`GET http://localhost:5000/api/auth/me`

### Admin overview
Create an admin safely from the backend folder after setting `.env`:

```bash
npm run create-admin -- "Cove Admin" admin@example.com "StrongAdminPass123"
```

Log in with `expectedRole: "admin"`, then use the returned token for:

`GET http://localhost:5000/api/admin/overview`

Admin user creation and deletion endpoints are `POST /api/admin/users` and `DELETE /api/admin/users/:id`.

## What to show in MongoDB Atlas

Open Atlas → Database → Browse Collections. The app uses the `coveDB` database and Mongoose models for `users`, `subscriptions`, and `budgets`. After the POST request, refresh the collections and show the new subscription document. Update it with PUT, refresh Atlas to show the changed value, and delete it to show it is removed.

## Security tests

- Call `GET /api/subscriptions` without a token: it should return `401`.
- Try to access a subscription ID belonging to another user: it should return `404` because each query is scoped to the authenticated user.
- Submit a negative cost or unsupported billing cycle: validation should reject it.

Never share your real `.env` file or MongoDB password.
