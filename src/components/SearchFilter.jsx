import { useState } from "react";
import { motion } from "framer-motion";
import {
  HiOutlineSearch,
  HiOutlineFilter,
  HiOutlineSortDescending,
  HiX,
} from "react-icons/hi";
import { CATEGORIES, CATEGORY_ICONS } from "../utils/constants.js";

export default function SearchFilter({ filters, onFilterChange }) {
  const [showFilters, setShowFilters] = useState(false);

  const allCategories = [
    "All",
    ...new Set([...CATEGORIES.debit, ...CATEGORIES.credit]),
  ];

  const sortOptions = [
    { value: "newest", label: "Newest First" },
    { value: "oldest", label: "Oldest First" },
    { value: "amount-high", label: "Amount (High → Low)" },
    { value: "amount-low", label: "Amount (Low → High)" },
  ];

  const hasActiveFilters =
    filters.search ||
    filters.category !== "All" ||
    filters.type !== "all" ||
    filters.sortBy !== "newest";

  return (
    <div className="space-y-3">
      {/* Search bar + filter toggle */}
      <div className="flex gap-2">
        <div className="flex-1 relative">
          <HiOutlineSearch
            className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30"
            size={16}
          />
          <input
            type="text"
            value={filters.search}
            onChange={(e) =>
              onFilterChange({ ...filters, search: e.target.value })
            }
            placeholder="Search transactions..."
            className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white text-sm placeholder-white/20 focus:outline-none focus:border-gold/50 focus:ring-1 focus:ring-gold/30 transition-all"
          />
          {filters.search && (
            <button
              onClick={() => onFilterChange({ ...filters, search: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-white/20 hover:text-white/50 cursor-pointer bg-transparent border-0"
            >
              <HiX size={14} />
            </button>
          )}
        </div>
        <motion.button
          onClick={() => setShowFilters(!showFilters)}
          className={`w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer border-0 transition-colors shrink-0 ${
            showFilters || hasActiveFilters
              ? "bg-gold/15 text-gold border border-gold/20"
              : "glass text-white/40 hover:text-white/60"
          }`}
          whileTap={{ scale: 0.9 }}
        >
          <HiOutlineFilter size={16} />
        </motion.button>
      </div>

      {/* Expandable filters */}
      <motion.div
        initial={false}
        animate={{
          height: showFilters ? "auto" : 0,
          opacity: showFilters ? 1 : 0,
        }}
        transition={{ duration: 0.2 }}
        className="overflow-hidden"
      >
        <div className="glass rounded-xl p-4 space-y-3">
          {/* Type filter */}
          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
              Type
            </label>
            <div className="flex gap-2">
              {[
                { value: "all", label: "All" },
                { value: "debit", label: "Expenses" },
                { value: "credit", label: "Income" },
              ].map((opt) => (
                <button
                  key={opt.value}
                  onClick={() =>
                    onFilterChange({ ...filters, type: opt.value })
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border-0 transition-all ${
                    filters.type === opt.value
                      ? "bg-gold/15 text-gold"
                      : "bg-white/5 text-white/40 hover:text-white/60"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Category filter */}
          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block">
              Category
            </label>
            <div className="flex flex-wrap gap-1.5">
              {allCategories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => onFilterChange({ ...filters, category: cat })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer border-0 transition-all flex items-center gap-1 ${
                    filters.category === cat
                      ? "bg-gold/15 text-gold"
                      : "bg-white/5 text-white/40 hover:text-white/60"
                  }`}
                >
                  {cat !== "All" && (
                    <span className="text-xs">
                      {CATEGORY_ICONS[cat] || "📌"}
                    </span>
                  )}
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Sort */}
          <div>
            <label className="text-xs text-white/40 uppercase tracking-wider mb-2 block flex items-center gap-1.5">
              <HiOutlineSortDescending size={12} /> Sort By
            </label>
            <div className="flex flex-wrap gap-2">
              {sortOptions.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() =>
                    onFilterChange({ ...filters, sortBy: opt.value })
                  }
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium cursor-pointer border-0 transition-all ${
                    filters.sortBy === opt.value
                      ? "bg-gold/15 text-gold"
                      : "bg-white/5 text-white/40 hover:text-white/60"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Clear */}
          {hasActiveFilters && (
            <button
              onClick={() =>
                onFilterChange({
                  search: "",
                  category: "All",
                  type: "all",
                  sortBy: "newest",
                })
              }
              className="text-xs text-gold/60 hover:text-gold cursor-pointer bg-transparent border-0 flex items-center gap-1"
            >
              <HiX size={12} /> Clear all filters
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
}
