import * as React from "react";
import type { AuthUser, SignInData, SignUpData } from "@/lib/auth";
import { getCurrentUser, signIn as signInImpl, signOut as signOutImpl, signUp as signUpImpl } from "@/lib/auth";

type AuthContextValue = {
  user: AuthUser | null;
  loading: boolean;
  signIn: (data: SignInData) => Promise<AuthUser>;
  signUp: (data: SignUpData) => Promise<AuthUser>;
  signOut: () => void;
};

const AuthContext = React.createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = React.useState<AuthUser | null>(() => getCurrentUser());
  const [loading, setLoading] = React.useState(false);

  const signIn = React.useCallback(async (data: SignInData) => {
    setLoading(true);
    try {
      const signedInUser = await signInImpl(data);
      setUser(signedInUser);
      return signedInUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const signUp = React.useCallback(async (data: SignUpData) => {
    setLoading(true);
    try {
      const newUser = await signUpImpl(data);
      setUser(newUser);
      return newUser;
    } finally {
      setLoading(false);
    }
  }, []);

  const signOut = React.useCallback(() => {
    signOutImpl();
    setUser(null);
  }, []);

  const value = React.useMemo(
    () => ({ user, loading, signIn, signUp, signOut }),
    [user, loading, signIn, signUp, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = React.useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
