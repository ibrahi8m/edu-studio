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
  goal: string;
  learn: string[];
  /** Extra example shown on the support path (pre-test result 0 of 2 in this skill). */
  support: string;
  /** Extra challenge shown on the enrichment path (pre-test result 2 of 2 in this skill). */
  enrich: string;
  check: Question[];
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
    id: 'secrets',
    n: 1,
    title: 'صندوق الأسرار',
    skill: 'privacy',
    page: 'ص37',
    goal: 'أميّز ما أحتفظ به وما أشاركه.',
    learn: [
      'هناك أشياء نحافظ على سرّيتها في حياتنا: لا نخبر الغرباء أين نضع مفتاح البيت.',
      'على الإنترنت قد تلتقي بأشخاص لا تعرفهم. قد يدّعي أحدهم أنه صديقك، أو يكون لطيفًا معك وهو يسعى للإضرار بك.',
      'لا تنشر بياناتك الشخصية في المواقع وشبكات التواصل، فهي تصبح متاحة للجميع، ومنهم الغرباء.',
      'استشر أهلك قبل نشر أي معلومة عنك أو عن أسرتك.',
    ],
    support: 'مثال: رقم هاتف البيت يوصل أي شخص إلى أسرتك، أما لونك المفضل فلا يضرّك إن عرفه الناس.',
    enrich: 'تحدٍّ: فكّر في معلومة تبدو بسيطة لكنها تكشف مكانك، مثل صورة أمام باب مدرستك.',
    check: [
      {
        id: 'c-secrets-1',
        skill: 'privacy',
        text: 'شخص لطيف تعرّفت عليه في لعبة على الإنترنت طلب عنوان بيتك ليرسل لك هدية. ماذا تفعل؟',
        options: ['أعطيه العنوان لأنه لطيف', 'لا أعطيه العنوان وأخبر أهلي', 'أعطيه عنوان مدرستي بدلًا من البيت'],
        answer: 1,
        hint: 'هل تعرف هذا الشخص حقًا؟',
        explain: 'قد يدّعي الغريب أنه صديق وهو يريد الإضرار بك، فلا نعطيه أي معلومة خاصة ونخبر الأهل.',
      },
      {
        id: 'c-secrets-2',
        skill: 'privacy',
        text: 'قبل أن أنشر صورة لعائلتي على الإنترنت يجب أن:',
        options: ['أستشير أهلي', 'أنشرها فورًا', 'أرسلها لأصدقاء جدد أولًا'],
        answer: 0,
        hint: 'الكتاب ينصح بخطوة قبل نشر أي شيء عن الأسرة.',
        explain: 'ننشر عن أنفسنا وأسرتنا بعد استشارة أولياء الأمر.',
      },
    ],
  },
  {
    id: 'identity',
    n: 2,
    title: 'أنا هو أنا',
    skill: 'identity',
    page: 'ص37–38',
    goal: 'أشرح عناصر الدخول الثلاثة وأطبّقها.',
    learn: [
      'للحفاظ على أمن المعلومات نراعي ثلاثة أمور عند الدخول إلى أي نظام:',
      'تحديد الهوية: كتابة اسم المستخدم، وهو اسم فريد يميّزك.',
      'المصادقة على الهوية: كلمة المرور التي تؤكد أنك أنت صاحب الاسم.',
      'نطاق الصلاحيات: ما يسمح لك النظام بفعله، مثل القراءة فقط أو التعديل والحذف.',
      'دخولك إلى هذا التطبيق مرّ بالخطوات الثلاث نفسها!',
    ],
    support: 'مثال: في المدرسة، اسمك في الكشف هو هويتك، وبطاقتك تثبت أنك أنت، والمعلم يحدد ما تستطيع فعله داخل المختبر.',
    enrich: 'تحدٍّ: في هذا التطبيق، ما الذي يستطيع المعلم فعله ولا يستطيعه الطالب؟ هذا هو نطاق الصلاحيات.',
    check: [
      {
        id: 'c-identity-1',
        skill: 'identity',
        text: 'عندما تكتب كلمة المرور بعد اسم المستخدم، فأنت تقوم بـ:',
        options: ['تحديد الهوية', 'المصادقة على الهوية', 'نطاق الصلاحيات'],
        answer: 1,
        hint: 'كلمة المرور تؤكد شيئًا عنك.',
        explain: 'كلمة المرور تؤكد أنك صاحب الاسم، وهذه هي المصادقة على الهوية.',
      },
      {
        id: 'c-identity-2',
        skill: 'identity',
        text: 'في هذا التطبيق يرى الطالب رحلته فقط، ويرى المعلم نتائج الصف كله. هذا مثال على:',
        options: ['نطاق الصلاحيات', 'تحديد الهوية', 'المصادقة على الهوية'],
        answer: 0,
        hint: 'السؤال عن «ما يسمح به النظام» لكل شخص.',
        explain: 'النظام يحدد لكل مستخدم ما يستطيع فعله: هذا نطاق الصلاحيات.',
      },
    ],
  },
  {
    id: 'keys',
    n: 3,
    title: 'ثلاثة مفاتيح',
    skill: 'identity',
    page: 'ص38',
    goal: 'أصنّف طرق التحقق من الهوية.',
    learn: [
      'هناك وسائل كثيرة للتحقق من الهوية، وهي في تطور دائم. وأنواعها الرئيسية ثلاثة:',
      'شيء يعرفه المستخدم: مثل كلمة المرور والرقم السري.',
      'شيء يملكه المستخدم: مثل البطاقة.',
      'شيء يتصف به المستخدم (صفات حيوية): مثل بصمة الإصبع، وبصمة العين، وبصمة الصوت، والتعرف على الوجه.',
    ],
    support: 'تذكير: ما تحفظه في رأسك «تعرفه»، وما تحمله في جيبك «تملكه»، وما هو جزء من جسمك «فيك».',
    enrich: 'تحدٍّ: الصراف الآلي يطلب البطاقة والرقم السري معًا. من أي نوعين هما؟ ولماذا يكون ذلك أقوى؟',
    check: [
      {
        id: 'c-keys-1',
        skill: 'identity',
        text: 'فتح الجوال بالتعرف على الوجه هو تحقق من نوع:',
        options: ['شيء أعرفه', 'شيء أملكه', 'شيء يتصف به المستخدم'],
        answer: 2,
        hint: 'الوجه جزء منك.',
        explain: 'الوجه والبصمات صفات حيوية يتصف بها المستخدم.',
      },
      {
        id: 'c-keys-2',
        skill: 'identity',
        text: 'بطاقة الصراف الآلي مثال على:',
        options: ['شيء يملكه المستخدم', 'شيء يعرفه المستخدم', 'صفة حيوية'],
        answer: 0,
        hint: 'أين تكون البطاقة عادة؟ في رأسك أم في جيبك؟',
        explain: 'البطاقة شيء نحمله ونملكه.',
      },
    ],
  },
  {
    id: 'alibaba',
    n: 4,
    title: 'مغارة علي بابا',
    skill: 'passwords',
    page: 'ص39',
    goal: 'أحكم على قوة كلمة المرور.',
    learn: [
      'في قصة علي بابا والأربعين حرامي، كانت كلمة المرور «افتح يا سمسم». سمعها علي بابا من مكان خفي، فصار يفتح المغارة. كلمة السر التي يعرفها غيرك لم تعد سرًّا.',
      'اليوم نستخدم كلمات المرور لفتح البريد الإلكتروني والدخول إلى المواقع. إذا عرفها غيرك دخل إلى حسابك.',
      'في بحث للباحث مارك بورنت على أكثر من 6 ملايين مستخدم، كانت أكثر كلمات المرور شيوعًا: Password و123456 و12345678 و1234 وqwerty. هذه سهلة التخمين، فهي خطيرة.',
      'كلمة المرور القوية فيها أحرف كبيرة وصغيرة وأرقام ورموز، وكلما كانت أطول كانت أفضل.',
    ],
    support: 'مثال: «ahmad2012» ضعيفة لأنها اسم وسنة. «Gz#7lemon!Tree9» قوية لأنها طويلة ومخلوطة.',
    enrich: 'تحدٍّ: اصنع كلمة مرور من 12 حرفًا أو أكثر تحقق كل الشروط في المقياس.',
    check: [
      {
        id: 'c-alibaba-1',
        skill: 'passwords',
        text: 'أي كلمات المرور الآتية أقوى؟',
        options: ['123456', 'ahmad2012', 'Gz#7lemon!Tree9'],
        answer: 2,
        hint: 'ابحث عن الطول والخلط بين الأحرف والأرقام والرموز.',
        explain: 'Gz#7lemon!Tree9 طويلة وفيها أحرف كبيرة وصغيرة وأرقام ورموز.',
      },
      {
        id: 'c-alibaba-2',
        skill: 'passwords',
        text: 'لماذا كلمة المرور 123456 خطيرة؟',
        options: ['لأنها قصيرة وجميلة', 'لأنها سهلة التخمين وكثيرة الاستخدام', 'لأنها أرقام فقط وهذا ممنوع'],
        answer: 1,
        hint: 'تذكّر بحث مارك بورنت.',
        explain: 'كانت من أكثر كلمات المرور شيوعًا، فيخمّنها المتسللون أولًا.',
      },
    ],
  },
  {
    id: 'factory',
    n: 5,
    title: 'مصنع كلمات السر',
    skill: 'passwords',
    page: 'ص39–40',
    goal: 'أصنع كلمة مرور من جملة، وأطبّق النصائح الخمس.',
    learn: [
      'طريقة الكتاب: اختر جملة تتذكرها، وخذ الحرف الأول من كل كلمة، وأضف أرقامًا ورموزًا.',
      'مثال الكتاب: «My brother was born at Nablus Hospital at 6:30pm» تصبح Mbwb@NH@6:30pm.',
      'النصائح الخمس: (1) لا تختر ما يسهل تخمينه مثل رقم الجوال أو اسمك أو مدينتك. (2) كلمة مرور واحدة لموقع واحد. (3) لا تكشفها لأحد، وإن شاركتها فغيّرها بعد ذلك. (4) لا تكتبها على ورقة ظاهرة. (5) غيّرها بانتظام.',
    ],
    support: 'مثال آخر: «أحب مدرستي منذ سنة 2019»، بالإنجليزية I love my school since 2019، تصبح Ilmss2019، ثم نضيف رمزًا: Ilmss#2019.',
    enrich: 'تحدٍّ: لماذا تمنع القاعدة «كلمة مرور واحدة لموقع واحد» المتسلل من الدخول إلى حساباتك الأخرى؟',
    check: [
      {
        id: 'c-factory-1',
        skill: 'passwords',
        text: 'لماذا نستخدم كلمة مرور مختلفة لكل موقع؟',
        options: ['حتى لا يدخل المتسلل إلى كل حساباتي إذا عرف واحدة', 'لأن المواقع تمنع تكرارها', 'لأن ذلك أسهل في الحفظ'],
        answer: 0,
        hint: 'ماذا يحدث لو عرف أحدهم كلمة واحدة تستخدمها في كل مكان؟',
        explain: 'إذا سُرقت كلمة واحدة تبقى حساباتك الأخرى آمنة.',
      },
      {
        id: 'c-factory-2',
        skill: 'passwords',
        text: 'شاركت كلمة مرورك مع أخيك ليساعدك. ماذا تفعل بعد ذلك؟',
        options: ['أتركها كما هي', 'أغيّرها فور انتهاء المشاركة', 'أكتبها على ورقة حتى لا أنساها'],
        answer: 1,
        hint: 'النصيحة الثالثة في الكتاب.',
        explain: 'إذا شاركت كلمة المرور فغيّرها فور انتهاء المشاركة.',
      },
    ],
  },
  {
    id: 'pictures',
    n: 6,
    title: 'كلمة السر المصوّرة',
    skill: 'passwords',
    page: 'ص41',
    goal: 'أصمّم كلمة مرور من صور، سهلة عليّ وصعبة على غيري.',
    learn: [
      'يقترح الكتاب استعمال الصور لعمل كلمة مرور سهلة التذكر لك وصعبة التخمين لغيرك.',
      'اختر 3 صور بترتيب له قصة في ذهنك، مثل: شمس ثم شجرة ثم قطة = «الشمس فوق الشجرة والقطة تحتها».',
      'الترتيب مهم: من 12 صورة، عدد الترتيبات الممكنة لثلاث صور هو 12 × 11 × 10 = 1320.',
      'الصور التي تختارها هنا تصبح كلمة مرورك للدخول إلى التطبيق. غطِّ الشاشة بيدك وأنت تختار.',
    ],
    support: 'نصيحة: اختر صورًا تحكي قصة، فالقصة أسهل في التذكر من صور عشوائية.',
    enrich: 'تحدٍّ: لو كانت الصور 12 والمطلوب 4 صور، كم ترتيبًا ممكنًا؟ (12 × 11 × 10 × 9)',
    check: [
      {
        id: 'c-pictures-1',
        skill: 'passwords',
        text: 'لاحظت أن صديقك يقف خلفك وأنت تختار صورك. ماذا تفعل؟',
        options: ['لا شيء، فهو صديقي', 'أغيّر صوري بعد ذلك', 'أخبره بالقصة حتى يتذكرها معي'],
        answer: 1,
        hint: 'كلمة السر التي رآها غيرك لم تعد سرًّا.',
        explain: 'إذا رأى أحد كلمة سرك فغيّرها، مثلما تفعل مع كلمة المرور المكتوبة.',
      },
      {
        id: 'c-pictures-2',
        skill: 'passwords',
        text: 'لماذا يجعل ترتيبُ الصور كلمةَ السر أقوى؟',
        options: ['لأن الترتيب يزيد عدد الاحتمالات فيصعب تخمينها', 'لأن الصور ملوّنة', 'لأن الترتيب لا يهم'],
        answer: 0,
        hint: 'تذكّر الحساب 12 × 11 × 10.',
        explain: 'كل ترتيب مختلف هو كلمة سر مختلفة، فتزيد الاحتمالات إلى 1320.',
      },
    ],
  },
  {
    id: 'message',
    n: 7,
    title: 'رسالة غريبة',
    skill: 'safety',
    page: 'ص41',
    goal: 'أتصرف بأمان عند وصول رسالة مزعجة أو طلب غريب.',
    learn: [
      'ابتعد عن المواقع المشبوهة.',
      'لا تنشر ولا ترسل محتوى مسيئًا للآخرين، لا في الرسائل ولا في المواقع.',
      'إذا أرسل لك أحد رسالة مزعجة أو ذات مضمون سيئ فلا ترد عليه، ولا تجعل الأمر خاصًا بك، بل أخبر والديك حالًا.',
      'لا تنشر أي معلومات خاصة عنك أو عن أسرتك.',
      'استخدم الحاسوب بطريقة مفيدة، واستمتع، واجعل الآخرين يستمتعون معك.',
    ],
    support: 'قاعدة سهلة: لا أرد، لا أضغط، أخبر أهلي.',
    enrich: 'تحدٍّ: كيف تعرف أن الرابط مشبوه؟ اكتب علامتين لاحظتهما في الرسائل.',
    check: [
      {
        id: 'c-message-1',
        skill: 'safety',
        text: 'حين يقول لك شخص كلامًا غير لائق على الإنترنت، ماذا ينبغي أن تفعل؟',
        options: ['أبقي الأمر خاصًا بي', 'أرد عليه بقوة', 'أخبر والديّ بالأمر'],
        answer: 2,
        hint: 'من أسئلة الدرس في الكتاب.',
        explain: 'لا نرد على الرسائل المسيئة ونخبر الوالدين فورًا.',
      },
      {
        id: 'c-message-2',
        skill: 'safety',
        text: 'أي هذه سلوك آمن على الإنترنت؟',
        options: ['عدم الذهاب إلى المواقع المشبوهة', 'البوح بمعلوماتي الخاصة للغرباء', 'مهاجمة الآخرين في غرف الدردشة'],
        answer: 0,
        hint: 'من أسئلة الوحدة.',
        explain: 'الابتعاد عن المواقع المشبوهة من أهم نصائح الاستخدام الآمن.',
      },
    ],
  },
];

