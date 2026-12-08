# 💳 Cove — Subscription Overlap & Cost Leak Detector

**Cove** is a full-stack web application designed to help users manage recurring subscriptions, monitor spending, identify overlapping services, and detect unnecessary expenses.

With multiple streaming platforms, productivity tools, cloud services, and other subscription-based services, users can unknowingly spend money on services that offer similar functionality. Cove provides a centralized dashboard with intelligent insights to help users understand their subscription habits and make better spending decisions.

## ✨ Features

### 👤 User Management
- User registration and login
- Secure authentication using JWT
- Password hashing using bcrypt
- Protected user routes
- Personalized subscription dashboard

### 📋 Subscription Management
- Add, view, update, and manage subscriptions
- Store subscription details, including:
  - Subscription name
  - Category
  - Cost
  - Billing cycle
  - Payment method
  - Renewal date
  - Subscription status
- Support for weekly, monthly, and yearly billing cycles
- Upcoming renewal tracking

### 📊 Dashboard & Spending Analytics
- Monitor total monthly and yearly subscription expenses
- View active subscription statistics
- Category-wise spending breakdown
- Visual spending insights and charts
- Track subscription expenses and budgets

### 🔍 Subscription Intelligence
- **Subscription Overlap Detector:** Identify potentially overlapping subscriptions within similar categories.
- **Cost Leak Detection:** Estimate unnecessary spending caused by overlapping services.
- **Price Hike Detector:** Track subscription price changes and identify increases.
- **Unexpected Charge Detection:** Help identify potentially unexpected subscription charges.
- **Free Trial Expiry Protection:** Track trial expiry dates and provide reminders before trials end.
- **Cancellation Assistant:** Help users organize and track subscription cancellation requests.

### 🔔 Notifications & Reminders
- Upcoming subscription renewal reminders
- Free trial expiry notifications
- Price change notifications
- Notification management and read status

### 🛡️ Admin Module
- Dedicated admin login
- View registered users
- Monitor platform-wide subscription activity
- Access platform statistics and insights

**Note:** Cove focuses on subscription tracking, analysis, and expense detection. It does not process payments or automatically charge users.

## ⚙️ How It Works

1. Users register or log in to their accounts.
2. They add their recurring subscriptions with relevant details.
3. Subscription costs are normalized into monthly and yearly estimates.
4. The application analyzes subscriptions by category and identifies potential overlaps.
5. Cove calculates estimated cost leaks and provides spending insights.
6. Users can monitor renewals, trial expirations, price changes, and notifications through their dashboard.

### Billing Cycle Normalization

Different billing cycles are converted into a common monthly value to make subscription expenses easier to compare.

- Weekly subscriptions are converted into monthly estimates.
- Monthly subscriptions retain their original monthly cost.
- Yearly subscriptions are divided into 12 months.

This allows users to understand their recurring expenses consistently.

## 🛠️ Technologies Used

| Technology | Purpose |
|---|---|
| React.js | Frontend development |
| HTML5 | Application structure |
| CSS3 | Styling and responsive design |
| JavaScript | Application logic |
| Vite | Frontend development and build tool |
| Node.js | Backend runtime |
| Express.js | REST API development |
| MongoDB Atlas | Cloud database |
| Mongoose | Database modeling |
| JWT | Authentication |
| bcrypt | Password hashing |
| Axios / Fetch API | Frontend-backend communication |
| Recharts | Data visualization |
| Git & GitHub | Version control and collaboration |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| Postman | API testing |

## 🏗️ Project Architecture

Cove follows a full-stack architecture with a React frontend communicating with a Node.js and Express backend through REST APIs.

```text
SubscriptionCost_and_LeakDetector/
│
├── frontend/                  # Original CE1 frontend
│   ├── JS_Files/
│   ├── Pages/
│   └── Styles/
│
├── frontend-react/            # React + Vite frontend
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── layouts/
│   │   ├── pages/
│   │   ├── context/
│   │   ├── services/
│   │   └── utils/
│   ├── index.html
│   └── package.json
│
├── backend/                   # Node.js + Express backend
│   ├── config/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── middleware/
│   ├── services/
│   ├── scripts/
│   ├── server.js
│   └── package.json
│
└── README.md
```

## 🌐 Deployment

Cove uses separate deployment platforms for its frontend and backend.

| Component | Platform |
|---|---|
| React Frontend | Vercel |
| Backend API | Render |
| Database | MongoDB Atlas |

**Live Website:**  
https://subscription-cost-and-leak-detector.vercel.app/

**Backend API:**  
https://cove-backend-fxb0.onrender.com/

The React frontend communicates with the deployed backend using the `VITE_API_BASE_URL` environment variable.

## 🧪 API Testing

Backend REST API endpoints can be tested using Postman.

The backend provides API functionality for:

- Authentication
- Subscription management
- Budget management
- Dashboard analytics
- Subscription intelligence
- Notifications
- Admin operations

## 🎯 Project Objective

The primary objective of Cove is to help users become more aware of their recurring subscription expenses.

By combining subscription management, spending analytics, overlap detection, and intelligent notifications, Cove aims to make subscription tracking easier and help users identify opportunities to reduce unnecessary spending.

## 🔮 Future Scope

Potential future enhancements include:

- AI-powered personalized subscription recommendations
- More advanced overlap detection algorithms
- Enhanced spending predictions
- Additional financial analytics
- Improved notification and reminder systems
- More detailed subscription usage insights

## 👥 Contributors

- **Isha Kashyap**
- **Sonal**
- **Namya**

## ⭐ Acknowledgement

Cove was developed as a collaborative academic project with the objective of applying full-stack development, database management, authentication, and data analytics concepts to a practical real-world problem.

If you find this project useful, feel free to explore the repository!
