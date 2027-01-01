import { useEffect, useState, type FormEvent } from "react";
import { ArrowRight, KeyRound, LockKeyhole, LogOut, ShieldCheck } from "lucide-react";
import { onAuthStateChanged, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { siteConfig } from "@shared/site-config";
import { AdminContent } from "@/components/AdminContent";
import { auth } from "@/lib/firebase";

type AdminUser = { email: string };

function getAuthErrorMessage(error: unknown): string {
  const code = (error as { code?: string })?.code;
  if (code === "auth/invalid-credential" || code === "auth/user-not-found" || code === "auth/wrong-password") {
    return "تعذر تسجيل الدخول. تحقق من البريد وكلمة المرور.";
  }
  if (code === "auth/too-many-requests") return "توقفت محاولات الدخول مؤقتًا لكثرتها. حاول لاحقًا.";
  return "تعذر تسجيل الدخول إلى Firebase. تحقق من إعدادات المصادقة وحاول مجددًا.";
}

export default function AdminPage() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState<string>(siteConfig.adminEmail);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    document.title = `لوحة الإدارة | ${siteConfig.brand.name}`;
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex,nofollow";
    document.head.appendChild(robots);

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (!currentUser) {
        setUser(null);
        setChecking(false);
        return;
      }

      const currentEmail = currentUser.email?.toLowerCase() ?? "";
      if (currentEmail !== siteConfig.adminEmail.toLowerCase()) {
        setUser(null);
        setError(`الدخول متاح فقط إلى ${siteConfig.adminEmail}.`);
        void signOut(auth);
      } else if (!currentUser.emailVerified) {
        setUser(null);
        setError("يجب توثيق بريد المدير في Firebase Console قبل استخدام لوحة الإدارة.");
        void signOut(auth);
      } else {
        setUser({ email: currentUser.email ?? siteConfig.adminEmail });
        setError("");
      }
      setChecking(false);
    });

    return () => {
      unsubscribe();
      robots.remove();
    };
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const normalizedEmail = email.trim().toLowerCase();
    if (normalizedEmail !== siteConfig.adminEmail.toLowerCase()) {
      setError(`الدخول متاح فقط إلى ${siteConfig.adminEmail}.`);
      return;
    }

    setBusy(true);
    try {
      const credential = await signInWithEmailAndPassword(auth, normalizedEmail, password);
      if (credential.user.email?.toLowerCase() !== siteConfig.adminEmail.toLowerCase()) {
        await signOut(auth);
        setError(`الدخول متاح فقط إلى ${siteConfig.adminEmail}.`);
      } else if (!credential.user.emailVerified) {
        await signOut(auth);
        setError("الحساب غير موثّق. وثّق بريد المدير في Firebase Console ثم حاول مجددًا.");
      } else {
        setUser({ email: credential.user.email ?? siteConfig.adminEmail });
      }
    } catch (authError) {
      setError(getAuthErrorMessage(authError));
    } finally {
      setPassword("");
      setBusy(false);
    }
  }

  async function signOutAdmin() {
    await signOut(auth);
    setUser(null);
  }

  return (
    <main className="admin-shell" dir="rtl">
      <header className="admin-header">
        <a href={`${import.meta.env.BASE_URL}`} className="admin-back"><ArrowRight size={18} /> العودة للموقع</a>
        <div className="admin-brand"><span>إعلانك</span><small>إدارة المحتوى</small></div>
      </header>
      {checking ? (
        <div className="admin-loading" aria-busy="true"><span className="loading-dot" /> جارٍ التحقق من الجلسة…</div>
      ) : !user ? (
        <section className="admin-login-card">
          <div className="admin-login-icon"><LockKeyhole size={24} /></div>
          <p className="section-kicker">مساحة المالك</p>
          <h1>تسجيل دخول الإدارة</h1>
          <p className="admin-login-description">تُفرض صلاحيات القراءة والكتابة من قواعد Firestore. لا توجد واجهة لإنشاء حساب؛ لا يُقبل إلا بريد المدير الموثّق.</p>
          <div className="admin-setup-alert"><KeyRound size={19} /><div><strong>حساب المدير</strong><p>أنشئ الحساب بنفسك في Firebase Authentication، وثّق البريد <code>{siteConfig.adminEmail}</code>، ثم أدخل كلمة المرور هنا. لا ترسلها إلى Manus.</p></div></div>
          <form className="admin-login-form" onSubmit={signIn}>
            <label>البريد الإلكتروني<input type="email" autoComplete="username" value={email} onChange={(event) => setEmail(event.target.value)} required /></label>
            <label>كلمة المرور<input type="password" autoComplete="current-password" value={password} onChange={(event) => setPassword(event.target.value)} required /></label>
            <button className="button button-orange" type="submit" disabled={busy}>{busy ? "جارٍ التحقق…" : "دخول آمن"}<ShieldCheck size={18} /></button>
          </form>
          {error && <p className="admin-error" role="alert">{error}</p>}
          <p className="admin-only-note">البريد المصرّح: <strong>{siteConfig.adminEmail}</strong></p>
        </section>
      ) : (
        <>
          <div className="admin-session-bar wrap"><span><ShieldCheck size={18} /> جلسة المدير <b>{user.email}</b></span><button className="admin-signout" type="button" onClick={() => void signOutAdmin()}><LogOut size={17} /> تسجيل الخروج</button></div>
          <AdminContent />
        </>
      )}
    </main>
  );
}
