"use client";

import { createContext, useContext } from "react";
import type { HanjaItem } from "@/lib/types";

export const HanjaPoolContext = createContext<HanjaItem[]>([]);
export function useHanjaPool() {
  return useContext(HanjaPoolContext);
}
