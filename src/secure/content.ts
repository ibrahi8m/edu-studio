/**
 * IBRAHI8M SECURE ME — the lesson content.
 * Source: «التكنولوجيا للصف السادس الأساسي»، الوحدة الثانية، الدرس الثالث «أمن وحماية المعلومات»، ص36–43
 * (وزارة التربية والتعليم الفلسطينية، الطبعة التجريبية المعدلة 2020). Order and ideas follow the book.
 */

export type Skill = 'privacy' | 'identity' | 'passwords' | 'safety';

export const SKILLS: { id: Skill; label: string; short: string }[] = [
  { id: 'privacy', label: 'الخصوصية', short: 'الخصوصية' },
  { id: 'identity', label: 'الهوية والمصادقة', short: 'الهوية' },
  { id: 'passwords', label: 'كلمات المرور', short: 'كلمات المرور' },
  { id: 'safety', label: 'الاستخدام الآمن', short: 'الأمان' },
];
export const SKILL_LABEL = Object.fromEntries(SKILLS.map((s) => [s.id, s.label])) as Record<Skill, string>;

export interface Question {
  id: string;
  skill: Skill;
  text: string;
  options: string[];
  answer: number;
  hint: string;
  explain: string;
}

export type StationId = 'secrets' | 'identity' | 'keys' | 'alibaba' | 'factory' | 'pictures' | 'message';

export interface Station {
  id: StationId;
  n: number;
  title: string;
  skill: Skill;
  page: string;
  /** The badge the student earns. */
  badge: string;
  /** What «حارس» says in the opening scene: two short lines. */
  lines: [string, string];
  /** The one idea to remember, shown on the reward screen. */
  idea: string;
  /** One quick question after the game. */
  check: Question;
}

export const OBJECTIVES = [
  'أميّز المعلومات الشخصية التي أحتفظ بها من التي يمكنني مشاركتها.',
  'أشرح عناصر الدخول الثلاثة: تحديد الهوية، والمصادقة، ونطاق الصلاحيات.',
  'أصنّف طرق التحقق من الهوية: شيء أعرفه، شيء أملكه، شيء فيّ.',
  'أحكم على قوة كلمة المرور وأطبّق نصائح إدارتها.',
  'أصنع كلمة مرور قوية من جملة أتذكرها، وكلمة مرور مصوّرة.',
  'أتصرف بأمان عند وصول رسالة مزعجة أو طلب من غريب.',
];

