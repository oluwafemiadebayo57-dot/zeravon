// src/app/admin/AdminAuthContext.tsx
"use client";

import { createContext, useContext } from "react";
import type { User } from "firebase/auth";

type AdminAuthContextValue = {
  user: User | null;
  loading: boolean;
};

const AdminAuthContext = createContext<AdminAuthContextValue>({
  user: null,
  loading: true,
});

export const AdminAuthProvider = AdminAuthContext.Provider;

export function useAdminAuth() {
  return useContext(AdminAuthContext);
}