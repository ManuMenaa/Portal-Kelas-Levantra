import type { ReactNode } from "react";
import AuthModal from "./AuthModal";
import Footer from "./Footer";
import Navbar from "./Navbar";
import ToastRegion from "./ToastRegion";

interface AppShellProps {
  children: ReactNode;
}

export default function AppShell({ children }: AppShellProps) {
  return (
    <>
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <a
          href="#konten-utama"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:inline-flex focus:min-h-11 focus:items-center focus:justify-center focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-primary-foreground focus:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
        >
          Loncat ke konten utama
        </a>

        <Navbar />

        <main
          id="konten-utama"
          tabIndex={-1}
          className="flex-1 scroll-mt-16 outline-none"
        >
          {children}
        </main>

        <Footer />
      </div>

      <AuthModal />
      <ToastRegion />
    </>
  );
}