export const STATION_BY_ID = Object.fromEntries(STATIONS.map((s) => [s.id, s])) as Record<StationId, Station>;

/* ───────── activity data ───────── */

/** Station 1: share or keep. */
export const SECRET_CARDS: { text: string; keep: boolean; why: string }[] = [
  { text: 'رقم هاتف البيت', keep: true, why: 'يوصل الغرباء إلى أسرتك.' },
  { text: 'لوني المفضل', keep: false, why: 'لا يكشف مكانك ولا يضرّك.' },
  { text: 'عنوان البيت', keep: true, why: 'يكشف مكان سكنك.' },
  { text: 'رقم جواز السفر أو الهوية', keep: true, why: 'وثيقة رسمية تُستخدم لانتحال شخصيتك.' },
  { text: 'اسم كتاب أحبه', keep: false, why: 'معلومة عامة لا تضرّك.' },
  { text: 'كلمة المرور', keep: true, why: 'من يعرفها يدخل إلى حسابك.' },
  { text: 'أين نضع مفتاح البيت', keep: true, why: 'مثال الكتاب: لا نخبر الغرباء به.' },
  { text: 'رأيي في مباراة كرة قدم', keep: false, why: 'رأي عام لا يكشف شيئًا خاصًا.' },
];

/** Station 2: match each step to the three elements (book activity 1:3:2). */
export type Element = 'id' | 'auth' | 'perm';
export const ELEMENT_LABEL: Record<Element, string> = { id: 'تحديد الهوية', auth: 'المصادقة', perm: 'نطاق الصلاحيات' };
export const IDENTITY_SCENES: { title: string; steps: { text: string; el: Element }[] }[] = [
  {
    title: 'سحب النقود من الحساب البنكي',
    steps: [
      { text: 'أُدخل بطاقتي في الصراف الآلي', el: 'id' },
      { text: 'أكتب الرقم السري', el: 'auth' },
      { text: 'أسحب من حسابي أنا فقط، وضمن رصيدي', el: 'perm' },
    ],
  },
  {
    title: 'الشراء بواسطة بطاقة الائتمان',
    steps: [
      { text: 'يقرأ الجهاز رقم البطاقة واسمي', el: 'id' },
      { text: 'أكتب الرمز السري للبطاقة', el: 'auth' },
      { text: 'يسمح البنك بالشراء حتى حدّ معيّن', el: 'perm' },
    ],
  },
  {
    title: 'فتح البريد الإلكتروني',
    steps: [
      { text: 'أكتب عنوان بريدي (اسم المستخدم)', el: 'id' },
      { text: 'أكتب كلمة المرور', el: 'auth' },
      { text: 'أقرأ رسائلي أنا فقط، لا رسائل غيري', el: 'perm' },
    ],
  },
];

