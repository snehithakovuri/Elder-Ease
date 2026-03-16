import { useAuthContext } from "@/hooks/auth-context";

export function useAuth() {
  return useAuthContext();
}
