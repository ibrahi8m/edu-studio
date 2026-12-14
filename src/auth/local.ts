import type { CurrentUser, Role } from './types';

/**
 * 1.5.0 — local accounts (this device, works offline).
 *
 * Passwords are never stored: only a PBKDF2-SHA-256 hash (210 000 iterations, 16-byte random salt).
 * Every protected operation re-reads the signed-in account from storage and checks its role here;
 * hiding a button is never the only protection.
 *
 * Honest limit: everything lives in this browser's storage on this device. Someone with full access to
 * the device and the browser's developer tools can read or change local data. Server-side protection
 * needs the cloud mode (Supabase) — see cloud.ts and docs/SUPABASE_SETUP.md.
 */

const STORE_KEY = 'ibrahi8m.accounts.v1';
const SESSION_KEY = 'ibrahi8m.session.v1';
export const ITERATIONS = 210_000;
export const SESSION_HOURS = 12;
const MAX_FAILS = 5;
const LOCK_MS = 60_000;

export interface LocalAccount {
  id: string;
  username: string;
  displayName: string;
  role: Role;
  salt: string;
  hash: string;
  iterations: number;
  /** Changes on sign-out everywhere / password change: older sessions stop working. */
  nonce: string;
  disabled?: boolean;
  learnerName?: string;
  /** SECURE ME: a student's picture password (3 pictures in order), stored only as a PBKDF2 hash. */
  pic?: { salt: string; hash: string; iterations: number };
  /** SECURE ME: the starter pictures the teacher prints on the student's card. Removed once the student picks their own. */
  starterPics?: string[];
  /** SECURE ME: a guardian (agent) who joined from the cover with a name, a character and a colour. No secret. */
  agent?: { avatar: string; color: string; no: number };
  /** SECURE ME: the teacher (or admin) this student belongs to. */
  teacherId?: string;
  failed?: number;
  lockedUntil?: number;
  createdAt: number;
  updatedAt: number;
}

interface Store {
  v: 1;
  accounts: LocalAccount[];
  /** Hash of the owner's one-time recovery code (shown once, at setup). */
  recovery?: { salt: string; hash: string; iterations: number };
  /** 1.6.0: «إنشاء حساب جديد» on the sign-in screen (always a student). Allowed unless the admin turns it off. */
  selfSignup?: boolean;
}

interface Session {
  accountId: string;
  nonce: string;
  issuedAt: number;
  expiresAt: number;
}

export class AuthError extends Error {
  constructor(
    message: string,
    public code: 'invalid' | 'locked' | 'disabled' | 'forbidden' | 'weak' | 'exists' | 'expired' | 'last-admin' | 'not-found' | 'storage',
  ) {
    super(message);
  }
}

/* ───────── storage ───────── */

function read(): Store {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return { v: 1, accounts: [] };
    const s = JSON.parse(raw) as Store;
    if (s && s.v === 1 && Array.isArray(s.accounts)) return s;
  } catch {
    /* fall through */
  }
  return { v: 1, accounts: [] };
}
function write(s: Store) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(s));
  } catch {
    throw new AuthError('تعذّر الحفظ في تخزين المتصفح (قد يكون ممتلئًا أو محظورًا).', 'storage');
  }
}
function readSession(): Session | null {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as Session) : null;
  } catch {
    return null;
  }
}
function writeSession(s: Session | null) {
  try {
    if (s) localStorage.setItem(SESSION_KEY, JSON.stringify(s));
    else localStorage.removeItem(SESSION_KEY);
  } catch {
    /* storage blocked: the session lives only until the page closes */
  }
}

/* ───────── crypto ───────── */

const b64 = (u: Uint8Array) => btoa(String.fromCharCode(...u));
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
const randomB64 = (n: number) => b64(crypto.getRandomValues(new Uint8Array(n)));
export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : randomB64(12));

export async function hashPassword(password: string, salt: string, iterations = ITERATIONS): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(salt), iterations }, key, 256);
  return b64(new Uint8Array(bits));
}
/** Constant-time comparison of two base64 hashes. */
function same(a: string, b: string) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

/* ───────── rules ───────── */

