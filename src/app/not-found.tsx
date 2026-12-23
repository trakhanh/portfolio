import type { Metadata } from "next";
import { NotFoundClient } from "@/components/NotFoundClient";

export const metadata: Metadata = {
  title: "404 — Trà Nguyễn Gia Khánh",
  robots: { index: false, follow: true },
};

export default function NotFound() {
  return <NotFoundClient />;
}
