# 💳 Cove — Subscription Overlap & Cost Leak Detector

**Cove** is a full-stack web application designed to help users manage recurring subscriptions, monitor spending, identify overlapping services, and detect unnecessary expenses.

It provides a centralized dashboard with subscription insights to help users understand their spending habits and make smarter financial decisions.

## ✨ Features

### 👤 User Management
- User registration and login
- Secure authentication using JWT
- Password hashing using bcrypt
- Protected user routes
- Personalized subscription dashboard

### 📋 Subscription Management
- Add, view, update and manage subscriptions
- Store subscription details:
  - Subscription name
  - Category
  - Cost
  - Billing cycle
  - Payment method
  - Renewal date
  - Subscription status
- Support for weekly, monthly and yearly billing cycles
- Upcoming renewal tracking

### 📊 Dashboard & Spending Analytics
- Monitor total monthly and yearly expenses
- View active subscription statistics
- Category-wise spending breakdown
- Visual spending insights and charts
- Track subscription budgets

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

**Note:** Cove focuses on subscription tracking, analysis and expense detection. It does not process payments or automatically cancel subscriptions.

## ⚙️ How It Works

1. Users register or log in to their accounts.
2. They add recurring subscriptions with relevant details.
3. Subscription costs are normalized into monthly and yearly estimates.
4. The application analyzes subscriptions by category and identifies potential overlaps.
5. Cove calculates estimated cost leaks and provides spending insights.
6. Users monitor renewals, trial expirations, price changes and notifications through their dashboard.

### Billing Cycle Normalization

Different billing cycles are converted into a common monthly value.

- Weekly subscriptions are converted into monthly estimates.
- Monthly subscriptions retain their original monthly cost.
- Yearly subscriptions are divided by 12.

This allows users to compare recurring expenses consistently.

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
| Axios / Fetch API | API communication |
| Recharts | Data visualization |
| Git & GitHub | Version control |
| Vercel | Frontend deployment |
| Render | Backend deployment |
| Postman | API testing |

## 🏗️ Project Structure

The repository is organized into three academic evaluation phases: CE1, CE2 and FE.

```text
SubscriptionCost_and_LeakDetector/
│
├── CE1/                         # Continuous Evaluation 1
│   │
│   ├── frontend/                # Original HTML/CSS/JS frontend
│   │   ├── JS_Files/
│   │   ├── Pages/
│   │   ├── Styles/
│   │   └── vercel.json
│   │
│   └── backend-api/             # Backend API for CE1
│       ├── config/
│       ├── controllers/
│       ├── middleware/
│       ├── models/
│       ├── routes/
│       ├── scripts/
│       ├── services/
│       ├── server.js
│       ├── package.json
│       └── .env.example
│
├── CE2/                         # Continuous Evaluation 2
│   │
│   ├── backend/                 # Complete MVC backend
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── scripts/
│   │   ├── services/
│   │   ├── server.js
│   │   └── package.json
│   │
│   ├── README.md
│   └── POSTMAN_GUIDE.md
│
├── FE/                          # Final Evaluation
│   │
│   └── frontend-react/          # React + Vite frontend
│       ├── src/
│       │   ├── components/
│       │   ├── context/
│       │   ├── layouts/
│       │   ├── pages/
│       │   ├── services/
│       │   └── utils/
│       ├── index.html
│       ├── package.json
│       └── vite.config.js
│
├── sample-data/                 # Sample project data
│
├── .gitignore
└── README.md
```

### Evaluation-wise Organization

| Folder | Description |
|---|---|
| CE1 | Original HTML, CSS and JavaScript frontend with its backend API |
| CE2 | Complete Node.js and Express MVC backend with API documentation |
| FE | React-based frontend migrated from the original frontend |
| sample-data | Sample data used for project demonstration |

## 🌐 Deployment

Cove uses separate platforms for frontend, backend and database hosting.

| Component | Platform |
|---|---|
| React Frontend | Vercel |
| Backend API | Render |
| Database | MongoDB Atlas |

**Live Website:**  
https://subscription-cost-and-leak-detector.vercel.app/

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

Refer to `CE2/POSTMAN_GUIDE.md` for additional API testing instructions.

## 🎯 Project Objective

The primary objective of Cove is to help users become more aware of their recurring subscription expenses.

By combining subscription management, spending analytics, overlap detection and intelligent notifications, Cove aims to make subscription tracking easier and help users identify opportunities to reduce unnecessary spending.

## 🔮 Future Scope

Potential future enhancements include:

- AI-powered personalized subscription recommendations
- Advanced overlap detection algorithms
- Enhanced spending predictions
- More detailed subscription usage insights
- Improved notification systems
- Additional financial analytics

## 👥 Contributors

- **Isha Kashyap**
- **Sonal Gupta**
- **Namya Jain**

## ⭐ Acknowledgement

Cove was developed as a collaborative academic project with the objective of applying full-stack development, database management, authentication and data analytics concepts to a practical real-world problem.

If you find this project useful, feel free to explore the repository!