export const normalizeUsername = (u: string) => u.trim().toLowerCase();
export function checkUsername(u: string): string | null {
  const n = normalizeUsername(u);
  if (n.length < 3 || n.length > 40) return 'اسم المستخدم من 3 إلى 40 حرفًا.';
  if (!/^[\p{L}\p{N}._@-]+$/u.test(n)) return 'اسم المستخدم: حروف وأرقام و . _ - @ فقط، دون مسافات.';
  return null;
}
export function checkPassword(p: string): string | null {
  if (p.length < 8) return 'كلمة المرور 8 أحرف على الأقل.';
  if (p.length > 200) return 'كلمة المرور طويلة جدًا.';
  if (!/\p{L}/u.test(p) || !/\p{N}/u.test(p)) return 'كلمة المرور تحتاج حروفًا وأرقامًا معًا.';
  return null;
}

const toUser = (a: LocalAccount): CurrentUser => ({ id: a.id, login: a.username, displayName: a.displayName, role: a.role, mode: 'local', learnerName: a.learnerName });

/* ───────── public API ───────── */

export const hasAccounts = () => read().accounts.length > 0;

/** The signed-in account, re-checked against storage every time (disabled, deleted, signed out elsewhere, expired). */
export function currentAccount(): LocalAccount | null {
  const s = readSession();
  if (!s) return null;
  const a = read().accounts.find((x) => x.id === s.accountId);
  if (!a || a.disabled || a.nonce !== s.nonce || Date.now() > s.expiresAt) return null;
  return a;
}
export function sessionExpired(): boolean {
  const s = readSession();
  return !!s && Date.now() > s.expiresAt;
}
export const currentUser = (): CurrentUser | null => {
  const a = currentAccount();
  return a ? toUser(a) : null;
};
/** Extends an active session (sliding expiry). */
export function touchSession() {
  const s = readSession();
  if (s && currentAccount()) writeSession({ ...s, expiresAt: Date.now() + SESSION_HOURS * 3600_000 });
}

/** Throws unless the signed-in account has one of the roles. Returns it. */
export function requireRole(...roles: Role[]): LocalAccount {
  const a = currentAccount();
  if (!a) throw new AuthError('انتهت الجلسة. سجّل الدخول من جديد.', 'expired');
  if (!roles.includes(a.role)) throw new AuthError('لا تملك صلاحية تنفيذ هذه العملية.', 'forbidden');
  return a;
}

/** First run: the owner creates the admin account. Possible only while no account exists. Returns the recovery code. */
export async function setupOwner(input: { username: string; displayName: string; password: string }): Promise<string> {
  const store = read();
  if (store.accounts.length) throw new AuthError('يوجد حساب أدمن بالفعل.', 'exists');
  const e = checkUsername(input.username) ?? checkPassword(input.password);
  if (e) throw new AuthError(e, 'weak');
  const salt = randomB64(16);
  const now = Date.now();
  const admin: LocalAccount = {
    id: newId(),
    username: normalizeUsername(input.username),
    displayName: input.displayName.trim().slice(0, 80) || input.username.trim(),
    role: 'admin',
    salt,
    hash: await hashPassword(input.password, salt),
    iterations: ITERATIONS,
    nonce: randomB64(12),
    createdAt: now,
    updatedAt: now,
  };
  const { code, recovery } = await newRecovery();
  write({ v: 1, accounts: [admin], recovery });
  writeSession({ accountId: admin.id, nonce: admin.nonce, issuedAt: now, expiresAt: now + SESSION_HOURS * 3600_000 });
  return code;
}

export async function login(username: string, password: string): Promise<CurrentUser> {
  const store = read();
  const a = store.accounts.find((x) => x.username === normalizeUsername(username));
  // same message for unknown user and wrong password
  const invalid = new AuthError('اسم المستخدم أو كلمة المرور غير صحيحة.', 'invalid');
  if (!a) {
    await hashPassword(password, randomB64(16)); // similar timing
    throw invalid;
  }
  if (a.lockedUntil && Date.now() < a.lockedUntil) throw new AuthError(`محاولات كثيرة خاطئة. حاول بعد ${Math.ceil((a.lockedUntil - Date.now()) / 1000)} ثانية.`, 'locked');
  if (a.disabled) throw new AuthError('هذا الحساب موقوف. تواصل مع صاحب المشروع.', 'disabled');
  const ok = same(await hashPassword(password, a.salt, a.iterations), a.hash);
  const fresh = read(); // re-read: another tab may have changed it
  const acc = fresh.accounts.find((x) => x.id === a.id)!;
  if (!ok) {
    acc.failed = (acc.failed ?? 0) + 1;
    if (acc.failed >= MAX_FAILS) {
      acc.lockedUntil = Date.now() + LOCK_MS;
      acc.failed = 0;
    }
    write(fresh);
    throw invalid;
  }
  acc.failed = 0;
  acc.lockedUntil = undefined;
  write(fresh);
  const now = Date.now();
  writeSession({ accountId: acc.id, nonce: acc.nonce, issuedAt: now, expiresAt: now + SESSION_HOURS * 3600_000 });
  return toUser(acc);
}