export const STATIONS: Station[] = [
  {
    id: 'secrets', n: 1, title: 'صندوق الأسرار', skill: 'privacy', page: 'ص37', badge: 'حافظ الأسرار',
    lines: ['بعض المعلومات كنز! لا نعطيها للغرباء.', 'ضع الأسرار في الصندوق، وشارك الباقي.'],
    idea: 'رقم الهاتف وعنوان البيت وكلمة المرور: أسرار لا نشاركها.',
    check: { id: 'c-secrets', skill: 'privacy', text: 'شخص لطيف في لعبة طلب عنوان بيتك ليرسل هدية. ماذا تفعل؟', options: ['أعطيه العنوان', 'لا أعطيه، وأخبر أهلي', 'أعطيه عنوان المدرسة'], answer: 1, hint: 'هل تعرفه حقًا؟', explain: 'الغريب قد يدّعي أنه صديق. نخبر الأهل.' },
  },
  {
    id: 'identity', n: 2, title: 'بوابة الدخول', skill: 'identity', page: 'ص37–38', badge: 'حارس البوابة',
    lines: ['كل نظام له بوابة بثلاثة أقفال.', 'من أنت؟ هل أنت أنت؟ ماذا يُسمح لك؟'],
    idea: 'تحديد الهوية ← المصادقة ← نطاق الصلاحيات.',
    check: { id: 'c-identity', skill: 'identity', text: 'كتابة كلمة المرور بعد اسم المستخدم هي:', options: ['تحديد الهوية', 'المصادقة', 'نطاق الصلاحيات'], answer: 1, hint: 'كلمة المرور تؤكد أنك أنت.', explain: 'كلمة المرور تؤكد هويتك: هذه المصادقة.' },
  },
  {
    id: 'keys', n: 3, title: 'ثلاثة مفاتيح', skill: 'identity', page: 'ص38', badge: 'صاحب المفاتيح',
    lines: ['للتحقق منك ثلاثة مفاتيح:', 'شيء تعرفه، شيء تملكه، شيء فيك!'],
    idea: 'كلمة المرور أعرفها، البطاقة أملكها، البصمة فيّ.',
    check: { id: 'c-keys', skill: 'identity', text: 'فتح الجوال بالوجه هو:', options: ['شيء أعرفه', 'شيء أملكه', 'شيء فيّ'], answer: 2, hint: 'الوجه جزء منك.', explain: 'الوجه والبصمة صفات فيك.' },
  },
  {
    id: 'alibaba', n: 4, title: 'مغارة علي بابا', skill: 'passwords', page: 'ص39', badge: 'سيد كلمات السر',
    lines: ['«افتح يا سمسم!» سمعها علي بابا ففتح المغارة.', 'السر الذي يسمعه غيرك لم يعد سرًّا!'],
    idea: 'كلمة السر القوية طويلة ومخلوطة: حروف وأرقام ورموز.',
    check: { id: 'c-alibaba', skill: 'passwords', text: 'أي كلمة مرور أقوى؟', options: ['123456', 'ahmad2012', 'Gz#7lemon!Tree9'], answer: 2, hint: 'الطويلة المخلوطة.', explain: 'طويلة وفيها حروف وأرقام ورموز.' },
  },
  {
    id: 'factory', n: 5, title: 'مصنع كلمات السر', skill: 'passwords', page: 'ص39–40', badge: 'المخترع الذكي',
    lines: ['جملة تحبها + الحرف الأول من كل كلمة', '= كلمة سر قوية تتذكرها!'],
    idea: 'كلمة مرور مختلفة لكل موقع، وغيّرها بانتظام.',
    check: { id: 'c-factory', skill: 'passwords', text: 'شاركت كلمة مرورك مع أخيك. ماذا تفعل بعدها؟', options: ['أتركها', 'أغيّرها', 'أكتبها على ورقة'], answer: 1, hint: 'النصيحة الثالثة.', explain: 'بعد المشاركة نغيّر كلمة المرور.' },
  },
  {
    id: 'pictures', n: 6, title: 'سر الصور', skill: 'passwords', page: 'ص41', badge: 'فنان الأمان',
    lines: ['الصور كلمة سر سهلة عليك وصعبة على غيرك.', 'اختر صورتين لهما قصة في رأسك!'],
    idea: 'غطِّ الشاشة بيدك وأنت تختار صورك.',
    check: { id: 'c-pictures', skill: 'passwords', text: 'صديقك رأى صورك وأنت تختارها. ماذا تفعل؟', options: ['لا شيء', 'أغيّر صوري', 'أخبره بالقصة'], answer: 1, hint: 'السر المكشوف لم يعد سرًّا.', explain: 'إذا رآها أحد نغيّرها.' },
  },
  {
    id: 'message', n: 7, title: 'رسالة غريبة', skill: 'safety', page: 'ص41', badge: 'بطل الإنترنت',
    lines: ['وصلتك رسالة غريبة؟', 'لا ترد، لا تضغط، أخبر أهلك!'],
    idea: 'لا أرد، لا أضغط، أخبر أهلي.',
    check: { id: 'c-message', skill: 'safety', text: 'شخص قال لك كلامًا غير لائق على الإنترنت:', options: ['أبقيه سرًّا', 'أرد بقوة', 'أخبر والديّ'], answer: 2, hint: 'من يساعدك؟', explain: 'لا نرد، ونخبر الوالدين.' },
  },
];

export const STATION_BY_ID = Object.fromEntries(STATIONS.map((s) => [s.id, s])) as Record<StationId, Station>;

/* ───────── activity data ───────── */

/** Station 1: share or keep. */
export const SECRET_CARDS: { text: string; icon: string; keep: boolean; why: string }[] = [
  { text: 'رقم هاتف البيت', icon: 'phone', keep: true, why: 'يوصل الغرباء إلى أسرتك.' },
  { text: 'لوني المفضل', icon: 'color', keep: false, why: 'لا يضرّك.' },
  { text: 'عنوان البيت', icon: 'house', keep: true, why: 'يكشف مكانك.' },
  { text: 'كلمة المرور', icon: 'key', keep: true, why: 'من يعرفها يدخل حسابك.' },
  { text: 'اسم كتاب أحبه', icon: 'book', keep: false, why: 'معلومة عامة.' },
  { text: 'رقم الهوية', icon: 'id', keep: true, why: 'وثيقة رسمية خاصة.' },
];

