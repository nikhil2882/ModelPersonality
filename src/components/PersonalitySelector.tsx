"use client";

import type { Personality } from "@/lib/types";

interface PersonalitySelectorProps {
  personalities: Personality[];
  selected: string | null;
  onSelect: (id: string) => void;
  disabled?: boolean;
}

export function PersonalitySelector({
  personalities,
  selected,
  onSelect,
  disabled,
}: PersonalitySelectorProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
      {personalities.map((p) => {
        const isSelected = selected === p.id;
        return (
          <button
            key={p.id}
            onClick={() => onSelect(p.id)}
            disabled={disabled}
            className={`
              relative p-4 rounded-xl border-2 text-left transition-all duration-200
              ${
                isSelected
                  ? "border-indigo-500 bg-indigo-50 shadow-md shadow-indigo-100"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-sm"
              }
              ${disabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}
            `}
          >
            <div className="text-2xl mb-2">{p.emoji}</div>
            <div className="font-semibold text-gray-900 text-sm">
              {p.name}
            </div>
            <div className="text-xs text-gray-500 mt-1 line-clamp-2">
              {p.description}
            </div>
            {isSelected && (
              <div className="absolute top-2 right-2 w-2 h-2 rounded-full bg-indigo-500" />
            )}
          </button>
        );
      })}
    </div>
  );
}
