import type { Metadata } from "next";
import Shop from "@/components/shop/Shop";
import { onlinePay } from "@/lib/stripe";

export const metadata: Metadata = {
  title: "Shop: NFC-Platten direkt bestellen · FOAV München",
  description: "NFC-Platten für Google-Bewertungen (14,90 €, ab 5 Stück 13,90 € und ab 10 Stück 12,90 € pro Stück) direkt bestellen und gebuchte Website-, Werbevideo- oder Rendering-Pakete bezahlen. Festpreis, ohne Abo.",
  alternates: { canonical: "https://www.foav.de/shop" },
};

export const dynamic = "force-dynamic";

export default function Page() {
  return <Shop online={onlinePay()} />;
}
