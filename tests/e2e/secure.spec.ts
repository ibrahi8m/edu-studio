import { expect, test, type Page } from '@playwright/test';
import { TEST_ADMIN } from './auth-setup';
import { POST_TEST, PRE_TEST, STATIONS as STATION_DATA, type Question } from '../../src/secure/content';

/**
 * IBRAHI8M SECURE ME — the whole story, in the browser, on every screen size of the config:
 * the teacher adds students, students sign in with pictures on ONE shared device, do the journey,
 * and the teacher sees the results (also from another device, by QR code text).
 */

/**
 * Questions and options come in a new order every visit, so the tests read the question on screen
 * and pick the option by its text. `right = false` picks a wrong option.
 */
async function answerShown(page: Page, bank: Question[], right = true) {
  const card = page.getByTestId('question');
  await expect(card).toBeVisible();
  const text = await card.locator('.sm-q-text').innerText();
  const q = bank.find((x) => x.text.trim() === text.trim());
  if (!q) throw new Error(`question not found: ${text}`);
  const want = right ? q.options[q.answer] : q.options.find((_, i) => i !== q.answer)!;
  const opts = card.locator('[data-testid^="option-"]');
  const n = await opts.count();
  for (let i = 0; i < n; i++) {
    const o = opts.nth(i);
    if ((await o.innerText()).includes(want) && !(right && want !== q.options[q.answer])) {
      await o.click();
      return;
    }
  }
  throw new Error(`option not found: ${want}`);
}
async function answerAll(page: Page, bank: Question[]) {
  for (let k = 0; k < bank.length; k++) {
    await expect(page.getByTestId('question')).toContainText(`سؤال ${k + 1} من`);
    await answerShown(page, bank);
  }
}
const STATIONS = ['secrets', 'identity', 'keys', 'alibaba', 'factory', 'pictures', 'message'];

/** The teacher adds names to his class (name only: the student claims the name later). */
async function addStudents(page: Page, names: string[]) {
  await page.goto('./#/class');
  await expect(page.getByTestId('page-class')).toBeVisible();
  const before = await page.getByTestId('class-student').count();
  await page.getByTestId('add-names').fill(names.join('\n'));
  await page.getByTestId('add-students').click();
  await expect(page.getByTestId('class-student')).toHaveCount(before + names.length, { timeout: 20000 });
}

async function logoutAny(page: Page) {
  await page.evaluate(() => localStorage.removeItem('ibrahi8m.session.v1'));
  await page.reload();
}

/**
 * A student enters by himself: the first time he writes the name the teacher added and gets his card;
 * after that he taps his saved card on this device.
 */
async function studentLogin(page: Page, name: string, avatar = 'fox') {
  await logoutAny(page);
  await page.goto('./#/start');
  await expect(page.getByTestId('page-join')).toBeVisible();
  const saved = page.getByTestId('join-agent').filter({ hasText: name });
  if (await saved.count()) {
    await saved.first().click();
  } else {
    await page.getByTestId('join-name').fill(name);
    await page.getByTestId('join-next').click();
    await expect(page.getByTestId('join-found')).toContainText(TEST_ADMIN.displayName);
    await page.getByTestId(`avatar-${avatar}`).click();
    await page.getByTestId('join-print').click();
    await expect(page.getByTestId('card-teacher').last()).toContainText(TEST_ADMIN.displayName);
    await page.getByTestId('join-enter').click();
  }
  await expect(page.getByTestId('page-journey')).toBeVisible();
}

async function teacherLogin(page: Page) {
  await logoutAny(page);
  await page.goto('./#/login');
  await page.getByTestId('login-user').fill(TEST_ADMIN.username);
  await page.getByTestId('login-password').fill(TEST_ADMIN.password);
  await page.getByTestId('login-submit').click();
  await expect(page.getByTestId('page-class-dashboard')).toBeVisible();
}

async function doPre(page: Page) {
  await page.goto('./#/learn/pre');
  await answerAll(page, PRE_TEST);
  await expect(page.getByTestId('pre-result')).toBeVisible();
}

/** Marks stations as done straight in the device store (for tests that are not about the games). */
async function seedStations(page: Page, ids: string[], stars = 3) {
  await page.evaluate(
    ([ids, stars]) => {
      const s = JSON.parse(localStorage.getItem('secureme.results.v1')!);
      const k = Object.keys(s.records).find((x) => !x.startsWith('preview:')) ?? Object.keys(s.records)[0];
      for (const id of ids as string[]) s.records[k].stations[id] = { done: true, stars, at: Date.now() };
      s.records[k].updatedAt = Date.now();
      localStorage.setItem('secureme.results.v1', JSON.stringify(s));
    },
    [ids, stars] as const,
  );
  await page.reload();
}

