// src/app/admin/layout.tsx
"use client";

import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import type { User } from "firebase/auth";
import { AdminAuthProvider } from "./AdminAuthContext";
import "./admin.css";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setLoading(false);

      if (!currentUser && pathname !== "/admin/login") {
        router.replace("/admin/login");
      }
    });
    return () => unsubscribe();
  }, [router, pathname]);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  const handleLogout = async () => {
    await signOut(auth);
    router.replace("/admin/login");
  };

  const navItems = [
    { name: "Overview", path: "/admin" },
    { name: "Leads", path: "/admin/leads" },
    { name: "Bookings", path: "/admin/bookings" },
    { name: "Availability", path: "/admin/availability" },
    { name: "Services", path: "/admin/services" },
    { name: "Settings", path: "/admin/settings" },
  ];

  // Login page renders without admin shell, but still renders {children}
  if (pathname === "/admin/login") {
    return (
      <AdminAuthProvider value={{ user, loading }}>
        {children}
      </AdminAuthProvider>
    );
  }

  const isAuthPending = loading || !user;

  return (
    <AdminAuthProvider value={{ user, loading }}>
      <div className="admin-shell">
        {/* MOBILE TOP BAR */}
        <div className="admin-mobile-header">
          <h2 className="admin-mobile-brand">
            Zeravon<span style={{ color: "var(--primary)" }}>.</span>
          </h2>
          <button
            type="button"
            className="admin-hamburger"
            aria-label="Open admin menu"
            aria-expanded={isSidebarOpen}
            onClick={() => setIsSidebarOpen(true)}
          >
            <svg
              width="28"
              height="28"
              viewBox="0 0 24 24"
              fill="none"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="3" y1="12" x2="21" y2="12" />
              <line x1="3" y1="6" x2="21" y2="6" />
              <line x1="3" y1="18" x2="21" y2="18" />
            </svg>
          </button>
        </div>

        {/* MOBILE OVERLAY */}
        {isSidebarOpen && (
          <div
            className="admin-overlay"
            onClick={() => setIsSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        <div className="admin-wrapper">
          {/* SIDEBAR */}
          <aside className={`admin-sidebar ${isSidebarOpen ? "open" : ""}`}>
            <div className="admin-sidebar-header">
              <h2 className="admin-sidebar-brand">
                Zeravon<span style={{ color: "var(--primary)" }}>.</span>
              </h2>
              <p className="admin-sidebar-subtitle">Admin Portal</p>
              <button
                type="button"
                className="mobile-close-btn"
                aria-label="Close menu"
                onClick={() => setIsSidebarOpen(false)}
              >
                ✕
              </button>
            </div>

            <nav className="admin-nav">
              {navItems.map((item) => {
                const isActive =
                  pathname === item.path ||
                  (item.path !== "/admin" && pathname.startsWith(item.path));

                return (
                  <Link
                    key={item.path}
                    href={item.path}
                    className={`admin-nav-link ${isActive ? "active" : ""}`}
                  >
                    {item.name}
                  </Link>
                );
              })}
            </nav>

            <div className="admin-sidebar-footer">
              <button onClick={handleLogout} className="admin-logout-btn">
                Log Out
              </button>
            </div>
          </aside>

          {/* MAIN CONTENT — always renders {children} so Next.js never drops the segment */}
          <main
            className={`admin-content ${isAuthPending ? "admin-content-hidden" : ""}`}
            aria-hidden={isAuthPending}
          >
            {children}
          </main>
        </div>

        {isAuthPending && (
          <div className="admin-auth-overlay">
            {loading ? "Loading Admin..." : "Redirecting to login..."}
          </div>
        )}
      </div>
    </AdminAuthProvider>
  );
}