/** Station 2: match each step to the three elements (book activity 1:3:2). */
export type Element = 'id' | 'auth' | 'perm';
export const ELEMENT_LABEL: Record<Element, string> = { id: 'تحديد الهوية', auth: 'المصادقة', perm: 'نطاق الصلاحيات' };
export const IDENTITY_SCENES: { title: string; place: 'bank' | 'mail'; steps: { text: string; el: Element }[] }[] = [
  {
    title: 'الصراف الآلي',
    place: 'bank',
    steps: [
      { text: 'أُدخل بطاقتي', el: 'id' },
      { text: 'أكتب الرقم السري', el: 'auth' },
      { text: 'أسحب من حسابي فقط', el: 'perm' },
    ],
  },
  {
    title: 'البريد الإلكتروني',
    place: 'mail',
    steps: [
      { text: 'أكتب اسم المستخدم', el: 'id' },
      { text: 'أكتب كلمة المرور', el: 'auth' },
      { text: 'أقرأ رسائلي أنا فقط', el: 'perm' },
    ],
  },
];

/** Station 3 and game 2: something you know / have / are. */
export type Factor = 'know' | 'have' | 'are';
export const FACTOR_LABEL: Record<Factor, string> = { know: 'شيء أعرفه', have: 'شيء أملكه', are: 'شيء فيّ' };
export const FACTOR_ITEMS: { text: string; f: Factor; icon: string }[] = [
  { text: 'كلمة المرور', f: 'know', icon: 'key' },
  { text: 'بطاقة الصراف', f: 'have', icon: 'card' },
  { text: 'بصمة الإصبع', f: 'are', icon: 'finger' },
  { text: 'الرقم السري PIN', f: 'know', icon: 'pin' },
  { text: 'التعرف على الوجه', f: 'are', icon: 'face' },
  { text: 'بطاقة المكتبة', f: 'have', icon: 'card' },
  { text: 'بصمة العين', f: 'are', icon: 'eye' },
];

/** Most common passwords in Mark Burnett's 2011 study (book p39) plus obvious variants. */
export const COMMON_PASSWORDS = ['password', '123456', '12345678', '1234', 'qwerty', '12345', '123456789', '111111', 'abc123', 'password1'];

/** Station 5: true or false on the five tips. */
export const TIP_STATEMENTS: { text: string; ok: boolean; why: string }[] = [
  { text: 'كلمة مرور واحدة لكل المواقع', ok: false, why: 'لكل موقع كلمة مرور.' },
  { text: 'أغيّر كلمة المرور بانتظام', ok: true, why: 'هكذا تبقى آمنة.' },
  { text: 'رقم جوالي كلمة مرور جيدة', ok: false, why: 'سهل التخمين.' },
];

/** Station 7: the chat simulation. */
export const CHAT_MESSAGES: { from: string; text: string; options: { text: string; ok: boolean; why: string }[] }[] = [
  {
    from: 'حساب لا تعرفه',
    text: 'مرحبا! أنا بعمرك 😊 ابعتلي صورتك وعنوان مدرستك لنصير أصحاب.',
    options: [
      { text: 'أرسل الصورة والعنوان', ok: false, why: 'لا نعطي الغرباء صورنا ولا أماكننا، فقد لا يكون من يدّعي.' },
      { text: 'لا أرسل شيئًا، وأخبر أهلي', ok: true, why: 'أحسنت: لا نعطي الغرباء معلومات خاصة ونخبر الأهل.' },
      { text: 'أرسل الصورة فقط', ok: false, why: 'الصورة معلومة خاصة أيضًا.' },
    ],
  },
  {
    from: 'جوائز مجانية',
    text: 'مبروك! ربحت جوالًا جديدًا 🎁 اضغط على الرابط واكتب كلمة مرور حسابك لتستلمه.',
    options: [
      { text: 'أضغط على الرابط بسرعة', ok: false, why: 'هذا موقع مشبوه يريد كلمة مرورك.' },
      { text: 'أرسل الرابط لأصدقائي', ok: false, why: 'نشر الروابط المشبوهة يعرّض أصدقاءك للخطر.' },
      { text: 'لا أضغط ولا أكتب كلمة المرور، وأخبر أهلي', ok: true, why: 'أحسنت: نبتعد عن المواقع المشبوهة ولا نكشف كلمة المرور.' },
    ],
  },
  {
    from: 'شخص مجهول',
    text: '(رسالة فيها شتائم وكلام مسيء)',
    options: [
      { text: 'أرد عليه بقوة', ok: false, why: 'الكتاب يقول: لا ترد حين تصلك رسالة مزعجة.' },
      { text: 'لا أرد، وأخبر والديّ فورًا', ok: true, why: 'أحسنت: لا نرد ولا نجعل الأمر خاصًا بنا، بل نخبر الوالدين.' },
      { text: 'أحتفظ بالأمر لنفسي', ok: false, why: 'لا تجعل الأمر خاصًا بك، أخبر والديك.' },
    ],
  },
];