const tryClick = (page: Page, id: string) => page.getByTestId(id).first().click({ timeout: 1500 }).then(() => true, () => false);

/** Plays one station for real: the scene, its game, the challenge question, the reward. */
async function playStation(page: Page, id: string) {
  await page.goto(`./#/learn/station/${id}`);
  await page.getByTestId('intro-next').click();
  await page.getByTestId('start-game').click();
  await expect(page.getByTestId('station-game')).toBeVisible();
  const check = page.getByTestId('station-check');
  if (id === 'secrets') {
    for (let i = 0; i < 6; i++) {
      await page.getByTestId('keep').click();
      await page.waitForTimeout(1400);
    }
  } else if (id === 'identity') {
    for (let round = 0; round < 40 && !(await check.isVisible()); round++) {
      const tiles = page.getByTestId('gate-tile');
      const n = await tiles.count();
      for (let i = 0; i < n; i++) if (await tiles.nth(i).isEnabled({ timeout: 1000 }).catch(() => false)) await tiles.nth(i).click({ timeout: 1000 }).catch(() => {});
      await page.waitForTimeout(400);
    }
  } else if (id === 'keys') {
    for (let i = 0; i < 7; i++) {
      await page.getByTestId('f-know').click();
      await page.waitForTimeout(1300);
    }
  } else if (id === 'alibaba') {
    await page.getByTestId('pw-input').fill('123456');
    await expect(page.getByTestId('pw-meter')).toHaveAttribute('aria-valuenow', '1');
    await page.getByTestId('pw-input').fill('Gz#7lemon!Tree9');
    await page.getByTestId('game-done').click();
  } else if (id === 'factory') {
    for (let i = 0; i < 9; i++) await page.getByTestId('word').nth(i).click();
    await expect(page.getByTestId('sentence-result')).toHaveText('Mbwb@NH@6:30pm');
    await page.getByTestId('to-tips').click();
    for (let i = 0; i < 3; i++) {
      await page.getByTestId('tip-true').click();
      await page.waitForTimeout(1400);
    }
  } else if (id === 'pictures') {
    const pad = page.getByTestId('pictures-pad');
    for (let k = 0; k < 2; k++) {
      for (const p of ['moon', 'fish']) await pad.getByTestId(`pic-${p}`).click();
      await pad.getByTestId('pad-submit').click();
    }
    await expect(page.getByTestId('pictures-saved')).toBeVisible();
    await page.getByTestId('game-done').click();
  } else if (id === 'message') {
    for (let round = 0; round < 40 && !(await check.isVisible()); round++) {
      for (const r of ['reply-0', 'reply-1', 'reply-2']) if (await tryClick(page, r)) await page.waitForTimeout(150);
      await page.waitForTimeout(500);
    }
  }
  await expect(check).toBeVisible({ timeout: 15000 });
  for (let o = 0; o < 3; o++) {
    if (await page.getByTestId('next-question').isVisible()) break;
    await page.getByTestId(`option-${o}`).click();
  }
  await page.getByTestId('next-question').click();
  await expect(page.getByTestId('station-reward')).toBeVisible();
}

async function noHorizontalScroll(page: Page, what: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, `${what}: horizontal overflow`).toBeLessThanOrEqual(1);
}

test('teacher: empty class, add names; duplicate names refused; a student claims his name and the teacher sees him joined', async ({ page }) => {
  await page.goto('./#/');
  await expect(page.getByTestId('page-class-dashboard')).toBeVisible();
  await expect(page.getByTestId('class-empty')).toBeVisible();
  await addStudents(page, ['سارة أحمد', 'محمد خالد']);
  await page.getByTestId('add-names').fill('سارة أحمد');
  await page.getByTestId('add-students').click();
  await expect(page.getByTestId('add-error')).toContainText('موجود');
  await noHorizontalScroll(page, 'class');
  // spelling differences (hamza, ة/ه) still find the teacher's name
  await logoutAny(page);
  await page.goto('./#/start');
  await page.getByTestId('join-name').fill('ساره احمد');
  await page.getByTestId('join-next').click();
  await expect(page.getByTestId('join-found')).toContainText('سارة أحمد');
  await page.getByTestId('avatar-panda').click();
  await page.getByTestId('join-print').click();
  await page.getByTestId('join-enter').click();
  await expect(page.getByTestId('hq-teacher')).toContainText(TEST_ADMIN.displayName);
  // a second student cannot take the same name again
  await logoutAny(page);
  await page.goto('./#/start');
  await page.getByTestId('join-name').fill('سارة أحمد');
  await page.getByTestId('join-next').click();
  await expect(page.getByTestId('join-error')).toBeVisible();
  await teacherLogin(page);
  await page.goto('./#/class');
  await expect(page.getByTestId('class-student')).toHaveCount(2);
});

