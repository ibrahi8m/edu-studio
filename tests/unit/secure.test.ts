import { beforeEach, describe, expect, it } from 'vitest';

// a minimal localStorage for the node test environment
const mem = new Map<string, string>();
(globalThis as unknown as { localStorage: Storage }).localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k),
  clear: () => mem.clear(),
  key: (i: number) => [...mem.keys()][i] ?? null,
  get length() {
    return mem.size;
  },
} as Storage;

const local = await import('../../src/auth/local');
const session = await import('../../src/auth/session');
const content = await import('../../src/secure/content');
const progress = await import('../../src/secure/progress');

const owner = async () => {
  await local.setupOwner({ username: 'owner', displayName: 'المعلم', password: 'Owner-pass-1' });
  session.refreshFromStorage();
};

describe('SECURE ME: the lesson content', () => {
  it('follows the book and stays short: 7 stations in order, 2 pre-test and 5 post-test questions, one challenge per station', () => {
    expect(content.STATIONS.map((s) => s.n)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(content.PRE_TEST).toHaveLength(2);
    expect(content.POST_TEST).toHaveLength(5);
    expect(content.POST_PASS).toBe(4);
    expect(content.PICTURE_COUNT).toBe(2);
    for (const s of content.STATIONS) {
      expect(s.check.id).toBeTruthy();
      expect(s.lines).toHaveLength(2);
      expect(s.badge.length).toBeGreaterThan(2);
    }
    // the post-test covers all four skills
    expect(new Set(content.POST_TEST.map((q) => q.skill)).size).toBe(4);
  });
  it('every question has a valid answer, a hint and an explanation, and ids are unique', () => {
    const all = [...content.PRE_TEST, ...content.POST_TEST, ...content.STATIONS.map((s) => s.check)];
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length);
    for (const q of all) {
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(q.explain.length).toBeGreaterThan(3);
    }
  });
  it('station challenges give a hint for a wrong first try', () => {
    for (const s of content.STATIONS) expect(s.check.hint.length, s.id).toBeGreaterThan(3);
  });
  it('password strength: common and phone-like passwords are weak, the book example is strong', () => {
    for (const p of ['123456', 'password', 'qwerty', '0599123456', 'ahmad']) expect(content.strengthOf(p).level, p).toBe(1);
    expect(content.strengthOf('Mbwb@NH@6:30pm').level).toBe(3);
    expect(content.strengthOf('Gz#7lemon!Tree9').level).toBe(3);
  });
  it('the sentence method gives first letters and keeps the numbers (book activity 4:3:2)', () => {
    expect(content.sentenceToPassword('My brother was born at Nablus Hospital at 6:30pm')).toBe('Mbwb@NH@6:30pm');
    expect(content.sentenceToPassword('I love my school since 2019')).toBe('Ilmss2019');
    expect(content.sentenceToPassword('')).toBe('');
  });
});

