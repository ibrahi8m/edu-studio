import { expect, test, type Page } from '@playwright/test';
import { TEST_ADMIN } from './auth-setup';

/**
 * IBRAHI8M SECURE ME — the whole story, in the browser, on every screen size of the config:
 * the teacher adds students, students sign in with pictures on ONE shared device, do the journey,
 * and the teacher sees the results (also from another device, by QR code text).
 */

const PRE = [1, 1, 0, 2, 1, 2, 0, 1];
const POST = [1, 2, 0, 2, 2, 1, 1, 0, 0, 1];
const STATIONS = ['secrets', 'identity', 'keys', 'alibaba', 'factory', 'pictures', 'message'];

async function addStudents(page: Page, names: string[]) {
  await page.goto('./#/class');
  await expect(page.getByTestId('page-class')).toBeVisible();
  await page.getByTestId('add-names').fill(names.join('\n'));
  await page.getByTestId('add-students').click();
  await expect(page.getByTestId('class-student')).toHaveCount(names.length, { timeout: 20000 });
  const store = JSON.parse((await page.evaluate(() => localStorage.getItem('ibrahi8m.accounts.v1')))!);
  return Object.fromEntries(names.map((n) => [n, store.accounts.find((a: { displayName: string }) => a.displayName === n).starterPics as string[]]));
}

async function logoutAny(page: Page) {
  await page.evaluate(() => localStorage.removeItem('ibrahi8m.session.v1'));
  await page.reload();
}

async function studentLogin(page: Page, name: string, pics: string[]) {
  await logoutAny(page);
  await page.goto('./#/student-login');
  await page.getByTestId('roster-name').filter({ hasText: name }).click();
  for (const p of pics) await page.getByTestId(`pic-${p}`).click();
  await page.getByTestId('pad-submit').click();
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
  for (const a of PRE) await page.getByTestId(`option-${a}`).click();
  await expect(page.getByTestId('pre-result')).toBeVisible();
}

async function doStation(page: Page, id: string) {
  await page.goto(`./#/learn/station/${id}`);
  await page.getByTestId('tab-check').click();
  for (let q = 0; q < 2; q++) {
    for (let o = 0; o < 3; o++) {
      if (await page.getByTestId('next-question').isVisible()) break;
      await page.getByTestId(`option-${o}`).click();
    }
    await page.getByTestId('next-question').click();
  }
  await expect(page.getByTestId('station-done')).toBeVisible();
}

async function noHorizontalScroll(page: Page, what: string) {
  const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(over, `${what}: horizontal overflow`).toBeLessThanOrEqual(1);
}

test('teacher: empty class, add students, printable picture cards; duplicate names refused', async ({ page }) => {
  await page.goto('./#/');
  await expect(page.getByTestId('page-class-dashboard')).toBeVisible();
  await expect(page.getByTestId('class-empty')).toBeVisible();
  const pics = await addStudents(page, ['سارة أحمد', 'محمد خالد']);
  expect(pics['سارة أحمد']).toHaveLength(3);
  await expect(page.getByTestId('class-student').first().locator('ol li')).toHaveCount(3);
  await page.getByTestId('add-names').fill('سارة أحمد');
  await page.getByTestId('add-students').click();
  await expect(page.getByTestId('add-error')).toContainText('موجود');
  await noHorizontalScroll(page, 'class');
});

test('login page: the student door, wrong pictures refused, right pictures open the journey', async ({ page }) => {
  const pics = await addStudents(page, ['ليان يوسف']);
  await logoutAny(page);
  await page.goto('./#/login');
  await expect(page.getByTestId('to-student-login')).toBeVisible();
  await page.getByTestId('to-student-login').click();
  await expect(page.getByTestId('page-student-login')).toBeVisible();
  await page.getByTestId('roster-name').filter({ hasText: 'ليان يوسف' }).click();
  const right = pics['ليان يوسف'];
  for (const p of [right[1], right[0], right[2]]) await page.getByTestId(`pic-${p}`).click();
  await page.getByTestId('pad-submit').click();
  await expect(page.getByTestId('auth-error')).toContainText('غير صحيح');
  for (const p of right) await page.getByTestId(`pic-${p}`).click();
  await page.getByTestId('pad-submit').click();
  await expect(page.getByTestId('page-journey')).toBeVisible();
  await expect(page.getByTestId('student-chip')).toContainText('ليان يوسف');
  // stations are locked until the pre-test
  await expect(page.getByTestId('station-card-secrets')).toHaveAttribute('aria-disabled', 'true');
  await noHorizontalScroll(page, 'journey');
});

