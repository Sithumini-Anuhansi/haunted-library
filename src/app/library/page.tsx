import type { Metadata } from "next";
import LibraryDashboard from "@/components/Bookshelf/LibraryDashboard";
import Navbar from "@/components/Entrance/Navbar";

export const metadata: Metadata = {
  title: "The Grand Library | Haunted Library",
  description: "Your collection of forbidden knowledge.",
};

export default function LibraryPage() {
  return (
    <>
      <Navbar />
      <main className="flex flex-1 flex-col bg-hl-black">
        <LibraryDashboard />
      </main>
    </>
  );
}