describe('SECURE ME: picture-password students', () => {
  beforeEach(() => mem.clear());

  it('only a teacher or admin adds students; the account is always a student; only hashes are stored', async () => {
    await expect(local.addPictureStudent('سارة')).rejects.toThrow('انتهت الجلسة');
    await owner();
    const s = await local.addPictureStudent('  سارة   أحمد ');
    expect(s.displayName).toBe('سارة أحمد');
    expect(s.starterPics).toHaveLength(2);
    expect(new Set(s.starterPics).size).toBe(2);
    await expect(local.addPictureStudent('سارة أحمد')).rejects.toThrow('موجود');
    const stored = JSON.parse(mem.get('ibrahi8m.accounts.v1')!).accounts.find((a: { displayName: string }) => a.displayName === 'سارة أحمد');
    expect(stored.role).toBe('student');
    expect(stored.pic.hash).toBeTruthy();
    expect(JSON.stringify(stored.pic)).not.toContain(s.starterPics!.join('-'));
    // the roster on the sign-in screen shows names only
    expect(local.classRoster()).toEqual([{ id: s.id, displayName: 'سارة أحمد' }]);
    // the admin's account list never exposes the picture hash
    expect(JSON.stringify(local.listAccounts())).not.toContain(stored.pic.hash);
  });

  it('signs in with the right pictures in the right order, and locks after 5 wrong tries', async () => {
    await owner();
    const s = await local.addPictureStudent('محمد');
    local.logout();
    const pics = s.starterPics!;
    await expect(local.pictureLogin(s.id, [pics[1], pics[0]])).rejects.toThrow('غير صحيح');
    const u = await local.pictureLogin(s.id, pics);
    expect(u.role).toBe('student');
    expect(local.currentUser()?.id).toBe(s.id);
    local.logout();
    const wrong = local.PICTURE_IDS.filter((p) => !pics.includes(p)).slice(0, 2);
    for (let i = 0; i < 4; i++) await expect(local.pictureLogin(s.id, wrong)).rejects.toThrow('غير صحيح');
    await expect(local.pictureLogin(s.id, wrong)).rejects.toThrow('غير صحيح');
    await expect(local.pictureLogin(s.id, pics)).rejects.toThrow('محاولات كثيرة');
  });

  it('station 6: the student sets their own pictures; the teacher no longer sees them; the old ones stop working', async () => {
    await owner();
    const s = await local.addPictureStudent('ليان');
    local.logout();
    await local.pictureLogin(s.id, s.starterPics!);
    expect(local.usesStarterPictures()).toBe(true);
    await expect(local.setOwnPictures(['sun', 'sun'])).rejects.toThrow('دون تكرار');
    await local.setOwnPictures(['moon', 'fish']);
    expect(local.usesStarterPictures()).toBe(false);
    local.logout();
    await expect(local.pictureLogin(s.id, s.starterPics!)).rejects.toThrow();
    await local.pictureLogin(s.id, ['moon', 'fish']);
    // a student cannot list the class or add students
    expect(() => local.listClass()).toThrow('صلاحية');
    await expect(local.addPictureStudent('غريب')).rejects.toThrow('صلاحية');
    local.logout();
    await local.login('owner', 'Owner-pass-1');
    const row = local.listClass().find((c) => c.id === s.id)!;
    expect(row.ownPics).toBe(true);
    expect(row.starterPics).toBeUndefined();
    // forgotten pictures: the teacher gives new starter pictures
    const fresh = await local.resetStudentPictures(s.id);
    local.logout();
    await expect(local.pictureLogin(s.id, ['moon', 'fish'])).rejects.toThrow();
    await local.pictureLogin(s.id, fresh);
  });
});

describe('SECURE ME: progress and moving results by QR', () => {
  beforeEach(() => mem.clear());

  it('a student writes only their own record; the teacher sees the class without previews', async () => {
    await owner();
    const a = await local.addPictureStudent('أحمد');
    const b = await local.addPictureStudent('بلال');
    // the teacher previewing the journey writes a preview record
    progress.updateMine((r) => (r.pre = { answers: [0, 0], at: 1 }));
    local.logout();
    await session.signInWithPictures(a.id, a.starterPics!);
    progress.updateMine((r) => {
      r.pre = { answers: content.PRE_TEST.map((q) => q.answer), at: 2 };
      r.stations.secrets = { done: true, stars: 3, at: 3 };
    });
    expect(progress.myRecord()?.key).toBe(a.id);
    expect(() => progress.classRecords()).toThrow('للمعلم');
    await session.signOut();
    await session.signInWithPictures(b.id, b.starterPics!);
    expect(progress.myRecord()?.pre).toBeUndefined(); // b does not see a's progress
    await session.signOut();
    await session.signIn('owner', 'Owner-pass-1');
    const recs = progress.classRecords();
    expect(recs.map((r) => r.key)).toEqual([a.id]);
    expect(progress.stationsDone(recs[0])).toBe(1);
  });

  it('encodes results without secrets, and the teacher imports them (newer data wins)', async () => {
    await owner();
    const rec = {
      key: 'x',
      name: 'يوسف',
      source: 'device' as const,
      pre: { answers: [1, 0], at: 10 },
      stations: { secrets: { done: true, stars: 3, at: 10 }, identity: { done: true, stars: 1, at: 10 } },
      games: { weak: 9 },
      post: { answers: content.POST_TEST.map((q) => q.answer), score: 5, at: 10, attempts: 1 },
      tips: [],
      updatedAt: 10,
    };
    const code = progress.encodeRecord(rec);
    expect(code.startsWith('SECUREME1:')).toBe(true);
    expect(code.length).toBeLessThan(400); // fits a QR code comfortably
    const back = progress.decodeRecord(code);
    expect(back.name).toBe('يوسف');
    expect(back.post?.score).toBe(5);
    expect(back.stations.identity?.stars).toBe(1);
    expect(back.stations.secrets?.stars).toBe(3);
    expect(progress.totalStars(back as never)).toBe(4);
    expect(back.games.weak).toBe(9);
    expect(() => progress.decodeRecord('hello')).toThrow('ليس من نتائج');
    expect(progress.importRecord(code, 'qr').created).toBe(true);
    expect(progress.classRecords()[0].source).toBe('qr');
    // an older copy does not overwrite a newer one
    const older = progress.encodeRecord({ ...rec, post: { ...rec.post, answers: rec.post.answers.map(() => 0), score: 0 }, updatedAt: 5 });
    progress.importRecord(older, 'qr');
    expect(progress.classRecords()[0].post?.score).toBe(5);
    // a student cannot import
    const s = await local.addPictureStudent('طارق');
    await session.signOut();
    await session.signInWithPictures(s.id, s.starterPics!);
    expect(() => progress.importRecord(code, 'qr')).toThrow('للمعلم');
  });
});

