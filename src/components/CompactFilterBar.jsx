import React from 'react';
import { Search, SlidersHorizontal, ArrowUpDown, RotateCcw } from 'lucide-react';
import { ACADEMIC_EXAM_GROUPS } from '../constants/exams';

/**
 * Compact, non-bulky Filter & Sort toolbar used across StudySaathi pages.
 * Props:
 * - search, onSearchChange, searchPlaceholder
 * - exam, onExamChange (optional: pass undefined to hide Exam dropdown)
 * - extraFilters: [{ label, value, onChange, options: [{ value, label }] }]
 * - sort, onSortChange, sortOptions: [{ value, label }]
 * - onReset, hasActiveFilters
 * - rightSlot: optional ReactNode (e.g., result count or action button)
 */
export default function CompactFilterBar({
  search = '',
  onSearchChange,
  searchPlaceholder = 'Search...',
  exam,
  onExamChange,
  extraFilters = [],
  sort,
  onSortChange,
  sortOptions = [],
  onReset,
  hasActiveFilters = false,
  rightSlot
}) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 p-3 shadow-2xs space-y-2.5">
      <div className="flex flex-wrap items-center gap-2.5">
        {/* Search Box */}
        {onSearchChange && (
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900 placeholder:text-slate-400 outline-none focus:bg-white focus:border-[#5A4BDA] transition"
            />
          </div>
        )}

        {/* Exam / Academic Level Dropdown (Boards to PG/Masters) */}
        {onExamChange && (
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#5A4BDA] shrink-0" />
            <select
              value={exam}
              onChange={(e) => onExamChange(e.target.value)}
              aria-label="Filter by Exam or Academic Level"
              className="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer pr-1"
            >
              <option value="All Exams">All Levels &amp; Exams</option>
              {ACADEMIC_EXAM_GROUPS.map((grp) => (
                <optgroup key={grp.group} label={grp.group}>
                  {grp.exams.map((ex) => (
                    <option key={ex} value={ex}>
                      {ex}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        )}

        {/* Extra Compact Select Filters */}
        {extraFilters.map((f, idx) => (
          <select
            key={idx}
            value={f.value}
            onChange={(e) => f.onChange(e.target.value)}
            aria-label={f.label}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold text-slate-800 outline-none focus:border-[#5A4BDA] cursor-pointer"
          >
            {f.options.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        ))}

        {/* Sort Dropdown */}
        {onSortChange && sortOptions.length > 0 && (
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5">
            <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 shrink-0" />
            <select
              value={sort}
              onChange={(e) => onSortChange(e.target.value)}
              aria-label="Sort results"
              className="bg-transparent text-xs font-bold text-slate-800 outline-none cursor-pointer pr-1"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Reset Filters Button */}
        {hasActiveFilters && onReset && (
          <button
            type="button"
            onClick={onReset}
            className="px-3 py-2 rounded-xl text-xs font-bold text-slate-600 hover:text-black bg-slate-100 hover:bg-slate-200 transition flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset</span>
          </button>
        )}

        {rightSlot}
      </div>
    </div>
  );
}
