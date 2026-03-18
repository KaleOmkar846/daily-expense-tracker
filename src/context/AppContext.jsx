import {
  createContext,
  useState,
  useEffect,
  useCallback,
  useRef,
  useMemo,
} from "react";
import axios from "axios";
import toast from "react-hot-toast";

export const AppContext = createContext();

function msUntilMidnight() {
  const now = new Date();
  const midnight = new Date(now);
  midnight.setHours(24, 0, 0, 0);
  return midnight.getTime() - now.getTime();
}

export const AppProvider = ({ children }) => {
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const prevDateRef = useRef({
    day: currentDate.getDate(),
    month: currentDate.getMonth() + 1,
    year: currentDate.getFullYear(),
  });

  const [selectedMonth, setSelectedMonth] = useState(
    currentDate.getMonth() + 1,
  );
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showSetup, setShowSetup] = useState(false);

  // Accounts state
  const [accounts, setAccounts] = useState([]);
  const [selectedAccount, setSelectedAccount] = useState("all"); // "all" or account _id

  // Filters state
  const [filters, setFilters] = useState({
    search: "",
    category: "All",
    type: "all",
    sortBy: "newest",
  });

  const wasViewingCurrentRef = useRef(true);

  // Derived account-based totals (excludes transfers from income/expense)
  const accountTotals = useMemo(() => {
    if (selectedAccount === "all") {
      return {
        totalBalance: accounts.reduce((s, a) => s + (a.currentBalance || 0), 0),
        totalCredits: accounts.reduce((s, a) => s + (a.totalCredits || 0), 0),
        totalDebits: accounts.reduce((s, a) => s + (a.totalDebits || 0), 0),
        totalOpening: accounts.reduce((s, a) => s + (a.openingBalance || 0), 0),
        transferCredits: accounts.reduce(
          (s, a) => s + (a.transferCredits || 0),
          0,
        ),
        transferDebits: accounts.reduce(
          (s, a) => s + (a.transferDebits || 0),
          0,
        ),
      };
    }
    const acc = accounts.find((a) => a._id === selectedAccount);
    if (!acc)
      return {
        totalBalance: 0,
        totalCredits: 0,
        totalDebits: 0,
        totalOpening: 0,
        transferCredits: 0,
        transferDebits: 0,
      };
    return {
      totalBalance: acc.currentBalance || 0,
      totalCredits: acc.totalCredits || 0,
      totalDebits: acc.totalDebits || 0,
      totalOpening: acc.openingBalance || 0,
      transferCredits: acc.transferCredits || 0,
      transferDebits: acc.transferDebits || 0,
    };
  }, [accounts, selectedAccount]);

  const isCurrentMonth =
    selectedMonth === currentDate.getMonth() + 1 &&
    selectedYear === currentDate.getFullYear();

  useEffect(() => {
    wasViewingCurrentRef.current = isCurrentMonth;
  }, [isCurrentMonth]);

  // Auto-update currentDate at midnight
  useEffect(() => {
    const scheduleUpdate = () => {
      const ms = msUntilMidnight();
      const midnightTimer = setTimeout(() => {
        setCurrentDate(new Date());
      }, ms + 100);
      return midnightTimer;
    };

    const poll = setInterval(() => {
      const now = new Date();
      const prev = prevDateRef.current;
      if (
        now.getDate() !== prev.day ||
        now.getMonth() + 1 !== prev.month ||
        now.getFullYear() !== prev.year
      ) {
        setCurrentDate(now);
      }
    }, 60_000);

    const handleVisibility = () => {
      if (document.visibilityState === "visible") {
        const now = new Date();
        const prev = prevDateRef.current;
        if (
          now.getDate() !== prev.day ||
          now.getMonth() + 1 !== prev.month ||
          now.getFullYear() !== prev.year
        ) {
          setCurrentDate(now);
        }
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);

    const midnightTimer = scheduleUpdate();

    return () => {
      clearTimeout(midnightTimer);
      clearInterval(poll);
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [currentDate]);

  useEffect(() => {
    const newMonth = currentDate.getMonth() + 1;
    const newYear = currentDate.getFullYear();
    const prev = prevDateRef.current;

    const monthChanged = newMonth !== prev.month || newYear !== prev.year;

    prevDateRef.current = {
      day: currentDate.getDate(),
      month: newMonth,
      year: newYear,
    };

    if (monthChanged && wasViewingCurrentRef.current) {
      setSelectedMonth(newMonth);
      setSelectedYear(newYear);
    }
  }, [currentDate]);

  const fetchUser = useCallback(async (month, year) => {
    const { data } = await axios.get(`/api/user?month=${month}&year=${year}`);
    setUser(data);
    return data;
  }, []);

  const fetchTransactions = useCallback(
    async (month, year) => {
      try {
        const params = new URLSearchParams({
          month: String(month),
          year: String(year),
        });
        if (filters.search) params.set("search", filters.search);
        if (filters.category !== "All")
          params.set("category", filters.category);
        if (filters.type !== "all") params.set("type", filters.type);
        if (filters.sortBy !== "newest") params.set("sortBy", filters.sortBy);
        if (selectedAccount !== "all" && selectedAccount)
          params.set("account", selectedAccount);

        const { data } = await axios.get(`/api/transactions?${params}`);
        setTransactions(data);
      } catch (error) {
        console.error(
          "Error fetching transactions:",
          error.response?.data || error.message,
        );
        setTransactions([]);
      }
    },
    [filters, selectedAccount],
  );

  const fetchAccounts = useCallback(async (month, year) => {
    try {
      const { data } = await axios.get(
        `/api/accounts?month=${month}&year=${year}`,
      );
      setAccounts(data);
      return data;
    } catch {
      setAccounts([]);
      return [];
    }
  }, []);

  const initialize = useCallback(
    async (month, year) => {
      setLoading(true);
      try {
        const [, , accountsData] = await Promise.all([
          fetchUser(month, year),
          fetchTransactions(month, year),
          fetchAccounts(month, year),
        ]);
        const currentNow = new Date();
        const isCurrent =
          month === currentNow.getMonth() + 1 &&
          year === currentNow.getFullYear();
        // Show setup if it's the current month and there are no accounts with any balance
        if (isCurrent && accountsData.length === 0) {
          setShowSetup(true);
        }
      } catch {
        toast.error("Failed to connect to server");
      } finally {
        setLoading(false);
      }
    },
    [fetchUser, fetchTransactions, fetchAccounts],
  );

  useEffect(() => {
    initialize(selectedMonth, selectedYear);
  }, [selectedMonth, selectedYear, initialize]);

  // Refetch transactions when filters or selected account change
  const filtersRef = useRef(filters);
  const accountRef = useRef(selectedAccount);
  useEffect(() => {
    // Only refetch if filters/account actually changed (not on initial mount)
    if (
      (filtersRef.current !== filters ||
        accountRef.current !== selectedAccount) &&
      !loading
    ) {
      filtersRef.current = filters;
      accountRef.current = selectedAccount;
      fetchTransactions(selectedMonth, selectedYear);
    }
  }, [filters, selectedAccount]); // eslint-disable-line react-hooks/exhaustive-deps

  const goToPrevMonth = () => {
    setSelectedMonth((m) => {
      if (m === 1) {
        setSelectedYear((y) => y - 1);
        return 12;
      }
      return m - 1;
    });
  };

  const goToNextMonth = () => {
    if (isCurrentMonth) return;
    setSelectedMonth((m) => {
      if (m === 12) {
        setSelectedYear((y) => y + 1);
        return 1;
      }
      return m + 1;
    });
  };

  const goToCurrentMonth = () => {
    setSelectedMonth(currentDate.getMonth() + 1);
    setSelectedYear(currentDate.getFullYear());
  };

  const setOpeningBalance = async (amount) => {
    try {
      const { data } = await axios.put("/api/user/balance", {
        openingBalance: amount,
        month: selectedMonth,
        year: selectedYear,
      });
      setUser(data);
      setShowSetup(false);
      toast.success("Opening balance set!");
    } catch {
      toast.error("Failed to set opening balance");
    }
  };

  const addTransaction = async (transaction) => {
    try {
      const { data } = await axios.post("/api/transactions", transaction);
      const txDate = new Date(data.date);
      if (
        txDate.getMonth() + 1 === selectedMonth &&
        txDate.getFullYear() === selectedYear
      ) {
        setTransactions((prev) => [data, ...prev]);
      }
      await fetchUser(selectedMonth, selectedYear);
      await fetchAccounts(selectedMonth, selectedYear);
      toast.success(
        transaction.type === "credit" ? "Income added!" : "Expense added!",
      );
      return true;
    } catch {
      toast.error("Failed to add transaction");
      return false;
    }
  };

  const updateTransaction = async (id, updates) => {
    try {
      const { data } = await axios.put(`/api/transactions/${id}`, updates);
      setTransactions((prev) => prev.map((t) => (t._id === id ? data : t)));
      await fetchUser(selectedMonth, selectedYear);
      await fetchAccounts(selectedMonth, selectedYear);
      toast.success("Transaction updated!");
      return true;
    } catch {
      toast.error("Failed to update transaction");
      return false;
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await axios.delete(`/api/transactions/${id}`);
      setTransactions((prev) => prev.filter((t) => t._id !== id));
      await fetchUser(selectedMonth, selectedYear);
      await fetchAccounts(selectedMonth, selectedYear);
      toast.success("Transaction deleted");
    } catch {
      toast.error("Failed to delete transaction");
    }
  };

  return (
    <AppContext.Provider
      value={{
        user,
        transactions,
        loading,
        showSetup,
        setShowSetup,
        currentDate,
        selectedMonth,
        selectedYear,
        isCurrentMonth,
        accounts,
        selectedAccount,
        setSelectedAccount,
        accountTotals,
        filters,
        setFilters,
        goToPrevMonth,
        goToNextMonth,
        goToCurrentMonth,
        setOpeningBalance,
        addTransaction,
        updateTransaction,
        deleteTransaction,
        refreshData: () => initialize(selectedMonth, selectedYear),
        refreshAccounts: () => fetchAccounts(selectedMonth, selectedYear),
      }}
    >
      {children}
    </AppContext.Provider>
  );
};
