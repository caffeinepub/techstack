import { createContext, useContext, useEffect, useState } from "react";
import type { AppRole } from "../types";

interface RoleContextValue {
  role: AppRole;
  setRole: (role: AppRole) => void;
  isAdmin: boolean;
  isMember: boolean;
  isIntern: boolean;
  isLoading: boolean;
  refetch: () => void;
}

const RoleContext = createContext<RoleContextValue>({
  role: "member",
  setRole: () => {},
  isAdmin: false,
  isMember: true,
  isIntern: false,
  isLoading: false,
  refetch: () => {},
});

export function RoleProvider({
  principal,
  children,
}: {
  principal: string;
  children: React.ReactNode;
}) {
  const storageKey = `taskflow_role_${principal}`;
  const [role, setRoleState] = useState<AppRole>(() => {
    return (localStorage.getItem(storageKey) as AppRole) || "member";
  });

  useEffect(() => {
    const saved = localStorage.getItem(storageKey) as AppRole | null;
    if (saved) setRoleState(saved);
  }, [storageKey]);

  const setRole = (r: AppRole) => {
    setRoleState(r);
    localStorage.setItem(storageKey, r);
  };

  return (
    <RoleContext.Provider
      value={{
        role,
        setRole,
        isAdmin: role === "admin",
        isMember: role === "member",
        isIntern: role === "intern",
        isLoading: false,
        refetch: () => {},
      }}
    >
      {children}
    </RoleContext.Provider>
  );
}

export function useRole() {
  return useContext(RoleContext);
}