export function logout() {
  writeSession(null);
}

export function listAccounts(): Omit<LocalAccount, 'salt' | 'hash' | 'nonce' | 'pic'>[] {
  requireRole('admin');
  return read().accounts.map(({ salt: _s, hash: _h, nonce: _n, pic: _p, ...rest }) => rest);
}

export async function createAccount(input: { username: string; displayName: string; password: string; role: Role; learnerName?: string }): Promise<LocalAccount> {
  requireRole('admin');
  const e = checkUsername(input.username) ?? checkPassword(input.password);
  if (e) throw new AuthError(e, 'weak');
  if (!['admin', 'teacher', 'student'].includes(input.role)) throw new AuthError('دور غير معروف.', 'forbidden');
  const store = read();
  const username = normalizeUsername(input.username);
  if (store.accounts.some((x) => x.username === username)) throw new AuthError('اسم المستخدم مستخدم بالفعل.', 'exists');
  const salt = randomB64(16);
  const now = Date.now();
  const displayName = input.displayName.trim().slice(0, 80) || input.username.trim();
  const acc: LocalAccount = {
    id: newId(),
    username,
    displayName,
    role: input.role,
    salt,
    hash: await hashPassword(input.password, salt),
    iterations: ITERATIONS,
    nonce: randomB64(12),
    learnerName: input.role === 'student' ? (input.learnerName?.trim() || displayName).slice(0, 80) : undefined,
    createdAt: now,
    updatedAt: now,
  };
  const again = read();
  if (again.accounts.some((x) => x.username === username)) throw new AuthError('اسم المستخدم مستخدم بالفعل.', 'exists');
  again.accounts.push(acc);
  write(again);
  return acc;
}

/* ───────── 1.6.0: «إنشاء حساب جديد» on this device ───────── */

/** Self sign-up is possible only after the owner exists (the first account is always the owner, at setup). */
export function selfSignupAllowed(): boolean {
  const s = read();
  return s.accounts.length > 0 && s.selfSignup !== false;
}
export function setSelfSignup(allowed: boolean) {
  requireRole('admin');
  const s = read();
  s.selfSignup = allowed;
  write(s);
}

/**
 * Creates an account on this device from the sign-in screen. It is ALWAYS a student (no role parameter on purpose);
 * only an admin can promote it from «المستخدمون». The password is stored as a PBKDF2 hash. Does not sign in.
 */
export async function registerLocal(input: { username: string; password: string }): Promise<{ username: string; learnerName: string }> {
  if (!read().accounts.length) throw new AuthError('لا يوجد صاحب مشروع على هذا الجهاز بعد: ابدأ بإنشاء حساب الأدمن.', 'forbidden');
  if (!selfSignupAllowed()) throw new AuthError('إنشاء الحسابات من شاشة الدخول متوقف على هذا الجهاز. اطلب حسابًا من صاحب المشروع.', 'forbidden');
  const e = checkUsername(input.username) ?? checkPassword(input.password);
  if (e) throw new AuthError(e, 'weak');
  const username = normalizeUsername(input.username);
  if (read().accounts.some((x) => x.username === username)) throw new AuthError('اسم المستخدم مستخدم بالفعل. اختر اسمًا آخر.', 'exists');
  const salt = randomB64(16);
  const now = Date.now();
  const displayName = input.username.trim().slice(0, 80);
  const acc: LocalAccount = {
    id: newId(),
    username,
    displayName,
    role: 'student',
    salt,
    hash: await hashPassword(input.password, salt),
    iterations: ITERATIONS,
    nonce: randomB64(12),
    learnerName: displayName,
    createdAt: now,
    updatedAt: now,
  };
  const again = read(); // re-read after the slow hash: another tab may have added the same name
  if (again.accounts.some((x) => x.username === username)) throw new AuthError('اسم المستخدم مستخدم بالفعل. اختر اسمًا آخر.', 'exists');
  again.accounts.push(acc);
  write(again);
  return { username, learnerName: displayName };
}