/** Station 3 and game 2: something you know / have / are. */
export type Factor = 'know' | 'have' | 'are';
export const FACTOR_LABEL: Record<Factor, string> = { know: 'شيء أعرفه', have: 'شيء أملكه', are: 'شيء فيّ' };
export const FACTOR_ITEMS: { text: string; f: Factor }[] = [
  { text: 'كلمة المرور', f: 'know' },
  { text: 'الرقم السري (PIN)', f: 'know' },
  { text: 'بطاقة الصراف الآلي', f: 'have' },
  { text: 'بطاقة الدخول إلى المكتبة', f: 'have' },
  { text: 'بصمة الإصبع', f: 'are' },
  { text: 'بصمة العين', f: 'are' },
  { text: 'بصمة الصوت', f: 'are' },
  { text: 'التعرف على الوجه', f: 'are' },
  { text: 'جملة السر التي أحفظها', f: 'know' },
];

/** Most common passwords in Mark Burnett's 2011 study (book p39) plus obvious variants. */
export const COMMON_PASSWORDS = ['password', '123456', '12345678', '1234', 'qwerty', '12345', '123456789', '111111', 'abc123', 'password1'];

/** Station 5: true or false on the five tips. */
export const TIP_STATEMENTS: { text: string; ok: boolean; why: string }[] = [
  { text: 'أستخدم كلمة المرور نفسها لكل المواقع.', ok: false, why: 'القاعدة: كلمة مرور واحدة لموقع واحد.' },
  { text: 'أغيّر كلمة المرور بانتظام.', ok: true, why: 'هكذا لا يبقى من عرف كلمة قديمة قادرًا على الدخول.' },
  { text: 'أكتب كلمة المرور على ورقة وألصقها بجانب الشاشة.', ok: false, why: 'أي شخص يمر يستطيع رؤيتها.' },
  { text: 'إذا شاركت كلمة المرور مع أحد أغيّرها بعد ذلك.', ok: true, why: 'هذه النصيحة الثالثة في الكتاب.' },
  { text: 'رقم جوالي كلمة مرور جيدة لأنني أحفظه.', ok: false, why: 'رقم الجوال سهل التخمين.' },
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
  { id: 'pre-1', skill: 'privacy', text: 'أي هذه المعلومات يجب أن تبقى خاصة ولا أنشرها على الإنترنت؟', options: ['لوني المفضل', 'رقم هاتف البيت', 'اسم لعبتي المفضلة'], answer: 1, hint: 'أيها يوصل الغرباء إلى أسرتك؟', explain: 'رقم هاتف البيت معلومة خاصة.' },
  { id: 'pre-2', skill: 'privacy', text: 'قبل أن تنشر شيئًا عن أسرتك على الإنترنت يجب أن:', options: ['تنشره فورًا', 'تستشير أهلك', 'ترسله لأصدقاء جدد'], answer: 1, hint: 'من يقرر ما يُنشر عن الأسرة؟', explain: 'نستشير أولياء الأمر قبل النشر.' },
  { id: 'pre-3', skill: 'identity', text: 'العناصر الثلاثة للدخول إلى أنظمة المعلومات هي:', options: ['تحديد الهوية، المصادقة، نطاق الصلاحيات', 'الإدخال، المعالجة، الإخراج', 'البت، البايت، الكيلوبايت'], answer: 0, hint: 'ماذا يحدث عندما تدخل إلى بريدك؟', explain: 'تحديد الهوية ثم المصادقة ثم نطاق الصلاحيات.' },
  { id: 'pre-4', skill: 'identity', text: 'بصمة الإصبع وسيلة تحقق من نوع:', options: ['شيء يعرفه المستخدم', 'شيء يملكه المستخدم', 'شيء يتصف به المستخدم'], answer: 2, hint: 'البصمة جزء منك.', explain: 'البصمات صفات حيوية يتصف بها المستخدم.' },
  { id: 'pre-5', skill: 'passwords', text: 'أي كلمات المرور الآتية أقوى؟', options: ['qwerty', 'Ns#2019@Gz!', '123456'], answer: 1, hint: 'ابحث عن الخلط بين الأحرف والأرقام والرموز.', explain: 'Ns#2019@Gz! مخلوطة وطويلة.' },
  { id: 'pre-6', skill: 'passwords', text: 'من نصائح إدارة كلمة المرور:', options: ['استخدام رقم الجوال لأنه سهل الحفظ', 'كتابتها على ورقة فوق المكتب', 'استخدام كلمة مرور مختلفة لكل موقع'], answer: 2, hint: 'ماذا لو سُرقت كلمة واحدة؟', explain: 'كلمة مرور واحدة لموقع واحد.' },
  { id: 'pre-7', skill: 'safety', text: 'وصلتك رسالة مزعجة أو ذات مضمون سيئ. ماذا تفعل؟', options: ['لا أرد، وأخبر والديّ', 'أرد بقوة', 'أحتفظ بالأمر لنفسي'], answer: 0, hint: 'من يستطيع مساعدتك؟', explain: 'لا نرد، ونخبر الوالدين.' },
  { id: 'pre-8', skill: 'safety', text: 'رابط يعدك بجائزة ويطلب كلمة مرورك. هذا الموقع:', options: ['آمن لأنه يعطي جوائز', 'مشبوه، فأبتعد عنه', 'أجرّبه مرة واحدة فقط'], answer: 1, hint: 'من يطلب كلمة المرور مقابل هدية؟', explain: 'المواقع التي تطلب كلمة المرور مقابل جائزة مواقع مشبوهة.' },
];