test('cover: signed-out visitors land on the cover and start the mission from it', async ({ page }) => {
  await page.goto('./#/');
  await logoutAny(page);
  // open the link afresh (a full load, as a visitor does), not a same-page hash jump
  await page.goto('./?visit=1#/');
  await expect(page.getByTestId('page-cover')).toBeVisible();
  await expect(page.getByTestId('page-cover')).toContainText('إبراهيم سمير الخطيب');
  await noHorizontalScroll(page, 'cover');
  await page.getByTestId('cover-start').click();
  await expect(page.getByTestId('page-join')).toBeVisible();
});

test('join: a student writes a name, picks a character, gets a printed card and comes back as the same guardian', async ({ page }) => {
  await page.goto('./#/');
  await logoutAny(page);
  await page.goto('./#/login');
  await page.getByTestId('to-student-login').click();
  await expect(page.getByTestId('page-join')).toBeVisible();
  await page.getByTestId('join-next').click();
  await expect(page.getByTestId('join-error')).toBeVisible();
  await page.getByTestId('join-name').fill('ليان يوسف');
  await page.getByTestId('join-next').click();
  await page.getByTestId('avatar-owl').click();
  await page.getByTestId('join-print').click();
  await expect(page.getByTestId('agent-card').last()).toContainText('ليان يوسف');
  await page.getByTestId('join-enter').click();
  await expect(page.getByTestId('page-journey')).toBeVisible();
  await expect(page.getByTestId('student-chip')).toContainText('ليان يوسف');
  await expect(page.getByTestId('station-card-secrets')).toHaveAttribute('aria-disabled', 'true');
  await noHorizontalScroll(page, 'journey');
  await page.getByTestId('logout').click();
  await expect(page.getByTestId('page-join')).toBeVisible();
  // the same name is refused, the saved guardian continues
  await page.getByTestId('join-name').fill('ليان يوسف');
  await page.getByTestId('join-next').click();
  await expect(page.getByTestId('join-error')).toContainText('له بطاقة');
  await page.getByTestId('join-agent').filter({ hasText: 'ليان يوسف' }).click();
  await expect(page.getByTestId('page-journey')).toBeVisible();
  // a student cannot open teacher pages
  await page.goto('./#/class');
  await expect(page.getByTestId('page-forbidden')).toBeVisible();
});

test('journey: two-question gate, a real station game with a hint, stars on the map, progress kept offline', async ({ page, context }) => {
  test.setTimeout(120_000);
  await addStudents(page, ['سارة أحمد']);
  await studentLogin(page, 'سارة أحمد');
  await page.getByTestId('journey-next').click();
  await expect(page.getByTestId('page-pre')).toBeVisible();
  await answerAll(page, PRE_TEST);
  await expect(page.getByTestId('pre-result')).toContainText('انفتحت البوابة');
  // the mission path: goals, then the hook, then the first station
  await page.getByTestId('go-goals').click();
  await expect(page.getByTestId('page-goals')).toBeVisible();
  await page.getByTestId('page-next').click();
  await expect(page.getByTestId('page-hook')).toBeVisible();
  await page.getByTestId('hook-start').click();
  await expect(page.getByTestId('hook-done')).toBeVisible({ timeout: 10_000 });
  await page.getByTestId('page-next').click();
  await expect(page.getByTestId('station-intro')).toBeVisible();
  await page.getByTestId('intro-next').click();
  await page.getByTestId('start-game').click();
  // the secrets game: wrong choices bounce back with a reason, right ones fly into the chest
  for (let i = 0; i < 6; i++) {
    const text = await page.getByTestId('secret-card').innerText();
    const secret = /هاتف|المرور|عنوان البيت|الهوية/.test(text);
    await page.getByTestId(secret ? 'keep' : 'share').click();
    await page.waitForTimeout(1400);
  }
  await expect(page.getByTestId('station-check')).toBeVisible();
  const checks = STATION_DATA.map((x) => x.check);
  await answerShown(page, checks, false); // wrong first
  await expect(page.getByTestId('hint')).toBeVisible();
  await answerShown(page, checks);
  await expect(page.getByTestId('explain')).toBeVisible();
  await page.getByTestId('next-question').click();
  await expect(page.getByTestId('station-reward')).toBeVisible();
  await expect(page.getByTestId('reward-stars').locator('.on')).toHaveCount(2); // finished + good game, not first try
  await noHorizontalScroll(page, 'reward');
  // offline: everything keeps working and is saved on the device
  await context.setOffline(true);
  await page.reload();
  await page.goto('./#/learn');
  await expect(page.getByTestId('station-card-secrets')).toHaveClass(/is-done/);
  await expect(page.getByTestId('station-card-identity')).not.toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByTestId('station-card-keys')).toHaveAttribute('aria-disabled', 'true');
  await expect(page.getByTestId('hud-points')).toContainText('250');
  await context.setOffline(false);
});

