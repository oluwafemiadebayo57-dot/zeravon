// src/app/admin/layout.tsx
"use client";

import { useEffect, useState } from "react";
import { auth } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        setLoading(false);
      } else {
        setUser(null);
        if (pathname !== "/admin/login") {
          router.push("/admin/login");
        }
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, [router, pathname]);

  useEffect(() => {
    setIsSidebarOpen(false);
  }, [pathname]);

  if (loading) return <div style={{ padding: "50px", textAlign: "center", fontFamily: "var(--font-heading)" }}>Loading Admin...</div>;
  if (!user && pathname === "/admin/login") return <>{children}</>;
  if (!user) return null;

  const handleLogout = () => {
    signOut(auth);
    router.push("/admin/login");
  };

  const navItems = [
    { name: "Overview", path: "/admin" },
    { name: "Leads", path: "/admin/leads" },
    { name: "Bookings", path: "/admin/bookings" },
    { name: "Availability", path: "/admin/availability" },
    { name: "Services", path: "/admin/services" },
    { name: "Settings", path: "/admin/settings" },
  ];

  return (
    <>
      {/* MOBILE TOP BAR */}
      <div className="admin-mobile-header">
        <h2 style={{ fontSize: "1.2rem", fontFamily: "var(--font-heading)", color: "white", margin: 0 }}>
          Zeravon<span style={{ color: "var(--primary)" }}>.</span>
        </h2>
        <button 
          onClick={() => setIsSidebarOpen(true)}
          style={{ background: "none", border: "none", cursor: "pointer", padding: "10px" }}
        >
          <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <line x1="3" y1="12" x2="21" y2="12"></line>
            <line x1="3" y1="6" x2="21" y2="6"></line>
            <line x1="3" y1="18" x2="21" y2="18"></line>
          </svg>
        </button>
      </div>

      {/* MOBILE OVERLAY */}
      {isSidebarOpen && (
        <div 
          className="admin-overlay" 
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <div className="admin-wrapper">
        {/* SIDEBAR */}
        <aside className={`admin-sidebar ${isSidebarOpen ? "open" : ""}`}>
          <div style={{ padding: "30px 20px", borderBottom: "1px solid #374151", position: "relative" }}>
            <h2 style={{ fontSize: "1.5rem", fontFamily: "var(--font-heading)", color: "white", margin: 0 }}>Zeravon<span style={{ color: "var(--primary)" }}>.</span></h2>
            <p style={{ fontSize: "0.8rem", color: "#9CA3AF", marginTop: "4px", margin: 0 }}>Admin Portal</p>
            <button className="mobile-close-btn" onClick={() => setIsSidebarOpen(false)}>✕</button>
          </div>

          <nav style={{ flex: 1, padding: "20px 0", overflowY: "auto" }}>
            {navItems.map((item) => {
              const isActive = pathname === item.path;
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

          <div style={{ padding: "20px", borderTop: "1px solid #374151" }}>
            <button onClick={handleLogout} style={{ width: "100%", padding: "12px", backgroundColor: "transparent", color: "#F87171", border: "1px solid #F87171", borderRadius: "6px", cursor: "pointer", fontWeight: 600 }}>
              Log Out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="admin-content">
          {children}
        </main>
      </div>

      {/* GLOBAL CSS FOR ADMIN LAYOUT */}
      <style jsx global>{`
        /* Reset for admin routes */
        body { background-color: #F3F4F6; }
        
        .admin-wrapper {
          display: flex;
          min-height: 100vh;
          width: 100%;
        }

        .admin-mobile-header {
          display: none; /* Hidden on desktop */
        }

        .admin-sidebar {
          width: 260px;
          background-color: var(--secondary);
          color: white;
          display: flex;
          flex-direction: column;
          position: fixed;
          top: 0;
          bottom: 0;
          left: 0;
          z-index: 50;
          transition: transform 0.3s ease;
        }

        .admin-nav-link {
          display: block;
          padding: 14px 24px;
          color: #D1D5DB;
          font-weight: 500;
          border-left: 4px solid transparent;
          transition: all 0.2s;
        }

        .admin-nav-link:hover {
          background-color: rgba(255,255,255,0.05);
          color: white;
        }

        .admin-nav-link.active {
          background-color: var(--primary);
          color: #111;
          font-weight: 700;
          border-left-color: white;
        }

        .admin-content {
          flex: 1;
          margin-left: 260px; /* Offset for sidebar on desktop */
          padding: 40px;
          overflow-x: hidden;
        }

        .mobile-close-btn {
          display: none;
        }

        /* --- MOBILE STYLES --- */
        @media (max-width: 1023px) {
          .admin-mobile-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            background-color: var(--secondary);
            padding: 10px 20px;
            position: fixed;
            top: 0;
            left: 0;
            right: 0;
            z-index: 40;
            height: 60px;
          }

          .admin-sidebar {
            transform: translateX(-100%); /* Hide off-screen */
            z-index: 100;
            width: 280px;
          }

          .admin-sidebar.open {
            transform: translateX(0); /* Slide in */
          }

          .admin-overlay {
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.6);
            backdrop-filter: blur(2px);
            z-index: 90;
          }

          .mobile-close-btn {
            display: block;
            position: absolute;
            top: 15px;
            right: 15px;
            background: none;
            border: none;
            color: #9CA3AF;
            font-size: 1.5rem;
            cursor: pointer;
          }

          .admin-content {
            margin-left: 0;
            margin-top: 60px; /* Offset for mobile header */
            padding: 20px;
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}