import { motion } from "framer-motion";
import { useApp } from "../context/useApp.js";
import { HiOutlineDownload } from "react-icons/hi";

export default function ExportButton() {
  const { selectedMonth, selectedYear } = useApp();

  const handleExport = async () => {
    try {
      const response = await fetch(
        `/api/transactions/export?month=${selectedMonth}&year=${selectedYear}`,
      );
      if (!response.ok) throw new Error("Export failed");

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `transactions_${selectedYear}_${String(selectedMonth).padStart(2, "0")}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    } catch {
      // fail silently
    }
  };

  return (
    <motion.button
      onClick={handleExport}
      className="flex items-center gap-1.5 px-3 py-2 rounded-lg glass text-white/40 hover:text-gold text-xs font-medium cursor-pointer border-0 transition-colors"
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.95 }}
      title="Export CSV"
    >
      <HiOutlineDownload size={14} />
      <span className="hidden sm:inline">Export</span>
    </motion.button>
  );
}
