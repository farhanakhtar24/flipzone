"use client";

import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useQueryParam } from "@/hooks/use-query-params";
import { DEFAULT_SORT, SORT_OPTIONS } from "@/constant/SortOptions";
import { ArrowUpDown } from "lucide-react";

const SortBy = () => {
  const [sortBy, setSortBy] = useQueryParam({
    key: "sortBy",
    defaultValue: DEFAULT_SORT,
    parser: (params) => params.get("sortBy") || DEFAULT_SORT,
    serializer: (value: string) => value,
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="w-[180px] justify-between">
          {SORT_OPTIONS.find((option) => option.value === sortBy)?.label ||
            "Sort by"}
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-[180px]">
        <DropdownMenuRadioGroup value={sortBy} onValueChange={setSortBy}>
          {SORT_OPTIONS.map((option) => (
            <DropdownMenuRadioItem key={option.value} value={option.value}>
              {option.label}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default SortBy;
