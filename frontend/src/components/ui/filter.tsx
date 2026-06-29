/* eslint-disable */
// @ts-nocheck
import React from "react";
import { Filter as FilterIcon } from "lucide-react";
import { Button } from "./button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuLabel,
  DropdownMenuSeparator,
} from "./dropdown-menu";

interface FilterOption {
  label: string;
  value: string;
}

interface FilterProps {
  label: string;
  options: FilterOption[];
  value?: string;
  onChange?: (value: string) => void;
}

export function Filter({ label, options, value, onChange }: FilterProps) {
  const selectedOption = options.find((opt) => opt.value === value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="default" className="gap-2">
          <FilterIcon className="h-4 w-4 text-[var(--color-text-secondary)]" />
          <span className="text-[var(--color-text-secondary)]">{label}</span>
          {selectedOption && (
            <>
              <div className="h-4 w-[1px] bg-[var(--color-border)] mx-1" />
              <span className="font-semibold text-[var(--color-text-primary)]">
                {selectedOption.label}
              </span>
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[200px]">
        <DropdownMenuLabel>Filter by {label}</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          className="cursor-pointer"
          onClick={() => onChange?.("")}
        >
          All
        </DropdownMenuItem>
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            className="cursor-pointer"
            onClick={() => onChange?.(option.value)}
          >
            {option.label}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
