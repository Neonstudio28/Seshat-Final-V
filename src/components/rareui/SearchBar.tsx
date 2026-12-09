// Copied from RareUI SearchBar (MIT), adapted from inline SVG/text clear to Reicons and local CSS.
"use client";

import { useRef } from "react";
import { SearchNormal, Xmark } from "reicon-react";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function SearchBar({ value, onChange, placeholder = "Search components...", ariaLabel = "Search", className = "" }: SearchBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <div className={`rare-search${className ? ` ${className}` : ""}`}>
      <SearchNormal size={16} weight="Outline" strokeWidth={2} aria-hidden className="rare-search__icon" />
      <input
        ref={inputRef}
        type="search"
        role="searchbox"
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className="rare-search__input"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange("");
            inputRef.current?.focus();
          }}
          className="rare-search__clear"
        >
          <Xmark size={13} weight="Outline" strokeWidth={2} aria-hidden />
        </button>
      ) : null}
    </div>
  );
}
