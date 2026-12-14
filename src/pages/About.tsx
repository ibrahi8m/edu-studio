import { Link } from 'react-router-dom';
import { ArrowLeft, BookOpen, Compass, GraduationCap, Lock, Target, WifiOff } from 'lucide-react';
import { PROJECT_INFO } from '../app/project';
import { Portrait, Wordmark } from '../components/Brand';
import { Card } from '../components/ui';
import { OBJECTIVES } from '../secure/content';

/** Every ADDIE phase has something in the app to open and show during the discussion. */
const ADDIE: { phase: string; how: string; to: string; where: string }[] = [
  { phase: 'التحليل', how: 'طلاب الصف السادس في غزة، وأجهزة قليلة ومشتركة، واتصال متقطع. «بوابة الحارس» تقيس المهارات الأربع قبل الرحلة.', to: '/learn/pre', where: 'بوابة الحارس' },
  { phase: 'التصميم', how: 'ستة نتاجات من الدرس، وسبع محطات بترتيب الكتاب (ص36–43)، ومعيار إتقان 80%.', to: '/guide', where: 'دليل المعلم' },
  { phase: 'التطوير', how: 'محطات فيها «تعلّم ← جرّب ← تحقّق»، ورسوم خاصة بالمشروع، ولعبتان، ودخول الطالب بكلمة سر مصوّرة.', to: '/learn', where: 'رحلة الطالب' },
  { phase: 'التنفيذ', how: 'جهاز واحد لصف كامل: لكل طالب حسابه وتقدّمه، ويعمل كل شيء دون إنترنت.', to: '/class', where: 'طلاب صفّي' },
  { phase: 'التقويم', how: 'اختبار قبلي وبعدي لكل مهارة، وخريطة حرارية للصف، وتقرير لكل طالب، واستلام النتائج بـ QR.', to: '/', where: 'لوحة الصف' },
];

export function About() {
  return (
    <div className="page" data-testid="page-about">
      <section className="about-hero">
        <div className="about-portrait">
          <Portrait variant="hero" alt={`صورة ${PROJECT_INFO.owner}`} />
        </div>
        <div className="about-text">
          <span className="about-kicker">{PROJECT_INFO.ownerLabel}</span>
          <h1 className="about-name" data-testid="about-name">
            {PROJECT_INFO.owner}
          </h1>
          <p className="about-brand" aria-label={PROJECT_INFO.product}>
            <span dir="ltr" className="ltr-run">
              <Wordmark size="md" /> SECURE ME
            </span>
          </p>
          <p className="hero-slogan">رحلة تفاعلية في أمن وحماية المعلومات</p>
          <dl className="kv about-kv" data-testid="about-info">
            {PROJECT_INFO.rows.map(([k, v]) => (
              <div key={k} className="kv-row">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
            <div className="kv-row">
              <dt>المحتوى</dt>
              <dd>التكنولوجيا للصف السادس الأساسي، الوحدة الثانية، الدرس الثالث «أمن وحماية المعلومات»، ص36–43</dd>
            </div>
          </dl>
        </div>
      </section>

      <div className="about-grid">
        <Card title="المشكلة" icon={Compass}>
          <p>في مدارس الخيام ومراكز الإيواء الأجهزة قليلة ومشتركة، والإنترنت متقطع. أغلب التطبيقات التعليمية تفترض جهازًا لكل طالب واتصالًا دائمًا، وتبقى النتائج على جهاز الطالب فلا يراها المعلم.</p>
        </Card>
        <Card title="الفكرة" icon={Lock}>
          <p>الطالب يتعلم أمن المعلومات وهو يمارسه: يدخل بهويته وكلمة مرور مصوّرة يصممها بنفسه، ويرى في التطبيق نفسه تحديد الهوية والمصادقة ونطاق الصلاحيات. والمعلم يتابع مستوى كل طالب دون إنترنت.</p>
        </Card>
        <Card title="السياق الأكاديمي" icon={GraduationCap}>
          <p>
            مشروع مساق {PROJECT_INFO.rows[1][1]} ضمن برنامج {PROJECT_INFO.rows[0][1]}، {PROJECT_INFO.rows[2][1]}.
          </p>
        </Card>
        <Card title="يعمل دون إنترنت" icon={WifiOff}>
          <p>على المتصفح (جوال وحاسوب) وWindows وAndroid. البيانات على الجهاز، والنتائج تنتقل بين الأجهزة برمز QR.</p>
        </Card>
      </div>

      <Card title="النتاجات" icon={Target}>
        <ol>
          {OBJECTIVES.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ol>
      </Card>

      <Card title="التصميم وفق نموذج ADDIE" icon={BookOpen} testId="about-principles">
        <p className="muted">كل مرحلة يقابلها جزء يمكن فتحه وعرضه الآن.</p>
        <ul className="principles">
          {ADDIE.map((p) => (
            <li key={p.phase} className="principle">
              <strong>{p.phase}</strong>
              <span>{p.how}</span>
              <Link to={p.to} className="principle-link" data-testid="principle-link">
                {p.where} <ArrowLeft size={14} aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
        <p className="muted">فوائد التصميم يدعمها بناء المشروع، أما أثره الفعلي في التحصيل فيحتاج تجربة صفية وتوثيق نتائجها.</p>
      </Card>
    </div>
  );
}
