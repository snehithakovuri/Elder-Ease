import * as React from "react";
import type { AuthUser, SignInData, SignUpData } from "@/lib/auth";
import { getCurrentUser, signIn as signInImpl, signOut as signOutImpl, signUp as signUpImpl } from "@/lib/auth";

export type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  signIn: (data: SignInData) => Promise<AuthUser>;
  signUp: (data: SignUpData) => Promise<AuthUser>;
  signOut: () => void;
};

export const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function useAuthContext() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