/* ───────── SECURE ME: class list and picture passwords ───────── */

export const PICTURE_IDS = ['sun', 'moon', 'star', 'tree', 'flower', 'cat', 'fish', 'bird', 'apple', 'ball', 'car', 'house'];
const PIC_LEN = 2;

function checkPicks(picks: string[]): string | null {
  if (!Array.isArray(picks) || picks.length !== PIC_LEN) return 'اختر صورتين.';
  if (picks.some((p) => !PICTURE_IDS.includes(p))) return 'صورة غير معروفة.';
  if (new Set(picks).size !== picks.length) return 'اختر صورًا مختلفة، دون تكرار.';
  return null;
}
async function picRecord(picks: string[]) {
  const salt = randomB64(16);
  return { salt, hash: await hashPassword(`pic:${picks.join('-')}`, salt), iterations: ITERATIONS };
}
export function randomPicks(): string[] {
  const pool = [...PICTURE_IDS];
  const out: string[] = [];
  const r = crypto.getRandomValues(new Uint32Array(PIC_LEN));
  for (let i = 0; i < PIC_LEN; i++) out.push(pool.splice(r[i] % pool.length, 1)[0]);
  return out;
}

export interface ClassStudent {
  id: string;
  displayName: string;
  /** The teacher's printed card: only while the student still uses the starter pictures. */
  starterPics?: string[];
  ownPics: boolean;
  disabled: boolean;
  createdAt: number;
}

/** Names shown on the sign-in screen so a student can find theirs (names only, nothing else). */
export function classRoster(): { id: string; displayName: string }[] {
  return read()
    .accounts.filter((a) => a.role === 'student' && a.pic && !a.disabled)
    .sort((a, b) => a.displayName.localeCompare(b.displayName, 'ar'))
    .map((a) => ({ id: a.id, displayName: a.displayName }));
}

/** Teacher or admin: the class with the printable starter pictures. */
export function listClass(): ClassStudent[] {
  requireRole('admin', 'teacher');
  return read()
    .accounts.filter((a) => a.role === 'student' && a.pic)
    .sort((a, b) => a.displayName.localeCompare(b.displayName, 'ar'))
    .map((a) => ({ id: a.id, displayName: a.displayName, starterPics: a.starterPics, ownPics: !a.starterPics, disabled: !!a.disabled, createdAt: a.createdAt }));
}

/** Teacher or admin: adds a student who signs in with pictures. The account is always a student. */
export async function addPictureStudent(name: string): Promise<ClassStudent> {
  requireRole('admin', 'teacher');
  const displayName = name.trim().replace(/\s+/g, ' ').slice(0, 60);
  if (displayName.length < 2) throw new AuthError('اكتب اسم الطالب (حرفان على الأقل).', 'weak');
  if (read().accounts.some((a) => a.role === 'student' && a.displayName === displayName)) throw new AuthError('هذا الاسم موجود في الصف. أضف اسم العائلة للتمييز.', 'exists');
  const picks = randomPicks();
  const salt = randomB64(16);
  const now = Date.now();
  const acc: LocalAccount = {
    id: newId(),
    username: `st-${randomB64(9).replace(/[^A-Za-z0-9]/g, '').toLowerCase().slice(0, 10)}`,
    displayName,
    role: 'student',
    salt,
    // a random text password nobody knows: picture students never sign in with text
    hash: await hashPassword(randomB64(24), salt),
    iterations: ITERATIONS,
    nonce: randomB64(12),
    learnerName: displayName,
    pic: await picRecord(picks),
    starterPics: picks,
    createdAt: now,
    updatedAt: now,
  };
  const again = read();
  if (again.accounts.some((a) => a.role === 'student' && a.displayName === displayName)) throw new AuthError('هذا الاسم موجود في الصف.', 'exists');
  again.accounts.push(acc);
  write(again);
  return { id: acc.id, displayName, starterPics: picks, ownPics: false, disabled: false, createdAt: now };
}

/** Teacher or admin: new starter pictures for a student who forgot theirs (the old ones stop working). */
export async function resetStudentPictures(id: string): Promise<string[]> {
  requireRole('admin', 'teacher');
  const picks = randomPicks();
  const pic = await picRecord(picks);
  mutate(id, (a) => {
    if (a.role !== 'student' || !a.pic) throw new AuthError('ليس طالبًا بكلمة سر مصوّرة.', 'forbidden');
    a.pic = pic;
    a.starterPics = picks;
    a.nonce = randomB64(12);
    a.failed = 0;
    a.lockedUntil = undefined;
  });
  return picks;
}

