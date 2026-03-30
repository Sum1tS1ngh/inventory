# 📦 Store Inventory Management System

A full-stack inventory management app for small store owners, built with **React Native (Expo)** + **Node.js/Express** + **MongoDB**.

---

## 🏗️ Project Structure

```
inventory-app/
├── backend/                    # Node.js + Express API
│   ├── models/
│   │   ├── User.js             # User model with JWT
│   │   ├── Product.js          # Product model
│   │   └── Sale.js             # Sale transaction model
│   ├── routes/
│   │   ├── auth.js             # Signup, Signin, Forgot/Reset Password
│   │   ├── products.js         # CRUD for inventory products
│   │   ├── sales.js            # Record and query sales
│   │   ├── reports.js          # Daily/weekly reports & analytics
│   │   └── alerts.js           # Low stock alerts
│   ├── middleware/
│   │   └── auth.js             # JWT authentication middleware
│   ├── server.js               # Express server entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/                   # React Native (Expo) App
    ├── src/
    │   ├── screens/
    │   │   ├── LoginScreen.js          # Sign In + Sign Up tabs
    │   │   ├── ForgotPasswordScreen.js # 3-step OTP password reset
    │   │   ├── HomeScreen.js           # Dashboard + Add/Edit Products
    │   │   ├── SellingScreen.js        # Product list + Cart + Checkout
    │   │   └── ReportsScreen.js        # Daily & Weekly analytics
    │   ├── components/
    │   │   ├── UI.js                   # Reusable components (Button, Input, Card…)
    │   │   └── LowStockAlert.js        # Floating alert banner (polls every 60s)
    │   ├── context/
    │   │   └── AuthContext.js          # JWT auth state + SecureStore persistence
    │   └── utils/
    │       ├── api.js                  # Fetch API wrapper for all endpoints
    │       └── theme.js                # Colors, radius, shadow tokens
    ├── App.js                          # Root navigator with auth guard
    ├── app.json                        # Expo config
    └── package.json
```

---

## 🚀 Setup & Installation

### Prerequisites
- Node.js 18+ installed
- MongoDB installed locally OR a MongoDB Atlas account
- Expo CLI: `npm install -g expo-cli`
- Expo Go app on your Android/iOS phone (for testing)

---

### 1. Backend Setup

```bash
cd inventory-app/backend

# Install dependencies
npm install

# Create environment file
cp .env.example .env

# Edit .env with your values:
# MONGODB_URI=mongodb://localhost:27017/inventory_db
# JWT_SECRET=your_super_secret_key_here_change_this
# PORT=5000
```

**Start the backend:**
```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

The API will run at `http://localhost:5000`

---

### 2. Frontend Setup

```bash
cd inventory-app/frontend

# Install dependencies
npm install
```

**Configure your backend IP address:**

Open `src/utils/api.js` and update `BASE_URL`:

```js
// Android Emulator (default)
export const BASE_URL = 'http://10.0.2.2:5000';

// Physical Android/iOS device — use your PC's local IP:
// Find it with: ipconfig (Windows) | ifconfig (Mac/Linux)
export const BASE_URL = 'http://192.168.1.100:5000';
```

**Start the Expo app:**
```bash
# Start dev server
npx expo start

# Open on Android emulator
npx expo start --android

# Open on iOS simulator (Mac only)
npx expo start --ios
```

Then scan the QR code with **Expo Go** on your phone.

---

## 📱 App Screens

### 1. Login Screen
- **Sign In** tab — email/password login with JWT
- **Sign Up** tab — create account with store name
- Secure token stored using `expo-secure-store`

### 2. Forgot Password (3 steps)
- Step 1: Enter email → receive OTP
- Step 2: Enter 6-digit OTP to verify
- Step 3: Set new password
- *(Demo mode: OTP is returned in API response. In production, integrate an email service like SendGrid)*

### 3. Home / Dashboard
- Summary stats: Today's revenue, profit, product count, low-stock count
- Quick action buttons: Add Product, Sell Items, Reports
- Full inventory list with edit/delete per product
- FAB button to add new product
- **Add/Edit Product form** — name, buy price, sell price, quantity, min quantity, category
- Real-time profit preview when entering prices

### 4. Selling Screen
- Full product list with live search
- Add to cart with quantity controls
- Cart shows running total
- One-tap checkout — records sale, deducts stock
- Success modal showing revenue + profit
- Low stock warnings after sale

### 5. Reports Screen
- **Daily tab** — navigate dates, see revenue/profit/cost/transactions
  - Profit margin bar
  - Most & least selling product
  - Product breakdown table
  - Hourly sales heatmap
- **Weekly tab** — 7-day bar chart + daily breakdown table

### 6. Low Stock Alert Banner
- Appears on all screens after login
- Polls backend every 60 seconds
- Floating banner with slide animation
- Tap to see full list of low-stock products

---

## 🔌 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Register new user |
| POST | `/api/auth/signin` | Login → returns JWT |
| POST | `/api/auth/forgot-password` | Send OTP to email |
| POST | `/api/auth/reset-password` | Reset with OTP |
| GET  | `/api/auth/me` | Get current user (protected) |

### Products (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/products?search=sugar` | List products (with optional search) |
| GET | `/api/products/low-stock` | Low stock items only |
| POST | `/api/products` | Add new product |
| PUT | `/api/products/:id` | Update product |
| DELETE | `/api/products/:id` | Soft-delete product |

### Sales (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/sales` | Record a sale (auto-deducts stock) |
| GET | `/api/sales` | List sales history |

### Reports (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/reports/daily?date=2024-01-15` | Daily report |
| GET | `/api/reports/weekly` | Last 7 days report |
| GET | `/api/reports/summary` | Dashboard summary |

### Alerts (all protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/alerts/low-stock` | Products at/below minimum quantity |

---

## 🔐 Security
- Passwords hashed with `bcryptjs` (12 salt rounds)
- JWT tokens expire in 7 days
- Tokens stored securely with `expo-secure-store`
- All product/sale/report routes are owner-scoped — users only see their own data

---

## 🌐 Production Deployment

### Backend
1. Deploy to **Railway**, **Render**, or **Heroku**
2. Set environment variables in the platform dashboard
3. Use **MongoDB Atlas** for the database
4. Update `MONGODB_URI` in `.env`

### Frontend
1. Update `BASE_URL` in `src/utils/api.js` to your deployed backend URL
2. Build with EAS Build:
   ```bash
   npm install -g eas-cli
   eas build --platform android
   eas build --platform ios
   ```
3. Submit to Play Store / App Store via EAS Submit

---

## 💡 Production Improvements
- Integrate **SendGrid** or **Nodemailer** for real OTP emails
- Add **expo-notifications** for push notifications on low stock
- Add **multi-currency** support
- Add **barcode scanning** for quick product lookup
- Add **daily backup** to cloud storage
- Add **role-based access** (owner vs. staff)
