import type { Metadata } from "next";
import Invoice from "@/components/rechnung/Invoice";

// Internal tool for the founders: write an invoice (auf Rechnung bestellt), print it as PDF.
// Not linked anywhere, not indexed. Nothing is sent to the server: data stays in this browser.
export const metadata: Metadata = { title: "Rechnung schreiben | FOAV intern", robots: { index: false, follow: false } };

export default function Page() {
  return <Invoice />;
}
