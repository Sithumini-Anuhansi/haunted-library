import type { Metadata } from "next";
import Navbar from "@/components/Entrance/Navbar";
import ReaderView from "@/components/PDFReader/ReaderView";

export const metadata: Metadata = {
  title: "Reading | Haunted Library",
};

export default function ReaderPage() {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 flex-col bg-hl-black">
        <ReaderView />
      </main>
    </>
  );
}