/** Teacher or admin: removes a picture student from the class (their saved results stay with the teacher). */
export function removePictureStudent(id: string) {
  requireRole('admin', 'teacher');
  const store = read();
  const a = store.accounts.find((x) => x.id === id);
  if (!a || a.role !== 'student' || !a.pic) throw new AuthError('ليس طالبًا في الصف.', 'not-found');
  store.accounts = store.accounts.filter((x) => x.id !== id);
  write(store);
}

/** A student signs in with their three pictures in order. Same lockout as text passwords. */
export async function pictureLogin(id: string, picks: string[]): Promise<CurrentUser> {
  const invalid = new AuthError('الصور أو ترتيبها غير صحيح. حاول مرة أخرى.', 'invalid');
  const a = read().accounts.find((x) => x.id === id && x.role === 'student' && x.pic);
  if (!a) throw invalid;
  if (a.lockedUntil && Date.now() < a.lockedUntil) throw new AuthError(`محاولات كثيرة خاطئة. حاول بعد ${Math.ceil((a.lockedUntil - Date.now()) / 1000)} ثانية.`, 'locked');
  if (a.disabled) throw new AuthError('هذا الحساب موقوف. تواصل مع معلمك.', 'disabled');
  const ok = !checkPicks(picks) && same(await hashPassword(`pic:${picks.join('-')}`, a.pic!.salt, a.pic!.iterations), a.pic!.hash);
  const fresh = read();
  const acc = fresh.accounts.find((x) => x.id === id)!;
  if (!ok) {
    acc.failed = (acc.failed ?? 0) + 1;
    if (acc.failed >= MAX_FAILS) {
      acc.lockedUntil = Date.now() + LOCK_MS;
      acc.failed = 0;
    }
    write(fresh);
    throw invalid;
  }
  acc.failed = 0;
  acc.lockedUntil = undefined;
  write(fresh);
  const now = Date.now();
  writeSession({ accountId: acc.id, nonce: acc.nonce, issuedAt: now, expiresAt: now + SESSION_HOURS * 3600_000 });
  return toUser(acc);
}

/** Station 6: the signed-in student replaces the starter pictures with their own. */
export async function setOwnPictures(picks: string[]) {
  const me = requireRole('student');
  if (!me.pic) throw new AuthError('حسابك لا يستخدم كلمة سر مصوّرة.', 'forbidden');
  const e = checkPicks(picks);
  if (e) throw new AuthError(e, 'weak');
  const pic = await picRecord(picks);
  mutate(me.id, (a) => {
    a.pic = pic;
    a.starterPics = undefined; // nobody else knows them now, not even the teacher
  });
}

/** Whether the signed-in student still uses the teacher's starter pictures. */
export function usesStarterPictures(): boolean {
  const a = currentAccount();
  return !!a?.starterPics;
}

function mutate(id: string, fn: (a: LocalAccount, all: LocalAccount[]) => void) {
  const store = read();
  const a = store.accounts.find((x) => x.id === id);
  if (!a) throw new AuthError('الحساب غير موجود.', 'not-found');
  fn(a, store.accounts);
  a.updatedAt = Date.now();
  write(store);
}
const admins = (all: LocalAccount[]) => all.filter((x) => x.role === 'admin' && !x.disabled);

export function setRole(id: string, role: Role) {
  requireRole('admin');
  mutate(id, (a, all) => {
    if (a.role === 'admin' && role !== 'admin' && admins(all).length <= 1) throw new AuthError('لا يمكن إزالة آخر حساب أدمن.', 'last-admin');
    a.role = role;
    if (role === 'student' && !a.learnerName) a.learnerName = a.displayName;
    a.nonce = randomB64(12); // the new role applies from the next sign-in
  });
}

export function setDisabled(id: string, disabled: boolean) {
  const me = requireRole('admin');
  if (me.id === id && disabled) throw new AuthError('لا يمكنك إيقاف حسابك وأنت مسجّل به.', 'forbidden');
  mutate(id, (a, all) => {
    if (disabled && a.role === 'admin' && admins(all).length <= 1) throw new AuthError('لا يمكن إيقاف آخر حساب أدمن.', 'last-admin');
    a.disabled = disabled;
    if (disabled) a.nonce = randomB64(12);
  });
}

