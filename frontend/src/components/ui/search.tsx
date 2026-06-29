/* eslint-disable */
// @ts-nocheck
import React from "react";
import { SearchIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input, type InputProps } from "./input";

const Search = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    return (
      <div className={cn("relative", className)}>
        <SearchIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-text-secondary)]" />
        <Input
          type="search"
          placeholder="Search..."
          className="pl-9"
          ref={ref}
          {...props}
        />
      </div>
    );
  }
);
Search.displayName = "Search";

export { Search };