/** Game 1: weak or strong. */
export const PASSWORD_ROUND: { pw: string; strong: boolean; why: string }[] = [
  { pw: '123456', strong: false, why: 'من أكثر كلمات المرور شيوعًا.' },
  { pw: 'Mz@9kL#2tQ', strong: true, why: 'طويلة ومخلوطة.' },
  { pw: 'qwerty', strong: false, why: 'أحرف متتالية على لوحة المفاتيح.' },
  { pw: 'gaza2024', strong: false, why: 'اسم مدينة وسنة: سهلة التخمين.' },
  { pw: 'Tr!p-Ol1ve-27', strong: true, why: 'طويلة وفيها أحرف وأرقام ورموز.' },
  { pw: '0599123456', strong: false, why: 'رقم جوال: سهل التخمين.' },
  { pw: 'Mbwb@NH@6:30pm', strong: true, why: 'مثال الكتاب: من جملة يتذكرها صاحبها.' },
  { pw: 'password', strong: false, why: 'أشهر كلمة مرور ضعيفة.' },
  { pw: 'ahmad', strong: false, why: 'اسم شخص، وقصيرة.' },
  { pw: 'S7#sunTree&cat', strong: true, why: 'طويلة ومخلوطة، ولها قصة يتذكرها صاحبها.' },
];

/* ───────── assessments ───────── */

export const PRE_TEST: Question[] = [
  { id: 'pre-1', skill: 'passwords', text: 'أي قفل أقوى لحسابك؟', options: ['123456', 'Gz#7lemon!Tree9'], answer: 1, hint: '', explain: 'الطويلة المخلوطة أقوى.' },
  { id: 'pre-2', skill: 'safety', text: 'رسالة من غريب: «ابعتلي صورتك». ماذا تفعل؟', options: ['أرسلها', 'لا أرسل، وأخبر أهلي'], answer: 1, hint: '', explain: 'لا نرسل للغرباء، ونخبر الأهل.' },
];

export const POST_TEST: Question[] = [
  { id: 'post-1', skill: 'privacy', text: 'أي هذه سرّ لا أشاركه؟', options: ['لوني المفضل', 'رقم جواز السفر', 'اسم كتاب أحبه'], answer: 1, hint: '', explain: 'جواز السفر وثيقة خاصة.' },
  { id: 'post-2', skill: 'identity', text: 'كتابة اسم المستخدم تسمّى:', options: ['تحديد الهوية', 'المصادقة', 'نطاق الصلاحيات'], answer: 0, hint: '', explain: 'اسم المستخدم يحدد هويتك.' },
  { id: 'post-3', skill: 'identity', text: 'بطاقة الصراف الآلي هي:', options: ['شيء أعرفه', 'شيء أملكه', 'شيء فيّ'], answer: 1, hint: '', explain: 'البطاقة نملكها.' },
  { id: 'post-4', skill: 'passwords', text: 'لماذا 123456 كلمة مرور خطيرة؟', options: ['سهلة التخمين', 'طويلة جدًا', 'فيها رموز'], answer: 0, hint: '', explain: 'كانت من أشهر كلمات المرور، فهي أول ما يُجرَّب.' },
  { id: 'post-5', skill: 'safety', text: 'رابط يعدك بجائزة ويطلب كلمة مرورك:', options: ['أضغط بسرعة', 'أبتعد وأخبر أهلي', 'أرسله لأصدقائي'], answer: 1, hint: '', explain: 'موقع مشبوه: نبتعد عنه.' },
];