export const POST_TEST: Question[] = [
  { id: 'post-1', skill: 'privacy', text: 'شخص تعرّفت عليه على الإنترنت يقول إنه صديقك ويسأل أين تضعون مفتاح البيت. ماذا تفعل؟', options: ['أخبره لأنه لطيف', 'لا أخبره، فقد يكون مخادعًا', 'أخبره إذا أرسل لي صورته'], answer: 1, hint: 'تذكّر مثال المفتاح في الكتاب.', explain: 'قد يدّعي الشخص أنه صديق وهو مخادع، فلا نخبره بشيء خاص.' },
  { id: 'post-2', skill: 'privacy', text: 'أي هذه ينبغي أن يكون خاصًا؟', options: ['اسم كتاب أحبه', 'لون حقيبتي', 'رقم جواز السفر'], answer: 2, hint: 'من أسئلة الدرس.', explain: 'جواز السفر وثيقة خاصة.' },
  { id: 'post-3', skill: 'identity', text: 'كتابة اسم المستخدم عند الدخول تسمّى:', options: ['تحديد الهوية', 'المصادقة على الهوية', 'نطاق الصلاحيات'], answer: 0, hint: 'الاسم الفريد يميّزك.', explain: 'اسم المستخدم يحدد هويتك.' },
  { id: 'post-4', skill: 'identity', text: 'في مؤسسة، لا يفتح ملفات معينة إلا المسؤولون. هذا مثال على:', options: ['تحديد الهوية', 'المصادقة', 'نطاق الصلاحيات'], answer: 2, hint: 'من يُسمح له بماذا؟', explain: 'تحديد ما يستطيعه كل مستخدم هو نطاق الصلاحيات.' },
  { id: 'post-5', skill: 'identity', text: 'أي مما يلي من وسائل حماية البيانات؟', options: ['بصمة الإصبع', 'كلمة المرور', 'جميع ما ذكر'], answer: 2, hint: 'من أسئلة الوحدة.', explain: 'البصمة وكلمة المرور كلاهما من وسائل الحماية.' },
  { id: 'post-6', skill: 'passwords', text: 'كانت 123456 من أكثر كلمات المرور شيوعًا. هذا يعني أنها:', options: ['آمنة لأن الجميع يستخدمها', 'سهلة التخمين وخطيرة', 'قوية لأنها أرقام'], answer: 1, hint: 'ما الذي يجربه المتسلل أولًا؟', explain: 'الشائع سهل التخمين.' },
  { id: 'post-7', skill: 'passwords', text: 'طريقة صنع كلمة مرور من جملة تعتمد على:', options: ['كتابة الجملة كاملة', 'أخذ الحرف الأول من كل كلمة وإضافة أرقام ورموز', 'كتابة اسمي ورقم جوالي'], answer: 1, hint: 'نشاط 4:3:2.', explain: 'الحروف الأولى مع أرقام ورموز: سهلة لك وصعبة على غيرك.' },
  { id: 'post-8', skill: 'passwords', text: 'لماذا لا نكتب كلمة المرور على ورقة فوق المكتب؟', options: ['لأن أي شخص يستطيع رؤيتها', 'لأن الحبر يزول', 'لأنها تأخذ مكانًا'], answer: 0, hint: 'النصيحة الرابعة.', explain: 'الورقة الظاهرة تكشف كلمة المرور لكل من يمر.' },
  { id: 'post-9', skill: 'safety', text: 'كيف تكون بأمان على الإنترنت؟', options: ['استشارة الوالدين عند زيارة المواقع', 'مهاجمة الآخرين في غرف الدردشة', 'البوح بمعلوماتي للغرباء'], answer: 0, hint: 'من أسئلة الوحدة.', explain: 'استشارة الوالدين من السلوك الآمن.' },
  { id: 'post-10', skill: 'safety', text: 'أي سلوك صحيح على الإنترنت؟', options: ['أنشر أي شيء يضحكني', 'لا أنشر ولا أرسل محتوى مسيئًا للآخرين', 'أعيد إرسال الرسائل المزعجة لأصدقائي'], answer: 1, hint: 'نصائح استخدام الإنترنت.', explain: 'لا ننشر ولا نرسل محتوى مسيئًا.' },
];

export const MASTERY = 0.8;
export const POST_PASS = 8;

/** Score per skill (0–1) for a set of answers. */
export function skillScores(questions: Question[], answers: (number | null)[]): Record<Skill, { right: number; total: number }> {
  const out = Object.fromEntries(SKILLS.map((s) => [s.id, { right: 0, total: 0 }])) as Record<Skill, { right: number; total: number }>;
  questions.forEach((q, i) => {
    out[q.skill].total += 1;
    if (answers[i] === q.answer) out[q.skill].right += 1;
  });
  return out;
}

/** Path per skill from the pre-test: 2/2 enrich, 1/2 normal, 0/2 support. */
export type Path = 'support' | 'normal' | 'enrich';
export function pathFor(right: number, total: number): Path {
  if (!total) return 'normal';
  if (right === total) return 'enrich';
  if (right === 0) return 'support';
  return 'normal';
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
export const PICTURE_COUNT = 3;
