"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check } from "lucide-react";

export interface SelectOption {
  value: string;
  label: string;
  sublabel?: string;
  icon?: any;
}

interface CustomSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  disabled?: boolean;
}

export function CustomSelect({
  options,
  value,
  onChange,
  placeholder = "Sélectionner...",
  className = "",
  disabled = false,
}: CustomSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((o) => o.value === value);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isOpen]);

  const handleSelect = (val: string) => {
    onChange(val);
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Bouton Déclencheur */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full py-2.5 px-3.5 rounded-xl border border-[#ece4cf] bg-white text-[#10251d] text-xs font-bold flex items-center justify-between transition-all shadow-[0_1px_3px_rgba(16,37,29,0.02)] hover:border-[#163a2c] focus:outline-none focus:ring-2 focus:ring-[#163a2c]/20 ${
          isOpen ? "border-[#163a2c] ring-2 ring-[#163a2c]/20" : ""
        } ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
      >
        <span className="truncate text-left flex items-center gap-2">
          {selectedOption?.icon && (
            <selectedOption.icon className="w-3.5 h-3.5 text-[#163a2c] shrink-0" />
          )}
          <span>{selectedOption ? selectedOption.label : placeholder}</span>
        </span>
        <ChevronDown
          className={`w-4 h-4 text-[#10251d]/50 transition-transform duration-200 shrink-0 ml-2 ${
            isOpen ? "rotate-180 text-[#163a2c]" : ""
          }`}
        />
      </button>

      {/* Menu Déroulant Élégant */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1.5 bg-white rounded-xl border border-[#ece4cf] shadow-[0_10px_25px_-5px_rgba(16,37,29,0.1),0_8px_10px_-6px_rgba(16,37,29,0.05)] p-1.5 z-50 animate-in fade-in zoom-in-95 duration-150 max-h-60 overflow-y-auto">
          {options.map((option) => {
            const isSelected = option.value === value;
            const Icon = option.icon;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => handleSelect(option.value)}
                className={`w-full px-3 py-2 rounded-lg text-xs font-semibold flex items-center justify-between transition-colors text-left ${
                  isSelected
                    ? "bg-[#163a2c] text-white font-bold"
                    : "text-[#10251d] hover:bg-[#f6f1e4] hover:text-[#163a2c]"
                }`}
              >
                <div className="flex items-center gap-2 truncate pr-2">
                  {Icon && (
                    <Icon
                      className={`w-3.5 h-3.5 shrink-0 ${
                        isSelected ? "text-[#f2b33d]" : "text-[#163a2c]"
                      }`}
                    />
                  )}
                  <div>
                    <p className="truncate leading-tight">{option.label}</p>
                    {option.sublabel && (
                      <p
                        className={`text-[10px] ${
                          isSelected ? "text-emerald-200" : "text-[#10251d]/50"
                        }`}
                      >
                        {option.sublabel}
                      </p>
                    )}
                  </div>
                </div>

                {isSelected && (
                  <Check className="w-3.5 h-3.5 text-[#f2b33d] shrink-0" />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