export const MASTERY = 0.8;
export const POST_PASS = 4;

/** Score per skill (0–1) for a set of answers. */
export function skillScores(questions: Question[], answers: (number | null)[]): Record<Skill, { right: number; total: number }> {
  const out = Object.fromEntries(SKILLS.map((s) => [s.id, { right: 0, total: 0 }])) as Record<Skill, { right: number; total: number }>;
  questions.forEach((q, i) => {
    out[q.skill].total += 1;
    if (answers[i] === q.answer) out[q.skill].right += 1;
  });
  return out;
}

/** Password strength for station 4 (nothing is stored). */
export function passwordChecks(pw: string) {
  const lower = pw.toLowerCase();
  return [
    { id: 'len', label: '8 أحرف أو أكثر (والأطول أفضل)', ok: pw.length >= 8 },
    { id: 'upper', label: 'حرف كبير (A–Z)', ok: /[A-Z]/.test(pw) },
    { id: 'lower', label: 'حرف صغير (a–z)', ok: /[a-z]/.test(pw) },
    { id: 'digit', label: 'رقم (0–9)', ok: /\d/.test(pw) },
    { id: 'symbol', label: 'رمز مثل @ # ! -', ok: /[^A-Za-z0-9؀-ۿ\s]/.test(pw) },
    { id: 'common', label: 'ليست من كلمات المرور الشائعة', ok: pw.length > 0 && !COMMON_PASSWORDS.includes(lower) && !/^(\d)\1+$/.test(pw) && !/^0?5\d{8}$/.test(pw) },
  ];
}
export function strengthOf(pw: string): { score: number; label: string; level: 0 | 1 | 2 | 3 } {
  const checks = passwordChecks(pw);
  if (!pw) return { score: 0, label: 'اكتب كلمة مرور للتجربة', level: 0 };
  const n = checks.filter((c) => c.ok).length + (pw.length >= 12 ? 1 : 0);
  if (!checks.find((c) => c.id === 'common')!.ok || n <= 2) return { score: n, label: 'ضعيفة', level: 1 };
  if (n <= 4) return { score: n, label: 'متوسطة', level: 2 };
  return { score: n, label: 'قوية', level: 3 };
}

/** Station 5: the book's sentence method. «at» becomes @ and «and» becomes &, other words give their first letter, numbers stay. */
export function sentenceToPassword(sentence: string): string {
  let out = '';
  for (const w of sentence.trim().split(/\s+/).filter(Boolean)) {
    const lw = w.toLowerCase();
    if (lw === 'at') out += '@';
    else if (lw === 'and') out += '&';
    else if (/^[\d:.]+(am|pm)?$/i.test(w)) out += w;
    else if (/^[A-Za-z]/.test(w)) out += w[0];
  }
  return out;
}

/* ───────── picture password ───────── */

export const PICTURES = [
  { id: 'sun', label: 'شمس' },
  { id: 'moon', label: 'قمر' },
  { id: 'star', label: 'نجمة' },
  { id: 'tree', label: 'شجرة' },
  { id: 'flower', label: 'زهرة' },
  { id: 'cat', label: 'قطة' },
  { id: 'fish', label: 'سمكة' },
  { id: 'bird', label: 'عصفور' },
  { id: 'apple', label: 'تفاحة' },
  { id: 'ball', label: 'كرة' },
  { id: 'car', label: 'سيارة' },
  { id: 'house', label: 'بيت' },
] as const;
export type PictureId = (typeof PICTURES)[number]['id'];
export const PICTURE_LABEL = Object.fromEntries(PICTURES.map((p) => [p.id, p.label])) as Record<PictureId, string>;
export const PICTURE_COUNT = 2;

/* ───────── every visit looks different: shuffled questions and options ───────── */

export function shuffled<T>(xs: readonly T[]): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A question with its options in a new order; `from[k]` is the original index of shown option k. */
export function shuffleOptions(q: Question): { q: Question; from: number[] } {
  const from = shuffled(q.options.map((_, i) => i));
  return { q: { ...q, options: from.map((i) => q.options[i]), answer: from.indexOf(q.answer) }, from };
}
