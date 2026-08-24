# 🌾 CodingJem — AgriMarket Intelligence & Buyer Linkage Platform

A full-stack **MERN** application for connecting Indian farmers with buyers, providing real-time mandi price intelligence, escrow payments, logistics tracking, and dispute management.

**Built by CodingJem** 🚀

---

## 🗂️ Project Structure

```
codingjem/
├── client/        # React 18 + Vite Frontend
└── server/        # Node.js + Express + MongoDB Backend
```

---

## ⚡ Quick Start

### Prerequisites
- Node.js 18+
- MongoDB running locally (`mongodb://localhost:27017`) OR MongoDB Atlas URI

### 1. Start the Backend Server

```bash
cd server
npm install
# (Optional) Seed demo data:
node src/seed.js
npm run dev
```
Server runs at **http://localhost:5000**

### 2. Start the React Frontend

```bash
cd client
npm install
npm run dev
```
Frontend runs at **http://localhost:5173**

---

## 🔐 Demo Credentials

| Role | Email | Password |
|------|-------|----------|
| 👨‍🌾 Farmer | rajesh@codingjem.in | demo123 |
| 🤝 FPO | fpo@codingjem.in | demo123 |
| 🏢 Buyer | buyer@codingjem.in | demo123 |
| 🚛 Logistics | logistics@codingjem.in | demo123 |
| ⚙️ Admin | admin@codingjem.in | demo123 |

---

## 🏗️ Architecture

### Backend (Express + MongoDB)
| Module | Description |
|--------|-------------|
| `/api/auth` | Register, Login, Profile Update (JWT) |
| `/api/lots` | Crop Lot CRUD |
| `/api/offers` | Buyer Offers & Bid Management |
| `/api/transactions` | Trade Ledger & Delivery Tracking |
| `/api/disputes` | Grievance Filing & Resolution |
| `/api/demands` | Buyer Demand Publishing |
| `/api/market` | Mandi Prices & Warehouse Data |
| `/api/users` | User KYC & Admin Panel |

### Frontend (React + Vite)
| Role | Default Tab | Available Panels |
|------|-------------|------------------|
| 👨‍🌾 Farmer | Overview | Overview, Mandi Intel, Crop Lots, Offers, Storage, Logistics, Payments, Disputes |
| 🏢 Buyer | Marketplace | Marketplace, Demand Center, My Bids, Purchases |
| 🚛 Logistics | Shipments Board | Shipments Board, Vehicle Tracking |
| ⚙️ Admin | Systems Analytics | Analytics, Transactions, Disputes, KYC, API Config |

---

## 🌿 Environment Variables

### Server (`server/.env`)
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/codingjem
JWT_SECRET=codingjem_jwt_secret_key_2026
JWT_EXPIRE=7d
NODE_ENV=development
```

### Client
API proxy is configured in `vite.config.js` to forward `/api/*` to `http://localhost:5000`.

---

## 🔑 Key Features

- ✅ JWT-based auth with role-based access control
- ✅ Multi-role dashboard (Farmer, Buyer, Logistics, Admin, FPO)
- ✅ Real-time mandi price intelligence (AGMARKNET data)
- ✅ Crop lot creation with AGMARK quality specs
- ✅ Buyer offer matching & acceptance workflow
- ✅ Escrow payment tracking
- ✅ Logistics dispatch & tracking
- ✅ Dispute management board
- ✅ Admin analytics with Chart.js
- ✅ Profile management with name/role change quotas

---

*Powered by **CodingJem** — Empowering India's Farmers with Technology* 🌾