describe('shuffled questions', () => {
  it('keeps the right answer pointing at the same option text, whatever the order', () => {
    for (const q of [...content.PRE_TEST, ...content.POST_TEST, ...content.STATIONS.map((s) => s.check)]) {
      for (let k = 0; k < 20; k++) {
        const { q: s, from } = content.shuffleOptions(q);
        expect(s.options[s.answer]).toBe(q.options[q.answer]);
        expect(from.map((i) => q.options[i])).toEqual(s.options);
        expect([...s.options].sort()).toEqual([...q.options].sort());
      }
    }
  });
});

describe('spoken text (tashkeel)', () => {
  it('has a tashkeel line for every voice line, with the same letters', async () => {
    const { VOICE_LINES } = await import('../../src/secure/voice');
    const { SPEAK, REWORDED, stripHarakat } = await import('../../src/secure/speak');
    const letters = (s: string) => stripHarakat(s).replace(/[^ء-ي]/g, '');
    for (const l of VOICE_LINES) {
      expect(SPEAK[l.id], l.id).toBeTruthy();
      expect(/[ً-ْ]/.test(SPEAK[l.id]), l.id).toBe(true);
      if (!REWORDED.has(l.id)) expect(letters(SPEAK[l.id]), l.id).toBe(letters(l.text));
    }
  });
  it('reads numbers and symbols as words', async () => {
    const { forSpeech, numberWords } = await import('../../src/secure/speak');
    expect(numberWords('7')).toBe('سَبْعَة');
    expect(numberWords('25')).toBe('خَمْسَة وَعِشْرُون');
    expect(numberWords('123456').split('، ')).toHaveLength(6);
    expect(forSpeech('حصلت على 3 نجوم ⭐')).toBe('حصلت على ثَلاثَة نجوم');
    expect(forSpeech('أ ← ب')).toContain('ثُمَّ');
  });
});

describe('SECURE ME: several teachers', () => {
  beforeEach(() => mem.clear());
  it('each teacher sees only his own students, the admin sees all; a student claims the name his teacher added', async () => {
    await owner();
    await local.createAccount({ username: 'huda', displayName: 'هدى', password: 'Teach-pass-1', role: 'teacher' });
    await local.addClassStudent('سارة أحمد');
    local.logout();
    await local.login('huda', 'Teach-pass-1');
    await local.addClassStudent('سارة أحمد'); // the same name in another class is fine
    await local.addClassStudent('عمر');
    expect(local.listMembers().map((m) => m.displayName).sort()).toEqual(['سارة أحمد', 'عمر']);
    expect(local.listMembers().every((m) => m.teacherName === 'هدى')).toBe(true);
    const owners = local.findStudents('ساره احمد');
    expect(owners).toHaveLength(2);
    const notMine = owners.find((m) => m.teacherName === 'المعلم')!;
    expect(() => local.removeMember(notMine.id)).toThrow();
    local.logout();
    await local.login('owner', 'Owner-pass-1');
    expect(local.listMembers()).toHaveLength(3);
    local.logout();
    const mine = local.findStudents('عمر')[0];
    const { agent } = local.claimStudent(mine.id, 'lion', '#16b8c9');
    expect(agent.teacherName).toBe('هدى');
    expect(local.findStudents('عمر')[0].claimed).toBe(true);
    expect(() => local.claimStudent(mine.id, 'fox', '#000')).toThrow();
  });
});
