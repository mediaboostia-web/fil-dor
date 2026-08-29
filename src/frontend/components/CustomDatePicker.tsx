"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";

interface CustomDatePickerProps {
  value: string; // "yyyy-mm-dd" ou ""
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
  min?: string; // "yyyy-mm-dd"
}

const MOIS = [
  "janvier", "février", "mars", "avril", "mai", "juin",
  "juillet", "août", "septembre", "octobre", "novembre", "décembre",
];
const JOURS = ["lu", "ma", "me", "je", "ve", "sa", "di"];

function toISO(y: number, m: number, d: number) {
  return `${y}-${String(m + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
}

function parseISO(value: string): Date | null {
  if (!value) return null;
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}

function fmtLabel(value: string): string {
  const d = parseISO(value);
  if (!d) return "";
  return `${d.getDate()} ${MOIS[d.getMonth()].slice(0, 3)}. ${d.getFullYear()}`;
}

function sameDay(a: Date, b: Date) {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

export function CustomDatePicker({
  value,
  onChange,
  placeholder = "Sélectionner une date",
  className = "",
  disabled = false,
  min,
}: CustomDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selected = parseISO(value);
  const minDate = min ? parseISO(min) : null;
  const today = useMemo(() => {
    const t = new Date();
    t.setHours(0, 0, 0, 0);
    return t;
  }, []);

  const [viewYear, setViewYear] = useState(() => (selected || today).getFullYear());
  const [viewMonth, setViewMonth] = useState(() => (selected || today).getMonth());

  useEffect(() => {
    if (isOpen) {
      const base = selected || today;
      setViewYear(base.getFullYear());
      setViewMonth(base.getMonth());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

  const goPrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const cells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    // Lundi = 0 ... Dimanche = 6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const out: { date: Date; inMonth: boolean }[] = [];
    for (let i = startOffset - 1; i >= 0; i--) {
      out.push({ date: new Date(viewYear, viewMonth - 1, daysInPrevMonth - i), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      out.push({ date: new Date(viewYear, viewMonth, d), inMonth: true });
    }
    while (out.length % 7 !== 0 || out.length < 42) {
      const last = out[out.length - 1].date;
      const next = new Date(last);
      next.setDate(last.getDate() + 1);
      out.push({ date: next, inMonth: false });
      if (out.length >= 42) break;
    }
    return out;
  }, [viewYear, viewMonth]);

  const handlePick = (d: Date) => {
    if (minDate && d < minDate) return;
    onChange(toISO(d.getFullYear(), d.getMonth(), d.getDate()));
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full py-2.5 px-3.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs font-bold flex items-center justify-between gap-2 transition-all shadow-[0_1px_3px_rgba(16,37,29,0.02)] hover:border-[#163a2c] focus:outline-none focus:ring-2 focus:ring-[#163a2c]/20 ${
          isOpen ? "border-[#163a2c] ring-2 ring-[#163a2c]/20" : ""
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <span className="truncate text-left flex items-center gap-2">
          <CalendarDays className="w-3.5 h-3.5 text-[#163a2c] shrink-0" />
          <span className={value ? "" : "text-[#10251d]/40 font-medium"}>
            {value ? fmtLabel(value) : placeholder}
          </span>
        </span>
      </button>

      {isOpen && (
        <div className="absolute top-full left-0 mt-1.5 bg-white rounded-xl border border-[#ece4cf] shadow-[0_10px_25px_-5px_rgba(16,37,29,0.1),0_8px_10px_-6px_rgba(16,37,29,0.05)] p-3 z-50 animate-in fade-in zoom-in-95 duration-150 w-72">
          {/* En-tête mois/année */}
          <div className="flex items-center justify-between mb-2.5 px-0.5">
            <button
              type="button"
              onClick={goPrevMonth}
              className="p-1.5 rounded-lg text-[#10251d]/60 hover:bg-[#f6f1e4] hover:text-[#163a2c] transition-colors"
              aria-label="Mois précédent"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-extrabold text-[#163a2c] capitalize">
              {MOIS[viewMonth]} {viewYear}
            </span>
            <button
              type="button"
              onClick={goNextMonth}
              className="p-1.5 rounded-lg text-[#10251d]/60 hover:bg-[#f6f1e4] hover:text-[#163a2c] transition-colors"
              aria-label="Mois suivant"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Jours de la semaine */}
          <div className="grid grid-cols-7 gap-0.5 mb-1">
            {JOURS.map((j) => (
              <span key={j} className="text-center text-[10px] font-bold text-[#10251d]/40 uppercase py-1">
                {j}
              </span>
            ))}
          </div>

          {/* Grille des jours */}
          <div className="grid grid-cols-7 gap-0.5">
            {cells.map(({ date, inMonth }, i) => {
              const isSelected = selected && sameDay(date, selected);
              const isToday = sameDay(date, today);
              const isDisabled = !!minDate && date < minDate;

              return (
                <button
                  key={i}
                  type="button"
                  disabled={isDisabled}
                  onClick={() => handlePick(date)}
                  className={`aspect-square rounded-lg text-xs font-semibold flex items-center justify-center transition-colors ${
                    isSelected
                      ? "bg-[#163a2c] text-white font-extrabold shadow-sm"
                      : isDisabled
                      ? "text-[#10251d]/20 cursor-not-allowed"
                      : !inMonth
                      ? "text-[#10251d]/25 hover:bg-[#f6f1e4]"
                      : "text-[#10251d] hover:bg-[#f6f1e4]"
                  } ${isToday && !isSelected ? "ring-1 ring-inset ring-[#163a2c]/50" : ""}`}
                >
                  {date.getDate()}
                </button>
              );
            })}
          </div>

          {/* Actions rapides */}
          <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#ece4cf]">
            <button
              type="button"
              onClick={() => {
                onChange("");
                setIsOpen(false);
              }}
              className="text-[11px] font-bold text-[#10251d]/50 hover:text-rose-600 transition-colors"
            >
              Effacer
            </button>
            <button
              type="button"
              onClick={() => handlePick(new Date())}
              className="text-[11px] font-bold text-[#163a2c] hover:underline"
            >
              Aujourd'hui
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