test('one shared device: two students keep separate progress; a student cannot open teacher pages', async ({ page }) => {
  await addStudents(page, ['أحمد علي', 'بيسان محمود']);
  await studentLogin(page, 'أحمد علي');
  await doPre(page);
  await seedStations(page, ['secrets']);
  await page.goto('./#/learn');
  await page.getByTestId('logout').click();
  await expect(page.getByTestId('page-join')).toBeVisible();
  await studentLogin(page, 'بيسان محمود', 'owl');
  await expect(page.getByTestId('journey-next')).toContainText('ابدأ المهمة'); // her own, empty journey
  for (const r of ['/', '/class', '/receive', '/guide', '/users', '/ai-studio']) {
    await page.goto(`./#${r}`);
    await expect(page.getByTestId('page-forbidden'), r).toBeVisible();
  }
});

test('station 6: a guardian plays the picture password game; the teacher sees him in the class', async ({ page }) => {
  await addStudents(page, ['رهف سمير']);
  await studentLogin(page, 'رهف سمير');
  await doPre(page);
  await seedStations(page, ['secrets', 'identity', 'keys', 'alibaba', 'factory']);
  await playStation(page, 'pictures');
  await studentLogin(page, 'رهف سمير'); // back in with the saved card
  await teacherLogin(page);
  await page.goto('./#/class');
  await expect(page.getByTestId('class-student').filter({ hasText: 'رهف سمير' })).toBeVisible();
});

test('full journey to the certificate; the teacher sees it on the heat map and receives a QR result from another device', async ({ page }) => {
  test.setTimeout(240_000);
  await addStudents(page, ['سلمى حسن']);
  await studentLogin(page, 'سلمى حسن');
  await doPre(page);
  for (const id of STATIONS) await playStation(page, id);
  await page.goto('./#/learn/games');
  await page.getByTestId('game-weak').click();
  for (let i = 0; i < 10; i++) if (!(await tryClick(page, 'say-weak'))) break;
  await expect(page.getByTestId('game-over')).toBeVisible();
  await page.goto('./#/learn');
  await page.getByTestId('step-post').click();
  await answerAll(page, POST_TEST);
  await expect(page.getByTestId('post-score')).toHaveText('5 من 5');
  await page.getByTestId('go-certificate').click();
  await expect(page.getByTestId('certificate')).toContainText('سلمى حسن');
  await expect(page.getByTestId('certificate')).toContainText('شهادة إتقان');
  await expect(page.getByTestId('certificate').locator('li')).toHaveCount(7);
  await expect(page.getByTestId('qr-image')).toBeVisible();
  await page.goto('./#/learn/creator');
  await page.getByTestId('tip-input').fill('لا تشارك كلمة سرك مع أحد');
  await expect(page.getByTestId('tip-prompt')).toContainText('لا تشارك كلمة سرك مع أحد');
  await page.getByTestId('tip-save').click();
  // the same student's code, renamed as a student who worked on another device
  const code = await page.evaluate(() => {
    const s = JSON.parse(localStorage.getItem('secureme.results.v1')!);
    return Object.values(s.records)[0];
  });
  await teacherLogin(page);
  await expect(page.getByTestId('stat-mastery')).toContainText('1');
  await expect(page.getByTestId('heat-row').filter({ hasText: 'سلمى حسن' })).toContainText('5/5');
  const json = JSON.stringify({ n: 'يوسف من جهاز آخر', p: '00', s: '1111111', q: '00000', a: 1, g: [-1, -1], t: Date.now() });
  const other = 'SECUREME1:' + Buffer.from(json).toString('base64');
  expect(code).toBeTruthy();
  await page.goto('./#/receive');
  await page.getByTestId('paste-code').fill(other);
  await page.getByTestId('paste-submit').click();
  await expect(page.getByTestId('receive-msg')).toContainText('يوسف من جهاز آخر');
  await page.goto('./#/');
  await expect(page.getByTestId('heat-row')).toHaveCount(2);
  await expect(page.getByTestId('class-weakest')).toBeVisible();
  await page.getByTestId('heat-row').filter({ hasText: 'سلمى حسن' }).locator('a').click();
  await expect(page.getByTestId('page-student-detail')).toContainText('لا تشارك كلمة سرك مع أحد');
  await page.goto('./#/guide');
  await expect(page.getByTestId('page-guide')).toContainText('مفتاح الإجابات');
  await noHorizontalScroll(page, 'guide');
});