export function deleteAccount(id: string) {
  const me = requireRole('admin');
  if (me.id === id) throw new AuthError('لا يمكنك حذف حسابك وأنت مسجّل به.', 'forbidden');
  const store = read();
  const a = store.accounts.find((x) => x.id === id);
  if (!a) throw new AuthError('الحساب غير موجود.', 'not-found');
  if (a.role === 'admin' && admins(store.accounts).length <= 1) throw new AuthError('لا يمكن حذف آخر حساب أدمن.', 'last-admin');
  store.accounts = store.accounts.filter((x) => x.id !== id);
  write(store); // the learner data (attempts, progress, submissions) stays: it belongs to the learner profile
}

/** The admin sets a new password for an account (the user then changes it from «حسابي»). */
export async function adminResetPassword(id: string, password: string) {
  requireRole('admin');
  const e = checkPassword(password);
  if (e) throw new AuthError(e, 'weak');
  const salt = randomB64(16);
  const hash = await hashPassword(password, salt);
  mutate(id, (a) => {
    a.salt = salt;
    a.hash = hash;
    a.iterations = ITERATIONS;
    a.nonce = randomB64(12);
    a.failed = 0;
    a.lockedUntil = undefined;
  });
}

export async function changeOwnPassword(current: string, next: string) {
  const me = requireRole('admin', 'teacher', 'student');
  if (!same(await hashPassword(current, me.salt, me.iterations), me.hash)) throw new AuthError('كلمة المرور الحالية غير صحيحة.', 'invalid');
  const e = checkPassword(next);
  if (e) throw new AuthError(e, 'weak');
  const salt = randomB64(16);
  const hash = await hashPassword(next, salt);
  const nonce = randomB64(12);
  mutate(me.id, (a) => {
    a.salt = salt;
    a.hash = hash;
    a.iterations = ITERATIONS;
    a.nonce = nonce; // other sessions end
  });
  const s = readSession()!;
  writeSession({ ...s, nonce });
}

export function updateOwnName(displayName: string) {
  const me = requireRole('admin', 'teacher', 'student');
  mutate(me.id, (a) => {
    a.displayName = displayName.trim().slice(0, 80) || a.displayName;
  });
}

