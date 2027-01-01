import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, KeyRound, LockKeyhole, LogOut, ShieldCheck } from "lucide-react";
import { siteConfig } from "@shared/site-config";
import { AdminContent } from "@/components/AdminContent";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";

type AdminUser = { email: string };

export default function AdminPage() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState<string>(siteConfig.adminEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = `لوحة الإدارة | ${siteConfig.brand.name}`;
    let live = true;
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex,nofollow";
    document.head.appendChild(robots);
    if (!supabase) {
      setChecking(false);
      return () => robots.remove();
    }
    supabase.auth.getSession().then(async ({ data }) => {
      if (!live) return;
      const current = data.session?.user;
      if (current?.email?.toLowerCase() === siteConfig.adminEmail.toLowerCase()) {
        setUser({ email: current.email });
      } else if (current) {
        await supabase?.auth.signOut();
        setError("هذا البريد غير مخوّل للوصول إلى لوحة الإدارة.");
      }
      setChecking(false);
    });
    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const current = session?.user;
      if (current?.email?.toLowerCase() === siteConfig.adminEmail.toLowerCase()) {
        setUser({ email: current.email });
        setError("");
      } else if (!current) {
        setUser(null);
      }
    });
    return () => {
      live = false;
      listener.subscription.unsubscribe();
      robots.remove();
    };
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    if (email.trim().toLowerCase() !== siteConfig.adminEmail.toLowerCase()) {
      setError(`الدخول متاح فقط إلى ${siteConfig.adminEmail}.`);
      return;
    }
    if (!supabase) return;
    setBusy(true);
    const { data, error: authError } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setPassword("");
    if (authError || !data.user?.email || data.user.email.toLowerCase() !== siteConfig.adminEmail.toLowerCase()) {
      await supabase.auth.signOut();
      setError(authError?.message || "لا يملك هذا الحساب صلاحية إدارة الموقع.");
      setBusy(false);
      return;
    }
    setUser({ email: data.user.email });
    setBusy(false);
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setUser(null);
  }

  return (
    <main className="admin-shell" dir="rtl">
      <header className="admin-header"><a href={`${import.meta.env.BASE_URL}`} className="admin-back"><ArrowRight size={18} /> العودة للموقع</a><div className="admin-brand"><span>إعلانك</span><small>إدارة المحتوى</small></div></header>
      {checking ? <div className="admin-loading" aria-busy="true"><span className="loading-dot" /> جارٍ التحقق من الجلسة…</div> : !user ? (
        <section className="admin-login-card">
          <div className="admin-login-icon"><LockKeyhole size={24} /></div>
          <p className="section-kicker">مساحة المالك</p><h1>تسجيل دخول الإدارة</h1>
          <p className="admin-login-description">تُحمى عمليات القراءة الخاصة والكتابة بسياسات Supabase RLS. لا يتوفر إنشاء حساب من هذه الصفحة.</p>
          {!isSupabaseConfigured ? (
            <div className="admin-setup-alert"><KeyRound size={19} /><div><strong>يلزم إعداد اتصال Supabase</strong><p>أضف VITE_SUPABASE_URL وVITE_SUPABASE_ANON_KEY إلى إعدادات البناء بعد إنشاء مشروعك وتشغيل <code>supabase/schema.sql</code>.</p></div></div>
          ) : (
            <form className="admin-login-form" onSubmit={signIn}>
              <label>البريد الإلكتروني<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
              <label>كلمة المرور<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
              <button className="button button-orange" type="submit" disabled={busy}>{busy ? "جارٍ التحقق…" : "دخول آمن"}<ShieldCheck size={18} /></button>
            </form>
          )}
          {error && <p className="admin-error" role="alert">{error}</p>}
          <p className="admin-only-note">البريد المصرّح: <strong>{siteConfig.adminEmail}</strong></p>
        </section>
      ) : (
        <>
          <div className="admin-session-bar wrap"><span><ShieldCheck size={18} /> جلسة المدير <b>{user.email}</b></span><button className="admin-signout" type="button" onClick={signOut}><LogOut size={17} /> تسجيل الخروج</button></div>
          <AdminContent />
        </>
      )}
    </main>
  );
}
