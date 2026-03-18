// Unified category configuration: icons, colors, and groupings
export const CATEGORIES = {
  debit: [
    "Food",
    "Groceries",
    "Transport",
    "Bills",
    "Utilities",
    "Rent",
    "Shopping",
    "Entertainment",
    "Health",
    "Education",
    "Insurance",
    "Subscriptions",
    "Travel",
    "Gifts",
    "Personal Care",
    "Pets",
    "Other",
  ],
  credit: [
    "Salary",
    "Freelance",
    "Business",
    "Investment",
    "Dividends",
    "Rental Income",
    "Refund",
    "Bonus",
    "Parents",
    "Other",
  ],
};

export const CATEGORY_ICONS = {
  Food: "🍔",
  Groceries: "🛒",
  Transport: "🚗",
  Bills: "📄",
  Utilities: "💡",
  Rent: "🏠",
  Shopping: "🛍️",
  Entertainment: "🎬",
  Health: "💊",
  Education: "📚",
  Insurance: "🛡️",
  Subscriptions: "📺",
  Travel: "✈️",
  Gifts: "🎁",
  "Personal Care": "💆",
  Pets: "🐾",
  Salary: "💰",
  Freelance: "💻",
  Business: "🏢",
  Investment: "📈",
  Dividends: "💵",
  "Rental Income": "🏘️",
  Refund: "↩️",
  Bonus: "🎉",
  Parents: "👨‍👩‍👧‍👦",
  Other: "📌",
};

export const CATEGORY_COLORS = {
  Food: "#FF6B6B",
  Groceries: "#FF8E53",
  Transport: "#FFA726",
  Bills: "#FFCA28",
  Utilities: "#FFD54F",
  Rent: "#DCE775",
  Shopping: "#AED581",
  Entertainment: "#81C784",
  Health: "#4DB6AC",
  Education: "#4DD0E1",
  Insurance: "#4FC3F7",
  Subscriptions: "#64B5F6",
  Travel: "#7986CB",
  Gifts: "#9575CD",
  "Personal Care": "#BA68C8",
  Pets: "#F06292",
  Salary: "#00E5A0",
  Freelance: "#33FFB1",
  Business: "#26A69A",
  Investment: "#66BB6A",
  Dividends: "#7CB342",
  "Rental Income": "#9CCC65",
  Refund: "#42A5F5",
  Bonus: "#AB47BC",
  Parents: "#FF9800",
  Other: "#78909C",
};

export const ALL_CATEGORIES = [
  ...new Set([...CATEGORIES.debit, ...CATEGORIES.credit]),
];

export const formatCurrency = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount || 0);

export const formatCurrencyFull = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
  }).format(amount || 0);

export const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export const SHORT_MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

// Account types with icons and default colors
export const ACCOUNT_TYPES = [
  { value: "cash", label: "Cash", icon: "💵", color: "#00e5a0" },
  { value: "bank", label: "Bank Account", icon: "🏦", color: "#4FC3F7" },
  { value: "credit_card", label: "Credit Card", icon: "💳", color: "#FF6B6B" },
  { value: "wallet", label: "Digital Wallet", icon: "📱", color: "#AB47BC" },
  { value: "savings", label: "Savings", icon: "🏧", color: "#66BB6A" },
  { value: "investment", label: "Investment", icon: "📈", color: "#FFA726" },
];

export const ACCOUNT_TYPE_MAP = Object.fromEntries(
  ACCOUNT_TYPES.map((t) => [t.value, t]),
);
