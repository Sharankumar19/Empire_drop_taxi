"use client";

import { useEffect } from "react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { FloatingButtons } from "@/components/layout/floating-buttons";
import { BottomNav } from "@/components/layout/bottom-nav";
import { RouteProgress } from "@/components/layout/route-progress";
import { SplashScreen } from "@/components/splash/splash-screen";

export function Shell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    document.documentElement.classList.add("splash-done");
  }, []);

  return (
    <>
      <SplashScreen />
      <a
        href="#main-content"
        className="sr-only z-[100] bg-brand px-4 py-2 text-sm font-bold text-brand-foreground focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>
      <Navbar />
      <RouteProgress />
      <main
        id="main-content"
        className="min-h-[60vh] pb-24 md:pb-0"
      >
        {children}
      </main>
      <Footer />
      <FloatingButtons />
      <BottomNav />
    </>
  );
}