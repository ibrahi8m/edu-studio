import { OBJECTIVES, POST_TEST, PRE_TEST, STATIONS } from './content';

/**
 * Every line the app can speak, with a stable id. A recorded or AI-generated file at
 * public/voice/<id>.mp3 is played when present; otherwise the device's Arabic voice reads the text.
 */
export interface VoiceLine {
  id: string;
  text: string;
  where: string;
}

export const PRAISE_LINES = ['أحسنت!', 'رائع!', 'ممتاز!', 'إبداع!', 'مذهل!', 'عمل جميل!', 'واصل تقدّمك!', 'إجابة صحيحة!'];
export const RETRY_LINES = ['حاول مرة ثانية', 'قرّبت! فكّر مرة أخرى', 'لا بأس، جرّب من جديد'];

function build(): VoiceLine[] {
  const out: VoiceLine[] = [
    { id: 'cover-welcome', where: 'الغلاف', text: 'أهلًا يا أبطال الأمان! أنا الأستاذ إبراهيم. معًا سنتعلم كيف نحمي معلوماتنا في مهمة حارس المعلومات.' },
    { id: 'pre-intro', where: 'بوابة الحارس', text: 'قبل أن نبدأ: سؤالان فقط لنعرف ماذا تعرف. لا تقلق!' },
    { id: 'pre-open', where: 'بوابة الحارس', text: 'انفتحت البوابة! سبع محطات وسبعة أوسمة بانتظارك. اجمع النجوم!' },
    { id: 'goals-intro', where: 'أهداف المهمة', text: 'مهمتك أن تحمي معلوماتك، وتساعد أصدقاءك على حمايتها. هذه أهدافنا.' },
    ...OBJECTIVES.map((o, i) => ({ id: `goal-${i + 1}`, where: 'أهداف المهمة', text: o })),
    { id: 'hook-intro', where: 'التمهيد', text: 'روبوت لص يجرّب آلاف كلمات المرور في الثانية. أي القفلين سيصمد؟' },
    { id: 'hook-done', where: 'التمهيد', text: 'القفل القوي صمد! في هذه المهمة ستتعلم كيف تصنع قفلًا مثله.' },
  ];
  for (const s of STATIONS) {
    out.push({ id: `st-${s.id}-1`, where: `المحطة ${s.n}`, text: s.lines[0] });
    out.push({ id: `st-${s.id}-2`, where: `المحطة ${s.n}`, text: s.lines[1] });
    out.push({ id: `st-${s.id}-q`, where: `المحطة ${s.n}: سؤال التحدي`, text: s.check.text });
    out.push({ id: `st-${s.id}-win`, where: `المحطة ${s.n}: المكافأة`, text: `أحسنت! حصلت على وسام ${s.badge}. ${s.idea}` });
  }
  PRE_TEST.forEach((q, i) => out.push({ id: `pre-q${i + 1}`, where: 'بوابة الحارس', text: q.text }));
  POST_TEST.forEach((q, i) => out.push({ id: `post-q${i + 1}`, where: 'التحدي النهائي', text: q.text }));
  out.push(
    { id: 'map-intro', where: 'خريطة الدرس', text: 'هذه خريطة الدرس: كل ما تعلمته في صفحة واحدة. راجعها قبل التحدي النهائي.' },
    { id: 'post-intro', where: 'التحدي النهائي', text: 'وصلت إلى القلعة! خمسة أسئلة. أجب عن أربعة إجابة صحيحة لتصبح بطلًا.' },
    { id: 'bravo', where: 'التحدي النهائي', text: 'برافو! أنت حارس معلومات حقيقي.' },
    { id: 'retry-final', where: 'التحدي النهائي', text: 'قريب! حاول مرة ثانية، أنت تستطيع.' },
    { id: 'certificate', where: 'الشهادة', text: 'مبروك! لقد حصلت على شهادتك.' },
  );
  PRAISE_LINES.forEach((t, i) => out.push({ id: `praise-${i + 1}`, where: 'التشجيع', text: t }));
  RETRY_LINES.forEach((t, i) => out.push({ id: `retry-${i + 1}`, where: 'التشجيع', text: t }));
  return out;
}

export const VOICE_LINES: VoiceLine[] = build();
export const VOICE_BY_ID: Record<string, VoiceLine> = Object.fromEntries(VOICE_LINES.map((l) => [l.id, l]));

export const voiceUrl = (id: string) => `${import.meta.env.BASE_URL ?? './'}voice/${id}.mp3`;

/** The script as a plain text file: one line per clip, «file name | text». */
export function voiceScript(): string {
  const head = [
    'IBRAHI8M SECURE ME — نص التسجيلات الصوتية',
    'كل سطر = ملف صوتي واحد. احفظ كل ملف بالاسم المكتوب في أول السطر، بصيغة mp3.',
    'ضع الملفات كلها في مجلد واحد اسمه voice وأرسلها.',
    '',
  ];
  return head.concat(VOICE_LINES.map((l) => `${l.id}.mp3 | ${l.where} | ${l.text}`)).join('\n');
}
