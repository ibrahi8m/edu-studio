import { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import jsQR from 'jsqr';
import { Camera, CameraOff, Download, FileUp, Printer, RefreshCw, ScanLine, Trash2, Upload, UserPlus, Users } from 'lucide-react';
import * as local from '../auth/local';
import { useAuth } from '../auth/session';
import { useToast } from '../app/Toasts';
import { OBJECTIVES, POST_PASS, POST_TEST, PRE_TEST, SKILLS, STATIONS, PICTURE_LABEL, skillScores, type PictureId, type Skill } from './content';
import { deleteRecord, encodeRecord, importRecord, journeyPercent, stationsDone, totalStars, useClassRecords, type StudentRecord } from './progress';
import { AgentAvatar, Guard, PictureIcon } from './art';
import { Stars } from './ui';
import { STATION_COLOR, STATION_ICON, ThingIcon } from './icons';

/* ───────── data ───────── */

interface Row {
  key: string;
  name: string;
  account?: local.ClassStudent;
  rec?: StudentRecord;
}

function useClass(): { rows: Row[]; refresh: () => void } {
  const records = useClassRecords();
  const [tick, setTick] = useState(0);
  const students = useMemo(() => {
    try {
      return local.listClass();
    } catch {
      return [];
    }
  }, [tick]); // eslint-disable-line react-hooks/exhaustive-deps
  const rows = useMemo(() => {
    const out: Row[] = students.map((s) => ({ key: s.id, name: s.displayName, account: s, rec: records.find((r) => r.key === s.id) }));
    records.filter((r) => !students.some((s) => s.id === r.key)).forEach((r) => out.push({ key: r.key, name: r.name, rec: r }));
    return out.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
  }, [students, records]);
  return { rows, refresh: () => setTick((t) => t + 1) };
}

const pct = (x: { right: number; total: number }) => (x.total ? x.right / x.total : 0);
const starLevel = (v: number | null) => (v == null ? 'none' : v >= 3 ? 'high' : v === 2 ? 'mid' : 'low');
function skillPct(rec: StudentRecord | undefined, which: 'pre' | 'post'): Record<Skill, number | null> {
  const t = which === 'pre' ? rec?.pre : rec?.post;
  const qs = which === 'pre' ? PRE_TEST : POST_TEST;
  if (!t) return Object.fromEntries(SKILLS.map((s) => [s.id, null])) as Record<Skill, null>;
  const sc = skillScores(qs, t.answers);
  return Object.fromEntries(SKILLS.map((s) => [s.id, pct(sc[s.id])])) as Record<Skill, number>;
}

/* ───────── لوحة الصف: the heat map ───────── */

export function ClassDashboard() {
  const { rows } = useClass();
  const { user } = useAuth();
  const started = rows.filter((r) => r.rec?.pre).length;
  const finished = rows.filter((r) => r.rec?.post).length;
  const mastered = rows.filter((r) => (r.rec?.post?.score ?? 0) >= POST_PASS).length;
  const stationAvg = STATIONS.map((st) => {
    const vals = rows.map((r) => r.rec?.stations[st.id]).filter((x) => x?.done).map((x) => x!.stars);
    return { st, n: vals.length, avg: vals.length ? vals.reduce((x, y) => x + y, 0) / vals.length : null };
  });
  const weakest = stationAvg.filter((c) => c.avg != null).sort((x, y) => x.avg! - y.avg!)[0];
  return (
    <div className="page sm-teacher" data-testid="page-class-dashboard">
      <header className="page-header sm-t-head">
        <Guard size={72} mood="happy" />
        <div>
          <h1>لوحة الصف</h1>
          <p className="page-subtitle">
            أهلًا {user?.displayName}. هنا ترى نجوم كل طالب في كل محطة، ونتيجته قبل الرحلة وبعدها.
          </p>
        </div>
      </header>
      <div className="sm-stats">
        <Stat label="طلاب الصف" value={rows.length} testId="stat-students" />
        <Stat label="أنهوا التشخيص" value={started} testId="stat-pre" />
        <Stat label="أنهوا الاختبار البعدي" value={finished} testId="stat-post" />
        <Stat label={`أتقنوا (${POST_PASS}+ من ${POST_TEST.length})`} value={mastered} testId="stat-mastery" />
      </div>
      {weakest && weakest.avg! < 2.5 && (
        <p className="sm-box is-support" data-testid="class-weakest">
          المحطة التي يحتاج الصف مراجعتها: <b>{weakest.st.n}. {weakest.st.title}</b> (متوسط {weakest.avg!.toFixed(1)} من 3 نجوم). راجعها مع الصف ({weakest.st.page}).
        </p>
      )}
      {!rows.length ? (
        <section className="card sm-empty" data-testid="class-empty">
          <Users size={32} aria-hidden="true" />
          <p>لا يوجد طلاب بعد.</p>
          <Link to="/class" className="btn btn-primary">
            <UserPlus size={16} aria-hidden="true" /> أضف طلاب صفّك
          </Link>
        </section>
      ) : (
        <section className="card sm-heat-wrap">
          <h2 className="card-title">الخريطة الحرارية: الطلاب × المحطات</h2>
          <p className="muted sm-small">كل خلية: نجوم الطالب في المحطة. أخضر: 3 · أصفر: 2 · أحمر: 1 · رمادي: لم تُنجز. القبلي من {PRE_TEST.length} والبعدي من {POST_TEST.length}.</p>
          <div className="sm-heat-scroll">
            <table className="sm-heat" data-testid="heatmap">
              <thead>
                <tr>
                  <th scope="col">الطالب</th>
                  <th scope="col">القبلي</th>
                  {STATIONS.map((st) => (
                    <th key={st.id} scope="col" title={st.title}>
                      <ThingIcon id={STATION_ICON[st.id]} size={26} label={`${st.n}. ${st.title}`} />
                    </th>
                  ))}
                  <th scope="col">البعدي</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => {
                  const preScore = r.rec?.pre ? r.rec.pre.answers.filter((x, i) => x === PRE_TEST[i].answer).length : null;
                  return (
                    <tr key={r.key} data-testid="heat-row">
                      <th scope="row">
                        <Link to={`/class/${encodeURIComponent(r.key)}`}>{r.name}</Link>
                        {r.rec && r.rec.source !== 'device' && <span className="sm-src">{r.rec.source === 'qr' ? 'QR' : 'ملف'}</span>}
                      </th>
                      <td>{preScore == null ? '—' : `${preScore}/${PRE_TEST.length}`}</td>
                      {STATIONS.map((st) => {
                        const x = r.rec?.stations[st.id];
                        return (
                          <td key={st.id}>
                            <span className={`sm-cell is-${starLevel(x?.done ? x.stars : null)}`} title={x?.done ? `${x.stars} نجوم` : 'لم تُنجز'}>
                              {x?.done ? '★'.repeat(x.stars) : '—'}
                            </span>
                          </td>
                        );
                      })}
                      <td>
                        <span className={`sm-cell is-${r.rec?.post ? (r.rec.post.score >= POST_PASS ? 'high' : 'low') : 'none'}`}>{r.rec?.post ? `${r.rec.post.score}/${POST_TEST.length}` : '—'}</span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
      <div className="sm-t-actions">
        <Link to="/class" className="btn">
          <Users size={16} aria-hidden="true" /> طلاب صفّي
        </Link>
        <Link to="/receive" className="btn">
          <ScanLine size={16} aria-hidden="true" /> استلام النتائج
        </Link>
        <Link to="/learn" className="btn">
          معاينة رحلة الطالب
        </Link>
        <Link to="/guide" className="btn">
          دليل المعلم
        </Link>
      </div>
    </div>
  );
}

function Stat({ label, value, testId }: { label: string; value: number; testId: string }) {
  return (
    <div className="card sm-stat" data-testid={testId}>
      <b>{value}</b>
      <span>{label}</span>
    </div>
  );
}

/* ───────── طلاب صفّي: add students and print their picture cards ───────── */

function AgentsSection() {
  const [agents, setAgents] = useState(() => local.listAgents());
  const records = useClassRecords();
  if (!agents.length)
    return (
      <section className="card" data-testid="agents-empty">
        <h2 className="card-title">حرّاس هذا الجهاز</h2>
        <p className="muted">لم ينضم أحد بعد. من الغلاف: «ابدأ المهمة» ← اكتب اسمك ← اختر شخصيتك.</p>
      </section>
    );
  return (
    <section className="card" data-testid="agents">
      <h2 className="card-title">حرّاس هذا الجهاز ({agents.length})</h2>
      <ul className="sm-agents">
        {agents.map((a) => {
          const rec = records.find((r) => r.key === a.id);
          return (
            <li key={a.id} data-testid="agent-row">
              <AgentAvatar id={a.avatar} color={a.color} size={52} />
              <span className="t">
                <b>{a.displayName}</b>
                <small dir="ltr">#{String(a.no).padStart(4, '0')}</small>
              </span>
              <span className="s">
                ★ {totalStars(rec ?? null)} · {stationsDone(rec ?? null)}/{STATIONS.length}
              </span>
              <Link className="btn btn-ghost btn-sm" to={`/class/${encodeURIComponent(a.id)}`}>
                التفاصيل
              </Link>
              <button
                type="button"
                className="btn btn-danger-ghost btn-sm"
                onClick={() => {
                  local.removeAgent(a.id);
                  setAgents(local.listAgents());
                }}
              >
                حذف
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export function ClassListPage() {
  const toast = useToast();
  const { rows, refresh } = useClass();
  const [names, setNames] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const students = rows.filter((r) => r.account);
  const add = async () => {
    const list = names
      .split(/\n|،|,/)
      .map((n) => n.trim())
      .filter(Boolean);
    if (!list.length) return setError('اكتب اسمًا واحدًا على الأقل، أو الصق قائمة (كل اسم في سطر).');
    setError('');
    setBusy(true);
    let ok = 0;
    const fails: string[] = [];
    for (const n of list) {
      try {
        await local.addPictureStudent(n);
        ok++;
      } catch (e) {
        fails.push(`${n}: ${e instanceof Error ? e.message : 'تعذّرت الإضافة'}`);
      }
    }
    setBusy(false);
    setNames('');
    refresh();
    if (ok) toast({ message: `أُضيف ${ok} من الطلاب.`, tone: "success" });
    if (fails.length) setError(fails.join(' · '));
  };
  return (
    <div className="page sm-teacher" data-testid="page-class">
      <header className="page-header">
        <h1>طلاب صفّي</h1>
        <p className="page-subtitle">الطلاب ينضمّون بأنفسهم من الغلاف: يكتب الطالب اسمه ويختار شخصيته فتُطبع له بطاقة حارس. ويمكنك أيضًا إضافة طلاب بالصور.</p>
      </header>
      <AgentsSection />
      <section className="card sm-no-print">
        <label className="field">
          <span className="field-label">أسماء الطلاب (اسم في كل سطر):</span>
          <textarea className="input" rows={3} value={names} onChange={(e) => setNames(e.target.value)} placeholder={'سارة أحمد\nمحمد خالد'} data-testid="add-names" />
        </label>
        {error && (
          <p className="auth-error" role="alert" data-testid="add-error">
            {error}
          </p>
        )}
        <div className="sm-t-actions">
          <button type="button" className="btn btn-primary" onClick={() => void add()} disabled={busy} data-testid="add-students">
            <UserPlus size={16} aria-hidden="true" /> {busy ? 'جارٍ الإضافة…' : 'إضافة إلى الصف'}
          </button>
          {students.length > 0 && (
            <button type="button" className="btn" onClick={() => window.print()} data-testid="print-cards">
              <Printer size={16} aria-hidden="true" /> طباعة بطاقات الدخول
            </button>
          )}
        </div>
      </section>
      {students.length > 0 && (
        <div className="sm-login-cards" data-testid="class-cards">
          {students.map((r) => (
            <article key={r.key} className="card sm-login-cardlet" data-testid="class-student">
              <header>
                <b>{r.name}</b>
                <span className="muted sm-small">{r.account!.ownPics ? 'اختار صوره الخاصة' : 'صور البداية'}</span>
              </header>
              {r.account!.starterPics ? (
                <ol className="sm-card-pics" aria-label={`صور ${r.name}`}>
                  {r.account!.starterPics.map((p, i) => (
                    <li key={p}>
                      <span className="sm-pic-n">{i + 1}</span>
                      <PictureIcon id={p} size={44} label={PICTURE_LABEL[p as PictureId]} />
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="muted sm-small">لا يعرف صوره إلا هو. إن نسيها، اضغط «صور جديدة».</p>
              )}
              <footer className="sm-no-print">
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={async () => {
                    await local.resetStudentPictures(r.key);
                    refresh();
                  }}
                  data-testid="reset-pics"
                >
                  <RefreshCw size={14} aria-hidden="true" /> صور جديدة
                </button>
                <button
                  type="button"
                  className="btn btn-danger-ghost btn-sm"
                  onClick={() => {
                    if (!window.confirm(`حذف ${r.name} من الصف؟ تبقى نتائجه المحفوظة في لوحة الصف.`)) return;
                    local.removePictureStudent(r.key);
                    refresh();
                  }}
                  data-testid="remove-student"
                >
                  <Trash2 size={14} aria-hidden="true" /> حذف
                </button>
              </footer>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

/* ───────── تقرير الطالب ───────── */

export function StudentDetailPage() {
  const { key = '' } = useParams();
  const { rows } = useClass();
  const navigate = useNavigate();
  const row = rows.find((r) => r.key === decodeURIComponent(key));
  if (!row)
    return (
      <div className="page">
        <p>لم يُعثر على الطالب.</p>
        <Link to="/">لوحة الصف</Link>
      </div>
    );
  const rec = row.rec;
  const pre = skillPct(rec, 'pre');
  const post = skillPct(rec, 'post');
  const weak = SKILLS.filter((s) => (post[s.id] ?? pre[s.id] ?? 1) < 0.8);
  return (
    <div className="page sm-teacher" data-testid="page-student-detail">
      <header className="page-header">
        <h1>{row.name}</h1>
        <p className="page-subtitle">
          التقدّم: {journeyPercent(rec ?? null)}% · المحطات {stationsDone(rec ?? null)}/{STATIONS.length}
          {rec?.post && ` · البعدي ${rec.post.score}/${POST_TEST.length} (محاولات: ${rec.post.attempts})`}
        </p>
      </header>
      {!rec ? (
        <p className="card">لم يبدأ الرحلة بعد.</p>
      ) : (
        <>
          <section className="card">
            <h2 className="card-title">قبلي وبعدي لكل مهارة</h2>
            <ul className="sm-bars">
              {SKILLS.map((s) => (
                <li key={s.id}>
                  <span>{s.label}</span>
                  <span className="sm-bar-pair">
                    <span className="sm-bar is-pre" style={{ width: `${Math.round((pre[s.id] ?? 0) * 100)}%` }} />
                    <span className="sm-bar is-post" style={{ width: `${Math.round((post[s.id] ?? 0) * 100)}%` }} />
                  </span>
                  <span className="sm-small">
                    {pre[s.id] == null ? '—' : `${Math.round(pre[s.id]! * 100)}%`} ← {post[s.id] == null ? '—' : `${Math.round(post[s.id]! * 100)}%`}
                  </span>
                </li>
              ))}
            </ul>
            <p className="muted sm-small">الشريط الفاتح: القبلي · الغامق: البعدي.</p>
          </section>
          {weak.length > 0 && (
            <p className="sm-box is-support" data-testid="detail-recommend">
              التوصية: مراجعة {weak.map((w) => w.label).join('، ')} في المحطات {STATIONS.filter((s) => weak.some((w) => w.id === s.skill)).map((s) => s.n).join('، ')}.
            </p>
          )}
          <section className="card">
            <h2 className="card-title">المحطات</h2>
            <ol className="sm-detail-stations">
              {STATIONS.map((s) => (
                <li key={s.id}>
                  {s.n}. {s.title}: {rec.stations[s.id]?.done ? <Stars n={rec.stations[s.id]!.stars} /> : <span className="muted">لم تُنجز</span>}
                </li>
              ))}
            </ol>
            <p className="sm-small">
              الألعاب: كلمات السر {rec.games.weak ?? '—'} · وسائل التحقق {rec.games.factors ?? '—'}
            </p>
          </section>
          {rec.tips.length > 0 && (
            <section className="card">
              <h2 className="card-title">نصائح ركن المبدع</h2>
              <ul>
                {rec.tips.map((t) => (
                  <li key={t.at}>{t.text}</li>
                ))}
              </ul>
            </section>
          )}
          {!row.account && (
            <button
              type="button"
              className="btn btn-danger-ghost"
              onClick={() => {
                if (!window.confirm(`حذف نتائج ${row.name}؟`)) return;
                deleteRecord(row.key);
                navigate('/');
              }}
            >
              <Trash2 size={16} aria-hidden="true" /> حذف هذه النتائج
            </button>
          )}
        </>
      )}
    </div>
  );
}

/* ───────── استلام النتائج: QR camera, pasted code, or a file ───────── */

export function ReceivePage() {
  const { rows } = useClass();
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [text, setText] = useState('');
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const classNames = useMemo(() => {
    try {
      return local.listClass().map((c) => ({ id: c.id, displayName: c.displayName }));
    } catch {
      return [];
    }
  }, []);

  const take = (code: string, source: 'qr' | 'file') => {
    try {
      const r = importRecord(code, source, classNames);
      setMsg({ ok: true, text: r.created ? `استُلمت نتيجة ${r.name}.` : `حُدّثت نتيجة ${r.name}.` });
      return true;
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : 'تعذّر الاستلام.' });
      return false;
    }
  };

  const stop = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    streamRef.current = null;
    setScanning(false);
  };
  useEffect(() => stop, []);

  const start = async () => {
    setMsg(null);
    if (!navigator.mediaDevices?.getUserMedia) return setMsg({ ok: false, text: 'هذا الجهاز أو المتصفح لا يتيح الكاميرا. الصق الرمز كنص بدلًا من ذلك.' });
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      streamRef.current = stream;
      setScanning(true);
      const v = videoRef.current!;
      v.srcObject = stream;
      await v.play();
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
      const tick = () => {
        if (!streamRef.current) return;
        if (v.videoWidth) {
          canvas.width = v.videoWidth;
          canvas.height = v.videoHeight;
          ctx.drawImage(v, 0, 0);
          const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
          const found = jsQR(img.data, img.width, img.height);
          if (found?.data) {
            if (take(found.data, 'qr')) {
              stop();
              return;
            }
          }
        }
        requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    } catch {
      stop();
      setMsg({ ok: false, text: 'لم يُسمح باستخدام الكاميرا. اسمح بها من المتصفح، أو الصق الرمز كنص.' });
    }
  };

  const exportAll = () => {
    const recs = rows.filter((r) => r.rec).map((r) => encodeRecord(r.rec!));
    const blob = new Blob([recs.join('\n')], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `نتائج-الصف-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  };

  return (
    <div className="page sm-teacher" data-testid="page-receive">
      <header className="page-header">
        <h1>استلام النتائج</h1>
        <p className="page-subtitle">إذا حلّ الطلاب على أجهزة أخرى: كل طالب يفتح شهادته ويريك رمز QR، فتمسحه هنا دون إنترنت.</p>
      </header>
      {msg && (
        <p className={`sm-box ${msg.ok ? 'is-right' : 'is-wrong'}`} role="status" data-testid="receive-msg">
          {msg.text}
        </p>
      )}
      <section className="card">
        <h2 className="card-title">
          <Camera size={18} aria-hidden="true" /> مسح رمز QR بالكاميرا
        </h2>
        <video ref={videoRef} className={`sm-video ${scanning ? '' : 'is-hidden'}`} muted playsInline aria-label="الكاميرا" />
        {scanning ? (
          <button type="button" className="btn" onClick={stop}>
            <CameraOff size={16} aria-hidden="true" /> إيقاف الكاميرا
          </button>
        ) : (
          <button type="button" className="btn btn-primary" onClick={() => void start()} data-testid="start-scan">
            <ScanLine size={16} aria-hidden="true" /> ابدأ المسح
          </button>
        )}
      </section>
      <section className="card">
        <h2 className="card-title">لصق الرمز كنص</h2>
        <textarea className="input" dir="ltr" rows={3} value={text} onChange={(e) => setText(e.target.value)} placeholder="SECUREME1:…" data-testid="paste-code" />
        <button
          type="button"
          className="btn"
          onClick={() => {
            const lines = text.split(/\s+/).filter(Boolean);
            let n = 0;
            lines.forEach((l) => (take(l, 'qr') ? n++ : 0));
            if (lines.length > 1) setMsg({ ok: n > 0, text: `استُلمت ${n} من ${lines.length}.` });
            if (n) setText('');
          }}
          data-testid="paste-submit"
        >
          <Upload size={16} aria-hidden="true" /> استلام
        </button>
      </section>
      <section className="card">
        <h2 className="card-title">نسخة احتياطية لنتائج الصف</h2>
        <p className="muted sm-small">ملف نصي فيه رمز لكل طالب. يمكن استيراده على جهاز آخر من هنا.</p>
        <div className="sm-t-actions">
          <button type="button" className="btn" onClick={exportAll} disabled={!rows.some((r) => r.rec)} data-testid="export-results">
            <Download size={16} aria-hidden="true" /> تصدير النتائج
          </button>
          <label className="btn">
            <FileUp size={16} aria-hidden="true" /> استيراد ملف
            <input
              type="file"
              accept=".txt,text/plain"
              hidden
              data-testid="import-file"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                e.target.value = '';
                if (!f) return;
                const lines = (await f.text()).split(/\s+/).filter(Boolean);
                let n = 0;
                lines.forEach((l) => (take(l, 'file') ? n++ : 0));
                setMsg({ ok: n > 0, text: `استُورد ${n} من ${lines.length}.` });
              }}
            />
          </label>
        </div>
      </section>
    </div>
  );
}

/* ───────── دليل المعلم ───────── */

const PLAN: { phase: string; min: number; teacher: string; student: string; tool: string }[] = [
  { phase: 'التهيئة', min: 5, teacher: 'يعرض الغلاف على البروجكتر ويشغّل «هل يُكسر القفل؟» أمام الصف.', student: 'يتوقعون أي القفلين سيصمد ويبررون.', tool: 'الغلاف + التمهيد' },
  { phase: 'التقويم القبلي', min: 3, teacher: 'يوزّع بطاقات الصور، ويتابع «بوابة الحارس».', student: 'يدخل كل طالب بصورتين ويجيب عن سؤالين.', tool: 'بوابة الحارس' },
  { phase: 'العرض والاكتشاف', min: 17, teacher: 'يقسّم الصف مجموعات على المحطات 1–4، ويتابع الخريطة الحرارية.', student: 'يشاهدون المشهد، يلعبون، يجيبون سؤال التحدي.', tool: 'المحطات 1–4' },
  { phase: 'التطبيق', min: 8, teacher: 'يوجّه المحطتين 5 و6 (الجملة → كلمة سر، والصور).', student: 'يصنعون كلمة سر من جملة، ويختارون صورهم.', tool: 'المحطتان 5 و6' },
  { phase: 'الختام', min: 7, teacher: 'يدير «معركة الصف» على البروجكتر: فريقان وقلعتان.', student: 'يتنافسون بالدور ويناقشون التفسير.', tool: 'معركة الصف' },
];

export function TeacherGuidePage() {
  const keyRow = (q: (typeof PRE_TEST)[number], i: number) => (
    <li key={q.id}>
      {i + 1}. {q.text} <b>← {q.options[q.answer]}</b>
    </li>
  );
  return (
    <div className="page sm-teacher sm-guide" data-testid="page-guide">
      <header className="page-header">
        <div>
          <h1>دليل المعلم</h1>
          <p className="page-subtitle">التكنولوجيا للصف السادس · الوحدة الثانية · الدرس الثالث «أمن وحماية المعلومات» (ص36–43) · إعداد: إبراهيم سمير الخطيب · إشراف: أ.د. مجدي عقل</p>
        </div>
        <button type="button" className="btn btn-primary sm-no-print" onClick={() => window.print()}>
          <Printer size={16} aria-hidden="true" /> طباعة الدليل (PDF)
        </button>
      </header>

      <nav className="card sm-guide-toc sm-no-print" aria-label="محتويات الدليل">
        {['البطاقة الفنية', 'النتاجات', 'خطة الحصة', 'المحطات', 'معركة الصف', 'الجهاز المشترك', 'التقويم', 'مفتاح الإجابات'].map((t, i) => (
          <a key={t} href={`#g${i}`} onClick={(e) => { e.preventDefault(); document.getElementById(`g${i}`)?.scrollIntoView({ behavior: 'smooth' }); }}>
            {i + 1}. {t}
          </a>
        ))}
      </nav>

      <section className="card" id="g0">
        <h2 className="card-title">1. البطاقة الفنية</h2>
        <dl className="sm-guide-kv">
          <div><dt>المبحث</dt><dd>التكنولوجيا · الصف السادس الأساسي (المنهاج الفلسطيني)</dd></div>
          <div><dt>الدرس</dt><dd>أمن وحماية المعلومات · ص36–43</dd></div>
          <div><dt>الزمن</dt><dd>حصتان (40 دقيقة لكل حصة)</dd></div>
          <div><dt>النموذج</dt><dd>ADDIE · التعلم بالاكتشاف الموجّه والتلعيب</dd></div>
          <div><dt>البيئة</dt><dd>جهاز واحد للصف أو أكثر · يعمل دون إنترنت · بروجكتر لمعركة الصف</dd></div>
          <div><dt>الوسائط</dt><dd>رسوم، حركة، مؤثرات صوتية، قراءة صوتية، ألعاب، QR</dd></div>
        </dl>
      </section>

      <section className="card" id="g1">
        <h2 className="card-title">2. النتاجات</h2>
        <ol>
          {OBJECTIVES.map((o) => (
            <li key={o}>{o}</li>
          ))}
        </ol>
        <p className="muted sm-small">معيار الإتقان: {POST_PASS} من {POST_TEST.length} في التحدي النهائي (80%)، ومن لم يبلغه يعيد المحاولة.</p>
      </section>

      <section className="card" id="g2">
        <h2 className="card-title">3. خطة الحصة الأولى (40 دقيقة)</h2>
        <div className="sm-heat-scroll">
          <table className="sm-plan">
            <thead>
              <tr>
                <th>المرحلة</th>
                <th>الزمن</th>
                <th>دور المعلم</th>
                <th>دور الطالب</th>
                <th>في البرنامج</th>
              </tr>
            </thead>
            <tbody>
              {PLAN.map((p) => (
                <tr key={p.phase}>
                  <th scope="row">{p.phase}</th>
                  <td>{p.min} د</td>
                  <td>{p.teacher}</td>
                  <td>{p.student}</td>
                  <td>{p.tool}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="muted sm-small">الحصة الثانية: المحطة 7 «رسالة غريبة»، ولعبة «صائد الاحتيال»، وخريطة الدرس، والتحدي النهائي، والشهادة، وركن المبدع.</p>
      </section>

      <section className="card" id="g3">
        <h2 className="card-title">4. المحطات السبع</h2>
        <ol className="sm-guide-stations">
          {STATIONS.map((s) => (
            <li key={s.id}>
              <span className="ic" style={{ '--c': STATION_COLOR[s.id] } as React.CSSProperties}>
                <ThingIcon id={STATION_ICON[s.id]} size={30} />
              </span>
              <div>
                <b>
                  {s.n}. {s.title} <small>· {s.page} · وسام «{s.badge}»</small>
                </b>
                <p>{s.idea}</p>
                <p className="muted sm-small">سؤال التحدي: {s.check.text} ← {s.check.options[s.check.answer]}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="card" id="g4">
        <h2 className="card-title">5. معركة الصف (للبروجكتر)</h2>
        <ul>
          <li>من القائمة: «معركة الصف». اكتب اسمي الفريقين، واختر عدد الأسئلة والوقت.</li>
          <li>كل سؤال لفريق بالدور. الإجابة الصحيحة تبني طابقًا في قلعة الفريق، والقلعة الأعلى تفوز.</li>
          <li>للعرض: المفاتيح 1–4 للإجابة، والمسافة للسؤال التالي، و«ملء الشاشة» للبروجكتر.</li>
          <li>بعد كل سؤال اقرأ التفسير بصوت عالٍ واسأل: «لماذا؟».</li>
        </ul>
      </section>

      <section className="card" id="g5">
        <h2 className="card-title">6. الجهاز المشترك</h2>
        <ul>
          <li>كل طالب يدخل باسمه وصورتين، وتقدّمه منفصل عن زملائه.</li>
          <li>اطلب من كل طالب أن يضغط «خروج» قبل أن يعطي الجهاز لزميله.</li>
          <li>إن نسي طالب صوره: «طلاب صفّي» ← «صور جديدة» ← اطبع بطاقته من جديد.</li>
          <li>كل شيء يعمل دون إنترنت. من جهاز آخر: «استلام النتائج» بمسح رمز QR من شهادة الطالب.</li>
        </ul>
      </section>

      <section className="card" id="g6">
        <h2 className="card-title">7. التقويم</h2>
        <ul>
          <li><b>قبلي:</b> «بوابة الحارس» (سؤالان) لمعرفة ما يعرفه الطالب.</li>
          <li><b>تكويني:</b> سؤال تحدٍّ في كل محطة مع تلميح عند الخطأ، والنجوم (0–3) تظهر في الخريطة الحرارية.</li>
          <li><b>ختامي:</b> «التحدي النهائي» ({POST_TEST.length} أسئلة)، والإتقان {POST_PASS}+، مع إعادة المحاولة.</li>
          <li><b>أداء:</b> ركن المبدع: نصيحة أمان تتحول إلى ملصق توعوي.</li>
        </ul>
      </section>

      <section className="card" id="g7">
        <h2 className="card-title">8. مفتاح الإجابات</h2>
        <h3 className="sm-h3">بوابة الحارس (قبلي)</h3>
        <ol className="sm-keys">{PRE_TEST.map(keyRow)}</ol>
        <h3 className="sm-h3">التحدي النهائي (بعدي)</h3>
        <ol className="sm-keys">{POST_TEST.map(keyRow)}</ol>
        <h3 className="sm-h3">أسئلة المحطات</h3>
        <ol className="sm-keys">{STATIONS.map((s) => ({ ...s.check, text: `(${s.n}) ${s.check.text}` })).map(keyRow)}</ol>
      </section>
    </div>
  );
}