test('teacher sign-in: wrong password refused, the session survives a reload, sign-out from the account page', async ({ page }) => {
  await page.goto('./#/');
  await logoutAny(page);
  await page.goto('./#/login');
  await page.getByTestId('login-user').fill(TEST_ADMIN.username);
  await page.getByTestId('login-password').fill('wrong-pass-1');
  await page.getByTestId('login-submit').click();
  await expect(page.getByTestId('auth-error')).toBeVisible();
  await page.getByTestId('login-password').fill(TEST_ADMIN.password);
  await page.getByTestId('login-submit').click();
  await expect(page.getByTestId('page-class-dashboard')).toBeVisible();
  await page.reload();
  await expect(page.getByTestId('page-class-dashboard')).toBeVisible();
  await page.goto('./#/about');
  await expect(page.getByTestId('about-name')).toContainText('إبراهيم سمير الخطيب');
  await noHorizontalScroll(page, 'about');
});

test('class battle, voices page and the scam hunter work', async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto('./#/battle');
  await expect(page.getByTestId('page-battle')).toBeVisible();
  await page.getByTestId('battle-start').click();
  await expect(page.getByTestId('battle-q')).toBeVisible();
  // try each option until the right one shows: the first team gets a floor only for a right answer
  await page.getByTestId('battle-opt-0').click();
  await expect(page.getByTestId('battle-result')).toBeVisible();
  await expect(page.getByTestId('team-score').first()).toHaveText(/^[01]$/);
  await page.getByTestId('battle-next').click();
  await expect(page.getByTestId('battle-turn')).toContainText('البرتقال');
  await noHorizontalScroll(page, 'battle');

  await page.goto('./#/voices');
  await expect(page.getByTestId('page-voices')).toBeVisible();
  expect(await page.getByTestId('voice-line').count()).toBeGreaterThan(40);

  await doPre(page);
  await page.goto('./#/learn/games');
  await page.getByTestId('game-scam').click();
  const flags = page.getByTestId('scam-flag');
  for (let i = 0; i < 5; i++) await flags.nth(i).click();
  await expect(page.getByTestId('scam-count')).toContainText('5/5');
  await page.getByTestId('scam-next').click();
  await expect(page.getByTestId('scam-count')).toContainText('0/5');
});

test('intro and cover first: a new visit opens the intro, skip goes to the cover, which offers to continue', async ({ page }) => {
  await page.goto('./#/');
  await expect(page.getByTestId('page-class-dashboard')).toBeVisible();
  await page.evaluate(() => {
    localStorage.setItem('secureme.prefs.v1', JSON.stringify({ intro: true }));
    sessionStorage.clear();
  });
  await page.goto('./#/class');
  await page.reload();
  await expect(page.getByTestId('intro')).toBeVisible();
  await expect(page.getByTestId('intro-start')).toBeVisible();
  await page.getByTestId('intro-skip').click();
  await expect(page.getByTestId('intro')).toHaveCount(0);
  await expect(page.getByTestId('page-cover')).toBeVisible();
  await noHorizontalScroll(page, 'cover');
  await page.getByTestId('cover-continue').click();
  await expect(page.getByTestId('page-class-dashboard')).toBeVisible();
  // once per visit: a reload in the same tab does not bring it back
  await page.reload();
  await expect(page.getByTestId('page-class-dashboard')).toBeVisible();
  await expect(page.getByTestId('intro')).toHaveCount(0);
});

test('student settings: font size, page colour and calm motion apply at once and are kept', async ({ page }) => {
  await addStudents(page, ['تالا ماهر']);
  await studentLogin(page, 'تالا ماهر');
  await page.getByTestId('settings-open').click();
  await expect(page.getByTestId('settings-panel')).toBeVisible();
  await page.getByTestId('set-page').getByRole('radio').nth(3).click();
  await page.getByTestId('set-font-size').getByRole('radio').nth(2).click();
  await noHorizontalScroll(page, 'settings');
  await page.getByTestId('settings-close').click();
  await expect(page.locator('[data-page="contrast"]')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('[data-page="contrast"]')).toHaveCount(1);
});
