# Procura — Smart Procurement Platform

![Next.js](https://img.shields.io/badge/Next.js-15-black?style=for-the-badge&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=for-the-badge&logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38B2AC?style=for-the-badge&logo=tailwind-css)
![Node.js](https://img.shields.io/badge/Node.js-Backend-43853D?style=for-the-badge&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-4EA94B?style=for-the-badge&logo=mongodb)
![License](https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge)

Procura is a full-stack, enterprise-grade vendor management and quotation platform. It streamlines the procurement process by connecting administrators, procurement officers, and vendors into a single, cohesive workflow. From vendor onboarding and quotation requests to AI-assisted quotation comparisons and PDF report generation, Procura offers a robust end-to-end solution.

---

## ✨ Features

- **Role-Based Access Control (RBAC):** Three distinct roles: Administrator, Procurement Officer, and Vendor, ensuring appropriate access levels and security.
- **Vendor Management:** Comprehensive vendor onboarding, profiling, and performance tracking (including an automated Performance Score).
- **Quotation Workflow:** End-to-end quotation request (RFQ) creation, vendor assignment, and response submission system.
- **Smart Comparison & AI Insights:** Side-by-side quotation comparisons highlighting best value (price/delivery time) alongside AI-generated summaries and vendor recommendations.
- **Activity Logging:** Detailed, filterable audit trails tracking user actions across the platform for compliance.
- **Rich User Experience:** Built with Next.js App Router and Tailwind CSS, featuring full responsiveness, dark mode support, and interactive Recharts data visualizations.
- **Export & Reporting:** Generate branded PDF reports for quotations and comparisons instantly.

---

## 🛠️ Tech Stack

**Frontend:**
- **Framework:** Next.js 16 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS v4, Radix UI Primitives
- **Forms & Validation:** React Hook Form, Zod
- **Data Fetching:** React Query, Axios
- **Charts:** Recharts
- **Icons:** Lucide React

**Backend:**
- **Runtime:** Node.js with Express
- **Language:** TypeScript
- **Database:** MongoDB (via Mongoose)
- **Authentication:** JWT (JSON Web Tokens), bcryptjs
- **Environment:** dotenv

---

## 🚀 Getting Started

Follow these instructions to set up the project locally for development and testing.

### Prerequisites
- [Node.js](https://nodejs.org/en/) (v20+ recommended)
- [MongoDB](https://www.mongodb.com/try/download/community) (Local instance or Atlas cluster)
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/your-username/procura.git
cd procura
```

### 2. Backend Setup
```bash
cd backend
npm install

# Configure Environment Variables
cp .env.example .env
# Edit the .env file with your specific MONGODB_URI and JWT Secrets

# Start the development server
npm run dev
```
*The backend will run on `http://localhost:5000`.*

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install

# Configure Environment Variables
cp .env.local.example .env.local
# Ensure NEXT_PUBLIC_API_URL points to the running backend (default: http://localhost:5000)

# Start the Next.js development server
npm run dev
```
*The frontend will run on `http://localhost:3000`.*

---

## 🔐 Default Seed Accounts

To explore the application features, you can register new accounts or use the standard roles (ensure you seed your DB or register them manually):

| Role | Default Email |
| :--- | :--- |
| **Administrator** | `admin@procura.local` |
| **Procurement Officer** | `procurement@procura.local` |
| **Vendor** | `vendor@acme.local` |

*(Note: Passwords and specific credentials should be set up via the `/register` flow for security purposes).*

---

## 📦 Production Deployment

### Building the Frontend
The Next.js frontend is optimized for deployment on [Vercel](https://vercel.com) or any Node.js hosting.
```bash
cd frontend
npm run build
npm run start
```

### Building the Backend
The backend can be deployed to Render, Railway, DigitalOcean, or AWS.
```bash
cd backend
npm run build
npm start
```
*Make sure to configure all production environment variables securely on your hosting provider.*

---

## 📁 Repository Structure

```
procura/
├── backend/                  # Node.js + Express API
│   ├── src/                  # Controllers, Models, Routes, Middleware
│   ├── package.json          
│   └── tsconfig.json         
├── frontend/                 # Next.js Application
│   ├── src/app/              # Next.js App Router pages
│   ├── src/components/       # Reusable UI components
│   ├── src/lib/              # Utilities and API clients
│   ├── package.json          
│   └── next.config.ts        
├── .gitignore                # Global git ignores
└── README.md                 # Project documentation
```

---

## 📄 License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

---
*Developed for intelligent procurement management.*
