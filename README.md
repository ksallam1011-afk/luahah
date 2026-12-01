# Luahah — لوحة

**[Live site](https://luahah.pages.dev)** · Astro 7 (SSR) · Cloudflare Workers · D1 · Tailwind CSS 4

An Arabic (RTL) marketplace for listing and selling art panels. Visitors submit their own panel from a public form; submitted contact details, documents and ownership proofs are visible **only to the admin after login** — not in the public page or the API response.

**Highlights**

- **Public write, private read** — anyone can add a listing, but phone numbers, ID documents and owner verification are gated behind admin sessions.
- **Full admin dashboard** — listings approve/reject, sections, site settings, media library, admins management and notifications, all server-rendered on the edge.
- **Server-side auth done properly** — PBKDF2 (100k iterations, per-user salt) password hashing, opaque session tokens in KV with 7-day expiry, HttpOnly cookies, constant-time hash comparison.
- **No object storage needed** — images and documents stored as BLOBs in D1, streamed through a media route with QR generation for sharing.
- **Edge deployment on the free tier** — Workers + D1 + KV, with a Pages proxy that serves the site on a clean `pages.dev` URL.

---


سوق عربي (RTL) لعرض وبيع اللوحات المميزة، بنفس روح المحاكي المرجعي مع أقسام وصلاحيات وحماية بيانات كاملة.

## 🎉 منشورة ومتاحة الآن

| | الرابط |
|---|---|
| **الموقع (اللينك النظيف)** | **https://luahah.pages.dev** |
| **لوحة المشرف** | https://luahah.pages.dev/admin/login |
| اللينك البديل | https://luahah.ksallam1011.workers.dev |
| الدخول | يُنشأ حساب المشرف الأول من `d1-seed.sql` — **بدّل كلمة المرور فوراً** من صفحة «المشرفون» |

⚠️ **لا تنشر بيانات الدخول:** الـ seed بيحتوي على حساب مشرف افتراضي. قبل أي إطلاق حقيقي بدّل كلمة المرور (أو احذف السطر من `d1-seed.sql` واعمل مشرفك بنفسك).

**الاستضافة:** Cloudflare Workers (الباقة المجانية) + D1 لقاعدة البيانات + KV للجلسات. الصور والمستندات تُخزَّن كـ BLOB داخل D1 — لا تحتاج R2 ولا أي دفع.

> **ليه لينك pages.dev؟** الـ Worker بيعطي `<المشروع>.<الحساب>.workers.dev`، فبيظهر اسم الحساب. عملنا مشروع **Pages** اسمه `luahah` فيه دالة بروكسي (`pages-proxy/functions/`) بتحوّل كل الطلبات للـ Worker وتعيد توجيه الـ redirects للينك النظيف. كده بناخد `luahah.pages.dev` من غير ما نشتري دومين. لو اشتريت دومين بعدين، اربطه بالـ Worker مباشرة واستخدمه بدل اللينك ده.

---

## 1) التشغيل المحلي

```powershell
cd "C:\Users\Ksall\OneDrive\Documents\Default Project\sites\luahah"
npm.cmd install
npm.cmd run dev
```

> `npm.cmd run dev` يفتح نسخة محلية بـ **قاعدة بيانات محلية**. لاختبار البيانات الحقيقية (Remote D1) استخدم:
> `npx.cmd wrangler dev --remote` — ثم افتح الرابط الذي يظهر في الطرفية (عادة 8787).

### الأوامر

| الأمر | الوظيفة |
|---|---|
| `npm.cmd run dev` | سيرفر تطوير محلي |
| `npx.cmd wrangler dev --remote` | تطوير باستخدام قاعدة البيانات الحقيقية |
| `npm.cmd run check` | فحص TypeScript/Astro |
| `npm.cmd run build` | بناء الإنتاج |
| `npm.cmd run deploy` | بناء + نشر على Cloudflare |
| `node scripts/seed-demo.mjs` | إعادة توليد 8 لوحات تجريبية على D1 (يحذف اللوحات الحالية) |
| `node scripts/hash.mjs كلمة-المرور` | توليد hash لتحديث كلمة المشرف يدوياً في D1 |

---

## 2) البنية

```
sites/luahah/
├─ d1-schema.sql        ← مخطط قاعدة البيانات (تم تطبيقه على D1)
├─ d1-seed.sql          ← الإعدادات والأقسام والمشرف الافتراضي
├─ d1-demo.sql          ← اللوحات التجريبية (يولّدها seed-demo.mjs)
├─ wrangler.jsonc       ← إعداد Worker + D1 + KV
├─ pages-proxy/         ← مشروع Pages للينك النظيف luahah.pages.dev
│  └─ functions/        ← بروكسي يحوّل الطلبات للـ Worker
├─ src/
│  ├─ lib/
│  │  ├─ db.ts          ← كل استعلامات D1 (async)
│  │  ├─ cfenv.ts       ← `import { env } from "cloudflare:workers"`
│  │  ├─ auth.ts        ← الجلسات (محفوظة في D1) + كuki المشرف
│  │  ├─ crypto.ts      ← PBKDF2 عبر Web Crypto
│  │  ├─ media.ts       ← رفع/حذف الملفات كـ BLOB في D1
│  │  └─ listings.ts    ← الإعلانات والفلاتر
│  ├─ components/       ← Header, PlateVisual, ListingCard, FilterBar, SocialWidgets, Icon
│  ├─ layouts/          ← Base (عام) + AdminBase (لوحة المشرف)
│  ├─ pages/
│  │  ├─ index.astro            الرئيسية
│  │  ├─ listings/              كل اللوحات + التفاصيل
│  │  ├─ sections/[slug]        نقل / خصوصي + عريض / مربع
│  │  ├─ add.astro              إضافة إعلان (11 حقل)
│  │  ├─ manage/[token]         إدارة/حذف إعلان المستخدم
│  │  ├─ about, faq, commission, notifications, terms, privacy
│  │  ├─ media/[file].ts        صور عامة (معتمدة فقط)
│  │  ├─ media/qr/[file].ts     QR القروب
│  │  ├─ admin-media/[file].ts  مستندات خاصة (401 للزوار)
│  │  └─ admin/                 لوحة التحكم الكاملة
│  └─ styles/global.css         ← Tailwind 4 + ثيم ليلي/نهاري
└─ scripts/seed-demo.mjs
```

### الموارد على Cloudflare
| المورد | الاسم | المعرّف |
|---|---|---|
| Worker | `luahah` | — |
| Pages (لينك نظيف) | `luahah` | `luahah.pages.dev` |
| D1 | `luahah-db` | `c26cec6c-9b71-490d-91d7-255cd87776c8` |
| KV | `luahah-sessions` | `3784db470d314cf3993d39305565dd77` |

> كل البيانات والصور والمستندات داخل D1. لا توجد ملفات خاصة على القرص في الإنتاج.

---

## 3) اللي تم تنفيذه

**واجهة العرض:** بطاقات شبكية كثيرة، أشكال عريضة ومربعة، شارة VIP، رسم لوحة سعودي تلقائي عند عدم رفع صورة، صفحة تفاصيل، بحث وفلترة بالقسم/الشكل/المنطقة/السعر، تصميم متجاوب + قالب ليلي/نهاري.

**الأقسام:** النقل (فردي/ثنائي/ثلاثي/رباعي) والخصوصي (عريضة/مربعة)، لكل قسم صفحته، مع خانة السوشيال وخانة QR واتساب.

**الإضافة (`/add`):** كل الحقول الـ 11. الإعلان يُنشأ `pending` ولا يظهر أبداً قبل موافقة المشرف. رابط `/manage/<token>` خاص يسمح للمستخدم بحذف إعلانه ومستنداته.

**الخصوصية (مُختبَرة على الموقع الحي):**
- رقم الجوال لا يظهر في أي صفحة عامة — التواصل عبر واتساب المنصة.
- `/admin-media/` يرد `401` لغير المشرف، و`200` للمشرف فقط.
- صور اللوحات لا تُخدَم إلا بعد اعتماد الإعلان.
- زر حذف واحد يحذف الإعلان وصوره الثلاثة من D1.

**لوحة المشرف (`/admin`):** نظرة عامة، كل الإعلانات، مراجعة تعرض الخاص/العام جنباً إلى جنب، اعتماد/رفض/تغيير حالة/VIP/حذف، إدارة الأقسام، إعدادات الموقع، إدارة المشرفين.

---

## 4) النشر بعد أي تعديل

```powershell
npm.cmd run deploy
```

أو من لوحة Cloudflare: ربط المستودع بـ Workers Builds للنشر التلقائي.

### ربط دومين مخصص (مثل luahah.sa)
1. Cloudflare → Worker `luahah` → Settings → Domains & Routes → Add Custom Domain.
2. عيّن `SITE_URL` في متغيرات البناء إلى `https://الدومين` وأعد النشر (لـ canonical و sitemap).
3. حدّث `site` في `astro.config.mjs` إن أردت تثبيتاً يدوياً.

---

## 5) ملاحظات مهمة

- اللوحات التجريبية الثمانية **`demo`** — احذفها من لوحة المشرف قبل الإطلاق.
- رقم واتساب الافتراضي `966500000000` تجريبي — عدّله من إعدادات الموقع.
- رؤوس الأمان (HSTS / CSP / X-Frame-Options / X-Content-Type-Options / Referrer-Policy / Permissions-Policy وغيرها) تُضاف لكل استجابة من `src/middleware.ts` — لأن Workers لا يقرأ `_headers` الخاص بـ Pages.
- كلمات المرور مشفّرة بـ PBKDF2 (100 ألف دورة) والجلسات في D1 بصلاحية 7 أيام.
- `admin123` كلمة افتراضية — غيّرها فوراً من لوحة المشرف ← المشرفون.
- الباقة المجانية كافية: 100 ألف طلب/يوم، 5GB D1، و10GB KV.
