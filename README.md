# إعلانك | I3LANAK Marketing

موقع وكالة إعلانك في موريتانيا، باللغة العربية وبتخطيط RTL متجاوب. يعتمد المشروع React وVite لبناء واجهة ثابتة، ويتصل بـ Supabase من المتصفح باستخدام anon/publishable key فقط. الخادم المضمن مخصص للمعاينة وتقديم الملفات الثابتة؛ لا يشغّل API القالب أو بياناته.

## التشغيل محليًا

```bash
pnpm install
pnpm dev:static
```

لربط Supabase انسخ Project URL وanon/publishable key إلى `.env.local` في جذر المشروع باسم `VITE_SUPABASE_URL` و`VITE_SUPABASE_ANON_KEY`. لا ترفع `.env.local` إلى GitHub. عند غياب القيم يعمل الموقع بوضع تجريبي، وتوضح لوحة الإدارة أن الربط مطلوب.

## Supabase

شغّل `supabase/schema.sql` من SQL Editor في لوحة Supabase، ثم اتبع [`SUPABASE_SETUP.md`](SUPABASE_SETUP.md). أوقف التسجيل العام وأنشئ حساب `ilanakmarketing@gmail.com` يدويًا داخل Supabase Dashboard. لا ترسل كلمة المرور إلى Manus.

- `shared/site-config.ts`: بيانات الوكالة وأسماء ومعرّفات قنوات التواصل؛ الروابط غير المؤكدة تبقى فارغة.
- `supabase/schema.sql`: جداول المنتجات والباقات والأعمال وسياسات RLS والتخزين.
- `client/src/pages/Home.tsx`: الواجهة والخدمات والباقات والأعمال ونموذج واتساب.
- `client/src/pages/admin/AdminPage.tsx` و`client/src/components/AdminContent.tsx`: لوحة الإدارة.

## GitHub Pages

البناء الثابت يخرج إلى `dist/public`. المستودع المقصود `i3lanak-website`. أضف إلى GitHub Actions secrets الاسمين `VITE_SUPABASE_URL` و`VITE_SUPABASE_ANON_KEY` (المفتاح العام فقط)، ثم اختر GitHub Actions من **Settings → Pages**. يجهّز `.github/workflows/pages.yml` البناء والنشر. الرابط يتبع الصيغة `https://<مالك-المستودع>.github.io/i3lanak-website/` بعد ربط المستودع وتفعيل Pages. لا تضع كلمة مرور المدير أو `service_role` في GitHub.

المفتاح العام يظهر في ملفات الواجهة المبنية عمدًا؛ الأمان يعتمد على سياسات RLS. لم يثبت رفض الكتابة/الحذف/الرفع على خدمة فعلية حتى يُنشأ مشروع Supabase وتُختبر السياسات عليه.
