import * as React from "react";

import type { AuthUser, SignInData, SignUpData } from "@/lib/auth";
import { getCurrentUser, signIn as signInImpl, signOut as signOutImpl, signUp as signUpImpl } from "@/lib/auth";
import { AuthContext } from "@/hooks/auth-context";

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
