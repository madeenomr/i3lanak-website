# إعلانك | I3LANAK Marketing

موقع وكالة إعلانك في موريتانيا، باللغة العربية وبتخطيط RTL متجاوب. الواجهة مبنية بـReact وVite وتُنشَر كملفات ثابتة على GitHub Pages. يستخدم الموقع Firebase Authentication لتسجيل دخول المدير وCloud Firestore للكتالوج؛ لا يعتمد على Supabase ولا ينشئ خادم بيانات خاصًا.

## التشغيل المحلي

```bash
pnpm install
pnpm dev:static
```

لإنشاء نسخة الموقع الثابتة:

```bash
pnpm build:static
```

يخرج البناء إلى `dist/public`. ملف إعداد Firebase للمتصفح موجود في `client/src/lib/firebase.ts`؛ قيم إعداد التطبيق العامة جزء طبيعي من تطبيق الويب وليست بيانات اعتماد إدارية. لا تضف كلمات مرور أو مفاتيح خدمة إلى المصدر أو GitHub.

## Firebase والأمان

المشروع المرتبط هو `i3lanak-d7be1`، وقاعدة Firestore الافتراضية في `europe-west1`. قواعد `firestore.rules` تسمح للزوار بقراءة المحتوى المنشور فقط، وتقصر قراءة المسودات والكتابة على البريد `ilanakmarketing@gmail.com` بعد توثيقه. لا تعرض لوحة `/admin` نموذج إنشاء حساب.

اتبع [دليل إعداد Firebase وإنشاء حساب المدير](FIREBASE_SETUP.md) لإكمال إعداد تسجيل الدخول يدويًا. كلمة مرور المدير يكتبها صاحب الحساب بنفسه في Firebase Console؛ لا ترسلها إلى Manus ولا تحفظها في المستودع. قد تسمح واجهات Firebase بإنشاء حسابات من خارج الموقع، لكن قواعد Firestore لا تمنح الحسابات الأخرى صلاحية البيانات الخاصة أو الكتابة.

صور Firebase Storage مؤجلة: لم تُنشأ bucket ولم تُفعّل الفوترة. لا يوجد رفع صور من لوحة الإدارة؛ يمكن إدخال رابط صورة عام عند الحاجة. تبقى الباقات والأعمال التجريبية الحالية موسومة بوضوح، ولا تُعرض كعملاء أو نتائج حقيقية.

## فحوص المشروع

```bash
pnpm check
pnpm test
pnpm build:static
```

اختبارات `firestore.rules` تحتاج تشغيل Firestore Emulator على `127.0.0.1:8080` قبل تشغيل مجموعة الاختبارات.

## GitHub Pages

المستودع المقصود `madeenomr/i3lanak-website`. يضبط workflow قيمة `VITE_BASE_PATH` ويبني الموقع وينشره عند الدفع إلى `main` بعد تفعيل GitHub Actions في **Settings → Pages**. لا يحتاج البناء إلى أسرار Supabase أو مفاتيح سرية من Firebase؛ تأكد في Firebase Authentication من إضافة `madeenomr.github.io` إلى النطاقات المعتمدة.

## ملفات مهمة

- `client/src/lib/catalog.ts`: قراءة الباقات والأعمال والمنتجات المنشورة وبيانات العرض الافتراضية.
- `client/src/lib/firestore-data.ts`: وظائف Firestore.
- `client/src/lib/bootstrap-catalog.ts`: تهيئة بيانات الباقات والأعمال المعروفة عند أول دخول للمدير إذا كانت مجموعات المحتوى فارغة.
- `firestore.rules` و`firestore.indexes.json`: قواعد الوصول والفهارس.
- `client/src/pages/admin/AdminPage.tsx` و`client/src/components/AdminContent.tsx`: تسجيل الدخول ولوحة إدارة المحتوى.