const cleanCode = (c: string) => c.trim().toUpperCase().replace(/[\s-]/g, '');
async function newRecovery() {
  const raw = Array.from(crypto.getRandomValues(new Uint8Array(10)), (b) => 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'[b % 32]).join('');
  const salt = randomB64(16);
  return { code: `${raw.slice(0, 5)}-${raw.slice(5)}`, recovery: { salt, hash: await hashPassword(raw, salt), iterations: ITERATIONS } };
}

/** Forgotten owner password: the one-time recovery code shown at setup resets the first admin account. */
export async function recoverOwner(code: string, username: string, password: string): Promise<string> {
  const store = read();
  const r = store.recovery;
  const a = store.accounts.find((x) => x.username === normalizeUsername(username) && x.role === 'admin');
  const bad = new AuthError('رمز الاستعادة أو اسم المستخدم غير صحيح.', 'invalid');
  if (!r || !a) throw bad;
  if (!same(await hashPassword(cleanCode(code), r.salt, r.iterations), r.hash)) throw bad;
  const e = checkPassword(password);
  if (e) throw new AuthError(e, 'weak');
  const salt = randomB64(16);
  const hash = await hashPassword(password, salt);
  const fresh = read();
  const acc = fresh.accounts.find((x) => x.id === a.id)!;
  Object.assign(acc, { salt, hash, iterations: ITERATIONS, nonce: randomB64(12), failed: 0, lockedUntil: undefined, disabled: false, updatedAt: Date.now() });
  // the code is single use: a new one replaces it and is shown once
  const next = await newRecovery();
  fresh.recovery = next.recovery;
  write(fresh);
  return next.code;
}


/* ───────── SECURE ME: guardians who join from the cover (no password, students only) ───────── */

export interface Agent {
  id: string;
  displayName: string;
  avatar: string;
  color: string;
  no: number;
  teacherId?: string;
  teacherName?: string;
  createdAt: number;
}

const teacherNameOf = (id?: string) => (id ? read().accounts.find((a) => a.id === id && (a.role === 'teacher' || a.role === 'admin'))?.displayName : undefined);
const toAgent = (a: LocalAccount): Agent => ({ id: a.id, displayName: a.displayName, avatar: a.agent!.avatar, color: a.agent!.color, no: a.agent!.no, teacherId: a.teacherId, teacherName: teacherNameOf(a.teacherId), createdAt: a.createdAt });

/** Names compared the way people type them: hamza forms, taa marbuta, alef maqsura, tatweel, diacritics, spaces. */
export function normName(n: string): string {
  return n
    .replace(/[\u064B-\u0652\u0670\u0640]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/** Teachers on this device (names only), for a student who joins alone. */
export function listTeachers(): { id: string; displayName: string }[] {
  return read()
    .accounts.filter((a) => (a.role === 'teacher' || a.role === 'admin') && !a.disabled)
    .map((a) => ({ id: a.id, displayName: a.displayName }));
}

export interface NameMatch {
  id: string;
  displayName: string;
  teacherName?: string;
  /** Already has a guardian card (then the student continues instead). */
  claimed: boolean;
}

/** Students on this device whose name matches what was typed. */
export function findStudents(name: string): NameMatch[] {
  const k = normName(name);
  if (!k) return [];
  return read()
    .accounts.filter((a) => a.role === 'student' && !a.disabled && normName(a.displayName) === k)
    .map((a) => ({ id: a.id, displayName: a.displayName, teacherName: teacherNameOf(a.teacherId), claimed: !!a.agent }));
}

/** A student the teacher added picks a character: the same account gets its guardian card. */
export function claimStudent(id: string, avatar: string, color: string): { user: CurrentUser; agent: Agent } {
  const fresh = read();
  const acc = fresh.accounts.find((a) => a.id === id && a.role === 'student');
  if (!acc) throw new AuthError('لم نجد هذا الاسم.', 'invalid');
  if (acc.agent) throw new AuthError('هذا الطالب له بطاقة. اختره من «أبطال هذا الجهاز».', 'exists');
  if (acc.disabled) throw new AuthError('هذا الحساب موقوف. تواصل مع معلمك.', 'disabled');
  acc.agent = { avatar, color, no: 100 + fresh.accounts.filter((a) => a.agent).length + 1 };
  acc.updatedAt = Date.now();
  write(fresh);
  return { user: startSession(acc), agent: toAgent(acc) };
}

export interface ClassMember {
  id: string;
  displayName: string;
  teacherId?: string;
  teacherName?: string;
  joined: boolean;
  avatar?: string;
  color?: string;
  no?: number;
  pictures: boolean;
  createdAt: number;
}

/** Teacher: their own students. Admin: every student, with the teacher's name. */
export function listMembers(): ClassMember[] {
  const me = requireRole('admin', 'teacher');
  return read()
    .accounts.filter((a) => a.role === 'student' && (a.agent || a.teacherId || a.pic) && (me.role === 'admin' || a.teacherId === me.id))
    .sort((a, b) => a.displayName.localeCompare(b.displayName, 'ar'))
    .map((a) => ({ id: a.id, displayName: a.displayName, teacherId: a.teacherId, teacherName: teacherNameOf(a.teacherId), joined: !!a.agent, avatar: a.agent?.avatar, color: a.agent?.color, no: a.agent?.no, pictures: !!a.pic, createdAt: a.createdAt }));
}

/** Teacher or admin: adds a student by name. The student joins later by typing the same name. */
export async function addClassStudent(name: string): Promise<ClassMember> {
  const me = requireRole('admin', 'teacher');
  const displayName = name.trim().replace(/\s+/g, ' ').slice(0, 60);
  if (displayName.length < 2) throw new AuthError('اكتب اسم الطالب (حرفان على الأقل).', 'weak');
  if (read().accounts.some((a) => a.role === 'student' && a.teacherId === me.id && normName(a.displayName) === normName(displayName))) throw new AuthError('هذا الاسم موجود في صفّك. أضف اسم العائلة للتمييز.', 'exists');
  const salt = randomB64(16);
  const now = Date.now();
  const acc: LocalAccount = {
    id: newId(),
    username: `s-${randomB64(9).replace(/[^A-Za-z0-9]/g, '').toLowerCase().slice(0, 10)}`,
    displayName,
    role: 'student',
    salt,
    hash: await hashPassword(randomB64(24), salt),
    iterations: ITERATIONS,
    nonce: randomB64(12),
    learnerName: displayName,
    teacherId: me.id,
    createdAt: now,
    updatedAt: now,
  };
  const again = read();
  again.accounts.push(acc);
  write(again);
  return { id: acc.id, displayName, teacherId: me.id, teacherName: me.displayName, joined: false, pictures: false, createdAt: now };
}

/** Teacher (own students) or admin: removes a student. */
export function removeMember(id: string) {
  const me = requireRole('admin', 'teacher');
  const s = read();
  const a = s.accounts.find((x) => x.id === id && x.role === 'student');
  if (!a) return;
  if (me.role !== 'admin' && a.teacherId !== me.id) throw new AuthError('هذا الطالب ليس في صفّك.', 'forbidden');
  s.accounts = s.accounts.filter((x) => x.id !== id);
  write(s);
}

/** The ids of the students the signed-in teacher may see (admin: all). */
export function myStudentIds(): Set<string> | null {
  const me = requireRole('admin', 'teacher');
  if (me.role === 'admin') return null;
  return new Set(read().accounts.filter((a) => a.role === 'student' && a.teacherId === me.id).map((a) => a.id));
}

/** The guardians on this device (names and characters only), newest first. */
export function listAgents(): Agent[] {
  return read()
    .accounts.filter((a) => a.role === 'student' && a.agent && !a.disabled)
    .sort((a, b) => b.updatedAt - a.updatedAt)
    .map(toAgent);
}

function startSession(acc: LocalAccount): CurrentUser {
  const now = Date.now();
  writeSession({ accountId: acc.id, nonce: acc.nonce, issuedAt: now, expiresAt: now + SESSION_HOURS * 3600_000 });
  return toUser(acc);
}

/** A new guardian: always a student account, signed in at once. */
export async function createAgent(name: string, avatar: string, color: string, teacherId?: string): Promise<{ user: CurrentUser; agent: Agent }> {
  const displayName = name.trim().replace(/\s+/g, ' ').slice(0, 40);
  if (displayName.length < 2) throw new AuthError('اكتب اسمك (حرفان على الأقل).', 'weak');
  const store = read();
  if (store.accounts.some((a) => a.role === 'student' && a.agent && normName(a.displayName) === normName(displayName))) throw new AuthError('هذا الاسم موجود على هذا الجهاز. اختره من «أبطال هذا الجهاز» أو أضف اسم عائلتك.', 'exists');
  const teacher = teacherId && store.accounts.some((a) => a.id === teacherId && (a.role === 'teacher' || a.role === 'admin')) ? teacherId : undefined;
  const salt = randomB64(16);
  const now = Date.now();
  const no = 100 + store.accounts.filter((a) => a.agent).length + 1;
  const acc: LocalAccount = {
    id: newId(),
    username: `g-${randomB64(9).replace(/[^A-Za-z0-9]/g, '').toLowerCase().slice(0, 10)}`,
    displayName,
    role: 'student',
    salt,
    hash: await hashPassword(randomB64(24), salt),
    iterations: ITERATIONS,
    nonce: randomB64(12),
    learnerName: displayName,
    agent: { avatar, color, no },
    teacherId: teacher,
    createdAt: now,
    updatedAt: now,
  };
  const again = read();
  again.accounts.push(acc);
  write(again);
  return { user: startSession(acc), agent: toAgent(acc) };
}

/** A returning guardian continues on this device. */
export function continueAgent(id: string): CurrentUser {
  const fresh = read();
  const acc = fresh.accounts.find((a) => a.id === id && a.role === 'student' && a.agent);
  if (!acc) throw new AuthError('لم نجد هذا البطل على هذا الجهاز.', 'invalid');
  if (acc.disabled) throw new AuthError('هذا الحساب موقوف. تواصل مع معلمك.', 'disabled');
  acc.updatedAt = Date.now();
  write(fresh);
  return startSession(acc);
}

/** The signed-in guardian's card details. */
export function myAgent(): Agent | null {
  const a = currentAccount();
  return a?.agent ? toAgent(a) : null;
}

/** Teacher or admin: removes a guardian from this device. */
export function removeAgent(id: string) {
  requireRole('admin', 'teacher');
  const s = read();
  s.accounts = s.accounts.filter((a) => !(a.id === id && a.agent));
  write(s);
}

/** Whether the signed-in student signs in with pictures (station 6 then saves their own). */
export const usesPictures = () => !!currentAccount()?.pic;
