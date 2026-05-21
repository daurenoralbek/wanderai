import 'server-only';
import fs from 'node:fs';
import path from 'node:path';

export type StoredUser = {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  createdAt: number;
};

export interface UserStore {
  findByEmail(email: string): Promise<StoredUser | null>;
  findById(id: string): Promise<StoredUser | null>;
  create(user: StoredUser): Promise<void>;
}

// ---------- JSON file store (local dev) ----------

const DATA_DIR = path.join(process.cwd(), 'data');
const USERS_PATH = path.join(DATA_DIR, 'users.json');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
}

function readUsersFile(): StoredUser[] {
  ensureDataDir();
  if (!fs.existsSync(USERS_PATH)) return [];
  try {
    const text = fs.readFileSync(USERS_PATH, 'utf8');
    const parsed = JSON.parse(text);
    return Array.isArray(parsed) ? (parsed as StoredUser[]) : [];
  } catch {
    return [];
  }
}

function writeUsersFile(users: StoredUser[]) {
  ensureDataDir();
  const tmp = USERS_PATH + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(users, null, 2), 'utf8');
  fs.renameSync(tmp, USERS_PATH);
}

const fileStore: UserStore = {
  async findByEmail(email) {
    const lower = email.toLowerCase();
    return readUsersFile().find((u) => u.email.toLowerCase() === lower) || null;
  },
  async findById(id) {
    return readUsersFile().find((u) => u.id === id) || null;
  },
  async create(user) {
    const users = readUsersFile();
    if (
      users.some((u) => u.email.toLowerCase() === user.email.toLowerCase())
    ) {
      throw new Error('exists');
    }
    users.push(user);
    writeUsersFile(users);
  },
};

// ---------- Redis store (production: Vercel/Upstash) ----------

function hasRedisConfig(): boolean {
  return Boolean(
    (process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN) ||
      (process.env.UPSTASH_REDIS_REST_URL &&
        process.env.UPSTASH_REDIS_REST_TOKEN)
  );
}

let _redisStorePromise: Promise<UserStore> | null = null;

function getRedisStore(): Promise<UserStore> {
  if (!_redisStorePromise) {
    _redisStorePromise = (async () => {
      const { Redis } = await import('@upstash/redis');
      // @upstash/redis auto-discovers UPSTASH_REDIS_REST_URL/TOKEN
      // and also accepts the KV_REST_API_* names if explicitly passed.
      const url =
        process.env.UPSTASH_REDIS_REST_URL || process.env.KV_REST_API_URL;
      const token =
        process.env.UPSTASH_REDIS_REST_TOKEN || process.env.KV_REST_API_TOKEN;
      if (!url || !token) {
        throw new Error(
          'Redis env vars are not fully configured. Need UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN (or KV_REST_API_URL / KV_REST_API_TOKEN).'
        );
      }
      const redis = new Redis({ url, token });

      const userKey = (id: string) => `wanderai:user:${id}`;
      const emailKey = (email: string) =>
        `wanderai:email:${email.toLowerCase()}`;

      const store: UserStore = {
        async findByEmail(email) {
          const id = await redis.get<string>(emailKey(email));
          if (!id) return null;
          const u = await redis.get<StoredUser>(userKey(id));
          return u || null;
        },
        async findById(id) {
          const u = await redis.get<StoredUser>(userKey(id));
          return u || null;
        },
        async create(user) {
          const eKey = emailKey(user.email);
          const existing = await redis.get<string>(eKey);
          if (existing) throw new Error('exists');
          await redis.set(userKey(user.id), user);
          await redis.set(eKey, user.id);
        },
      };
      return store;
    })();
  }
  return _redisStorePromise;
}

// ---------- Public API ----------

export async function getUserStore(): Promise<UserStore> {
  if (hasRedisConfig()) return getRedisStore();
  return fileStore;
}

export function isProductionStoreConfigured(): boolean {
  return hasRedisConfig();
}
