"use client";
import { useEffect } from "react";
import { startSync } from "@/lib/sync";

/** Chạy ngầm ở mọi trang, kể cả lúc đang học bài. */
export function AutoSync() {
  useEffect(startSync, []);
  return null;
}