test('journey: pre-test paths, a station with hint and retry, progress kept after reload and offline', async ({ page, context }) => {
  const pics = await addStudents(page, ['سارة أحمد']);
  await studentLogin(page, 'سارة أحمد', pics['سارة أحمد']);
  await page.getByTestId('journey-next').click();
  await expect(page.getByTestId('page-pre')).toBeVisible();
  // answer: privacy 2/2, identity 0/2, others 1/2
  for (const a of [1, 1, 1, 0, 1, 0, 0, 0]) await page.getByTestId(`option-${a}`).click();
  await expect(page.getByTestId('pre-result')).toContainText('مسار إثراء');
  await expect(page.getByTestId('pre-result')).toContainText('مسار دعم');
  // station 2 (identity) shows the support box; station 1 (privacy) the enrichment box
  await page.goto('./#/learn/station/identity');
  await expect(page.getByTestId('support-box')).toBeVisible();
  await page.goto('./#/learn/station/secrets');
  await expect(page.getByTestId('enrich-box')).toBeVisible();
  await page.getByTestId('to-try').click();
  const cards = page.getByTestId('secret-card');
  for (let i = 0; i < (await cards.count()); i++) await cards.nth(i).getByTestId('keep').click();
  await expect(page.getByTestId('activity-score')).toBeVisible();
  await page.getByTestId('to-check').click();
  await page.getByTestId('option-0').click(); // wrong
  await expect(page.getByTestId('hint')).toBeVisible();
  await page.getByTestId('option-1').click();
  await expect(page.getByTestId('explain')).toBeVisible();
  await page.getByTestId('next-question').click();
  await page.getByTestId('option-0').click();
  await page.getByTestId('next-question').click();
  await expect(page.getByTestId('station-done')).toContainText('1 من 2');
  // offline: everything keeps working and is saved on the device
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByTestId('page-journey').or(page.getByTestId('page-station-secrets'))).toBeVisible();
  await page.goto('./#/learn');
  await expect(page.getByTestId('station-card-secrets')).toHaveClass(/is-done/);
  await expect(page.getByTestId('offline-chip')).toBeVisible();
  await doStation(page, 'identity');
  await context.setOffline(false);
  await page.reload();
  await page.goto('./#/learn');
  await expect(page.getByTestId('journey-progress')).toHaveAttribute('aria-valuenow', '33'); // pre + 2 of 9 steps
});

test('one shared device: two students keep separate progress; a student cannot open teacher pages', async ({ page }) => {
  const pics = await addStudents(page, ['أحمد علي', 'بيسان محمود']);
  await studentLogin(page, 'أحمد علي', pics['أحمد علي']);
  await doPre(page);
  await doStation(page, 'secrets');
  await page.goto('./#/learn');
  await page.getByTestId('logout').click();
  await expect(page.getByTestId('page-student-login')).toBeVisible();
  await page.getByTestId('roster-name').filter({ hasText: 'بيسان محمود' }).click();
  for (const p of pics['بيسان محمود']) await page.getByTestId(`pic-${p}`).click();
  await page.getByTestId('pad-submit').click();
  await expect(page.getByTestId('page-journey')).toBeVisible();
  await expect(page.getByTestId('journey-next')).toContainText('بوابة الحارس'); // her own, empty journey
  for (const r of ['/', '/class', '/receive', '/guide', '/users', '/ai-studio']) {
    await page.goto(`./#${r}`);
    await expect(page.getByTestId('page-forbidden'), r).toBeVisible();
  }
});

test('station 6: the student chooses their own pictures and signs in with them; the teacher card hides them', async ({ page }) => {
  const pics = await addStudents(page, ['رهف سمير']);
  await studentLogin(page, 'رهف سمير', pics['رهف سمير']);
  await doPre(page);
  await page.goto('./#/learn/station/pictures');
  await page.getByTestId('tab-try').click();
  const pad = page.getByTestId('pictures-pad');
  for (const p of ['moon', 'fish', 'house']) await pad.getByTestId(`pic-${p}`).click();
  await pad.getByTestId('pad-submit').click();
  for (const p of ['moon', 'fish', 'house']) await page.getByTestId('pictures-pad').getByTestId(`pic-${p}`).click();
  await page.getByTestId('pictures-pad').getByTestId('pad-submit').click();
  await expect(page.getByTestId('pictures-saved')).toBeVisible();
  await studentLogin(page, 'رهف سمير', ['moon', 'fish', 'house']);
  await teacherLogin(page);
  await page.goto('./#/class');
  await expect(page.getByTestId('class-student').filter({ hasText: 'رهف سمير' })).toContainText('اختار صوره الخاصة');
  await expect(page.getByTestId('class-student').filter({ hasText: 'رهف سمير' }).locator('ol')).toHaveCount(0);
});

test('full journey to the certificate; the teacher sees it on the heat map and receives a QR result from another device', async ({ page }) => {
  test.setTimeout(240_000);
  const pics = await addStudents(page, ['سلمى حسن']);
  await studentLogin(page, 'سلمى حسن', pics['سلمى حسن']);
  await doPre(page);
  for (const id of STATIONS) await doStation(page, id);
  await page.goto('./#/learn/games');
  await page.getByTestId('game-weak').click();
  for (let i = 0; i < 10; i++) await page.getByTestId('say-weak').click();
  await expect(page.getByTestId('game-over')).toBeVisible();
  await page.goto('./#/learn/post');
  for (const a of POST) await page.getByTestId(`option-${a}`).click();
  await expect(page.getByTestId('post-score')).toHaveText('10 من 10');
  await page.getByTestId('go-certificate').click();
  await expect(page.getByTestId('certificate')).toContainText('سلمى حسن');
  await expect(page.getByTestId('certificate')).toContainText('شهادة إتقان');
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
  await expect(page.getByTestId('heat-row').filter({ hasText: 'سلمى حسن' })).toContainText('10/10');
  const json = JSON.stringify({ n: 'يوسف من جهاز آخر', p: '00000000', s: '1111111', q: '0000000000', a: 1, g: [-1, -1], t: Date.now() });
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
