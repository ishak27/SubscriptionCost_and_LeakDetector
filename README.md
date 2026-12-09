# Cove — Subscription Overlap & Cost Leak Detector

This repository is organized into the three evaluation submissions.

## Repository structure

```text
SubscriptionCost_and_LeakDetector/
├── CE1/
│   ├── frontend/       # Original HTML, CSS and JavaScript application
│   └── backend-api/    # API/backend used with the original frontend
├── CE2/
│   ├── backend/        # Express/MongoDB MVC backend project
│   ├── README.md
│   └── POSTMAN_GUIDE.md
├── FE/
│   └── frontend-react/ # React + Vite frontend
├── sample-data/
├── README.md
└── .gitignore
```

## CE1 — Original project

- Frontend: HTML, CSS and JavaScript in `CE1/frontend`.
- Backend API: Node.js/Express API in `CE1/backend-api`.
- Follow `CE1/backend-api/.env.example` to create a local `.env` file.

## CE2 — Backend project

- MVC backend code is in `CE2/backend`.
- Install dependencies with `npm install` from `CE2/backend`.
- Copy `.env.example` to `.env`, then set your own MongoDB Atlas URI and JWT secret.
- Start locally with `npm run dev`.
- See `CE2/POSTMAN_GUIDE.md` for API testing instructions.

## FE — React frontend

- React + Vite app is in `FE/frontend-react`.
- Install dependencies with `npm install` from that folder.
- Start the development server with `npm run dev`.
- Configure `VITE_API_BASE_URL` for the backend API before running the frontend against a deployed API.

## Important

- Real `.env` files, credentials, `node_modules`, generated `dist` output and Git metadata are intentionally excluded.
- Create local `.env` files from the provided `.env.example` files and never commit secrets.
- MongoDB Atlas credentials and network access must be configured on the machine used to run the backend.
