# Daily Expense Tracker 💰

A premium fintech web application for personal finance management built with the MERN stack.

## Tech Stack

- **Frontend:** React.js (Hooks), Tailwind CSS, Framer Motion
- **Backend:** Node.js, Express.js
- **Database:** MongoDB (Mongoose)
- **State Management:** React Context API

## Features

✨ **Monthly Balance Management** - Set opening balance and track current balance in real-time  
📊 **Transaction Tracking** - Add income (credit) and expenses (debit) with categories  
🎨 **Premium UI/UX** - Dark mode with glassmorphism effects and smooth animations  
📱 **Responsive Design** - Works seamlessly on all devices  
🔄 **Real-time Updates** - Instant balance calculations and transaction list updates

## Quick Start

### Prerequisites

- Node.js (v16+)
- MongoDB (local or MongoDB Atlas)

### Installation

1. **Clone & Install Dependencies**

```bash
npm install
cd server && npm install && cd ..
```

2. **Configure MongoDB**

Edit `server/.env`:

```env
MONGODB_URI=mongodb://localhost:27017/daily-expense-tracker
PORT=5000
```

3. **Run Both Servers Simultaneously**

```bash
npm run dev
```

This starts:

- Backend server on `http://localhost:5000`
- Frontend dev server on `http://localhost:5173`

### Alternative Commands

```bash
npm run client   # Frontend only
npm run server   # Backend only
npm run build    # Production build
```

## API Endpoints

| Method | Endpoint                | Description                |
| ------ | ----------------------- | -------------------------- |
| GET    | `/api/user`             | Get current user & balance |
| PUT    | `/api/user/balance`     | Set opening balance        |
| GET    | `/api/transactions`     | List all transactions      |
| POST   | `/api/transactions`     | Add new transaction        |
| DELETE | `/api/transactions/:id` | Delete transaction         |

## Project Structure

```
├── src/
│   ├── components/      # React components
│   ├── context/         # Context API state management
│   ├── App.jsx         # Main app component
│   └── main.jsx        # Entry point
├── server/
│   ├── models/         # Mongoose schemas
│   ├── controllers/    # Business logic
│   ├── routes/         # API routes
│   └── server.js       # Express server
└── package.json
```

## Categories

**Expenses:** Food, Transport, Bills, Shopping, Entertainment, Health, Education, Other  
**Income:** Salary, Freelance, Investment, Other

---

Built with ❤️ for simplified personal finance management
