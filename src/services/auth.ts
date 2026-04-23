import AsyncStorage from '@react-native-async-storage/async-storage';

const USERS_KEY = 'museroll_users';
const SESSION_KEY = 'museroll_session';

export type User = {
  id: string;
  email: string;
  displayName: string;
  createdAt: string;
};

type StoredUser = User & { passwordHash: string };

// 簡易ハッシュ（本番はbcrypt等を使用）
function simpleHash(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36) + str.length.toString(36);
}

async function getUsers(): Promise<Record<string, StoredUser>> {
  try {
    const raw = await AsyncStorage.getItem(USERS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

async function saveUsers(users: Record<string, StoredUser>): Promise<void> {
  await AsyncStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export async function signUp(
  email: string,
  password: string,
  displayName: string
): Promise<User> {
  const trimEmail = email.trim().toLowerCase();
  if (!trimEmail || !password || !displayName.trim()) {
    throw new Error('全ての項目を入力してください');
  }
  if (password.length < 6) {
    throw new Error('パスワードは6文字以上にしてください');
  }

  const users = await getUsers();
  if (Object.values(users).some(u => u.email === trimEmail)) {
    throw new Error('このメールアドレスは既に登録されています');
  }

  const id = 'u_' + Date.now();
  const user: StoredUser = {
    id,
    email: trimEmail,
    displayName: displayName.trim(),
    passwordHash: simpleHash(password),
    createdAt: new Date().toISOString(),
  };

  users[id] = user;
  await saveUsers(users);
  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(id));

  const { passwordHash: _, ...publicUser } = user;
  return publicUser;
}

export async function signIn(email: string, password: string): Promise<User> {
  const trimEmail = email.trim().toLowerCase();
  const users = await getUsers();
  const stored = Object.values(users).find(u => u.email === trimEmail);

  if (!stored || stored.passwordHash !== simpleHash(password)) {
    throw new Error('メールアドレスまたはパスワードが違います');
  }

  await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(stored.id));
  const { passwordHash: _, ...publicUser } = stored;
  return publicUser;
}

export async function signOut(): Promise<void> {
  await AsyncStorage.removeItem(SESSION_KEY);
}

export async function getCurrentUser(): Promise<User | null> {
  try {
    const raw = await AsyncStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const id = JSON.parse(raw);
    const users = await getUsers();
    const stored = users[id];
    if (!stored) return null;
    const { passwordHash: _, ...publicUser } = stored;
    return publicUser;
  } catch {
    return null;
  }
}
