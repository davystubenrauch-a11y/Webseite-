import type { Metadata } from "next";
import RenderBriefing from "@/components/forms/RenderBriefing";

export const metadata: Metadata = {
  title: "Renderings beauftragen | FOAV",
  description: "Handyfoto hochladen, Wunsch beschreiben, bezahlen: fotorealistische Renderings von leerer Wohnung, Umbau oder Sanierung. 1 Bild 15 €, 3 Bilder 39 €, Rundgang-Film 79 €.",
  alternates: { canonical: "https://www.foav.de/anfrage/renderings" },
};

export default function Page() {
  return <RenderBriefing />;
}
