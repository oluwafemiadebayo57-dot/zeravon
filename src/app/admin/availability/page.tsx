// src/app/admin/availability/page.tsx
"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  serverTimestamp,
} from "firebase/firestore";

type BlockedItem = {
  id: string;
  date: string;
  time: string;
};

export default function ManageAvailabilityPage() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("All Day (Entire Day)");
  const [blockedTimes, setBlockedTimes] = useState<BlockedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const fetchBlocked = async () => {
    try {
      const snap = await getDocs(collection(db, "availability"));
      const items: BlockedItem[] = snap.docs.map((d) => {
        const data = d.data() as any;
        return {
          id: d.id,
          date: data.date ?? "",
          time: data.time ?? "All Day (Entire Day)",
        };
      });
      setBlockedTimes(items);
    } catch (err) {
      console.error("Error loading availability:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBlocked();
  }, []);

  const handleBlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date) return;

    setSaving(true);
    try {
      await addDoc(collection(db, "availability"), {
        date,
        time,
        createdAt: serverTimestamp(),
      });
      setDate("");
      setTime("All Day (Entire Day)");
      await fetchBlocked();
    } catch (err) {
      console.error("Error blocking time:", err);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, "availability", id));
      setBlockedTimes((prev) => prev.filter((item) => item.id !== id));
    } catch (err) {
      console.error("Error removing blocked time:", err);
    }
  };

  return (
    <div>
      <h1 className="admin-page-title">Manage Availability</h1>

      <div className="admin-two-col-grid">
        {/* LEFT CARD: BLOCK DATE/TIME */}
        <div className="admin-card">
          <h2 style={{ fontSize: "1.15rem", marginBottom: "10px" }}>
            Block a Date or Time
          </h2>
          <p className="admin-empty-state" style={{ marginBottom: "20px" }}>
            Block out holidays, lunch breaks, or times you are already booked
            externally.
          </p>

          <form onSubmit={handleBlock}>
            <div className="admin-form-group">
              <label className="admin-label" htmlFor="block-date">
                Date
              </label>
              <input
                id="block-date"
                type="date"
                className="admin-input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>

            <div className="admin-form-group">
              <label className="admin-label" htmlFor="block-time">
                Time
              </label>
              <select
                id="block-time"
                className="admin-select"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              >
                <option value="All Day (Entire Day)">
                  All Day (Entire Day)
                </option>
                <option value="Morning (08:00 - 12:00)">
                  Morning (08:00 - 12:00)
                </option>
                <option value="Afternoon (12:00 - 17:00)">
                  Afternoon (12:00 - 17:00)
                </option>
                <option value="Evening (17:00 - 20:00)">
                  Evening (17:00 - 20:00)
                </option>
              </select>
            </div>

            <button
              type="submit"
              className="admin-btn-primary"
              disabled={saving}
            >
              {saving ? "Blocking..." : "Block Time"}
            </button>
          </form>
        </div>

        {/* RIGHT CARD: BLOCKED TIMES */}
        <div className="admin-card">
          <h2 style={{ fontSize: "1.15rem", marginBottom: "14px" }}>
            Blocked Times
          </h2>

          {loading ? (
            <p className="admin-empty-state">Loading blocked times...</p>
          ) : blockedTimes.length === 0 ? (
            <p className="admin-empty-state">
              You haven&apos;t blocked any times yet.
            </p>
          ) : (
            <div className="admin-list">
              {blockedTimes.map((item) => (
                <div key={item.id} className="admin-list-item">
                  <div>
                    <strong style={{ display: "block", color: "#111" }}>
                      {item.date}
                    </strong>
                    <span style={{ fontSize: "0.9rem", color: "#6b7280" }}>
                      {item.time}
                    </span>
                  </div>
                  <button
                    type="button"
                    className="admin-btn-danger"
                    onClick={() => handleDelete(item.id)}
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}