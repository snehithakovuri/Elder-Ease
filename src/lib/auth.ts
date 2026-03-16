export type AuthUser = {
  id: string;
  name: string;
  email: string;
};

export type SignInData = {
  email: string;
  password: string;
};

export type SignUpData = {
  name: string;
  email: string;
  password: string;
};

type StoredUser = AuthUser & {
  password: string;
};

// In-memory store; cleared on refresh.
const usersStore: StoredUser[] = [];
let currentSession: AuthUser | null = null;

export function getCurrentUser(): AuthUser | null {
  return currentSession;
}

export async function signUp({ name, email, password }: SignUpData): Promise<AuthUser> {
  // Simulate async work
  await new Promise((resolve) => setTimeout(resolve, 200));

  const normalizedEmail = email.trim().toLowerCase();
  const existing = usersStore.find((user) => user.email === normalizedEmail);
  if (existing) {
    throw new Error("An account with that email already exists.");
  }

  const newUser: StoredUser = {
    id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
    name: name.trim(),
    email: normalizedEmail,
    password,
  };

  usersStore.push(newUser);

  const result: AuthUser = {
    id: newUser.id,
    name: newUser.name,
    email: newUser.email,
  };

  currentSession = result;
  return result;
}

export async function signIn({ email, password }: SignInData): Promise<AuthUser> {
  await new Promise((resolve) => setTimeout(resolve, 150));

  const normalizedEmail = email.trim().toLowerCase();
  const existing = usersStore.find((user) => user.email === normalizedEmail);

  if (!existing || existing.password !== password) {
    throw new Error("Invalid email or password.");
  }

  const result: AuthUser = {
    id: existing.id,
    name: existing.name,
    email: existing.email,
  };

  currentSession = result;
  return result;
}

export function signOut() {
  currentSession = null;
}
