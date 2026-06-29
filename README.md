# natiga-results-php

نظام **إدخال وعرض نتائج اختبار القدرات** لمدارس نخبة الشمال الأهلية والعالمية — تطبيق ويب بسيط (HTML + JS + PHP) بيدخل فيه الطلاب درجاتهم، ولوحة تحكم تعرضها مع بحث وترتيب.

> الاسم المقترح: **`natiga-results-php`**
> المجلد الحالي: `E:\natiga`
> آخر تعديل: **2026-01-26**

---

## 🎯 الهدف من المشروع

نظام نتائج بسيط لاختبار القدرات:

### الصفحات
1. **`index.html`** — الصفحة الرئيسية الترحيبية (ترحيب + روابط للإدخال والعرض).
2. **`form.html`** — استمارة إدخال بيانات الطالب ودرجته + رفع صورة للنتيجة.
3. **`dashboard.html`** — لوحة عرض كل النتائج مع:
   - بحث وفلترة
   - ترتيب حسب الدرجة أو التاريخ
   - Pagination
   - شعار المدرسة وروابط للـ site الرئيسي (`northelite0.com`)

### المميزات
- ✅ إدخال بيانات الطالب ونتيجة الاختبار
- ✅ رفع صورة النتيجة (عبر PHP)
- ✅ عرض جميع النتائج مع البحث والتصفية
- ✅ ترتيب + Pagination
- ✅ واجهة متجاوبة
- ✅ دعم كامل للعربية (RTL)
- ✅ Bootstrap 5 RTL

---

## 🛠️ التقنيات المستخدمة

### Frontend
- **HTML5** (3 صفحات: index, form, dashboard)
- **CSS** (`styles.css` + **Bootstrap 5 RTL** من CDN)
- **Vanilla JavaScript** (`form-handler.js`, `dashboard.js`)
- **Supabase JS Client v2** (من CDN) — للاتصال بقاعدة البيانات

### Backend
- **PHP** (على Hostinger):
  - `upload.php` — رفع صور النتائج
  - `database.sql` — schema قاعدة البيانات

### Database
- **Supabase** (Postgres)

### Hosting
- **Hostinger** (shared PHP hosting)

---

## 📦 هيكل المشروع

```
natiga/
├── index.html              # الصفحة الرئيسية
├── form.html               # استمارة إدخال النتيجة
├── dashboard.html          # لوحة عرض النتائج
├── form-handler.js         # JS للإدخال (Supabase insert + upload)
├── dashboard.js            # JS للعرض (Supabase query + render)
├── styles.css
├── config.example.js       # مثال لإعدادات Supabase
├── config.js               # إعدادات فعلية (⚠️ قد يحتوي keys)
├── upload.php              # رفع الصور
├── database.sql            # schema
├── school_logo.jpeg
├── README.md               # توثيق سابق
├── ADMIN_ACCESS.md         # صلاحيات الأدمن
├── HOSTINGER_SETUP.md      # إعداد Hostinger
├── SETUP_INSTRUCTIONS.md   # تعليمات الإعداد
└── README.md               # الدليل الرئيسي
```

---

## 🚀 طريقة التشغيل

### 1) المتطلبات
- استضافة Hostinger (أو أي استضافة PHP).
- حساب Supabase.

### 2) إعداد Supabase
1. أنشئ مشروع على Supabase.
2. شغّل `database.sql` على SQL Editor لإنشاء الـ tables.

### 3) إعدادات الـ Frontend
1. انسخ `config.example.js` إلى `config.js`.
2. عدّل `config.js` بمعلومات Supabase:
   ```js
   const SUPABASE_URL = 'https://your-project.supabase.co';
   const SUPABASE_ANON_KEY = 'your-anon-key';
   ```

### 4) رفع على Hostinger
1. ارفع كل الملفات على `public_html/` (أو subdomain).
2. تأكد إن `upload.php` شغال (اختبار: افتحه في المتصفح).
3. الـ frontend هيقرأ من `config.js` مباشرة.

### 5) فتح الصفحات
- `https://yourdomain.com/` → الصفحة الرئيسية
- `https://yourdomain.com/form.html` → إدخال نتيجة
- `https://yourdomain.com/dashboard.html` → لوحة النتائج

---

## 📝 ملاحظات على الـ Configuration

- **`config.js` قد يحتوي على مفاتيح API** — تأكد من `.gitignore` قبل الـ commit.
- **`config.example.js`** هو القالب الآمن للمشاركة على Git.
- **Supabase anon key** آمن للاستخدام في frontend (محدود بـ RLS policies).

---

## 📅 آخر تعديل

**2026-01-26**

---

## ⚠️ ملاحظات مهمة

- **مفيش build process** — ده static HTML/JS + PHP. ارفعه مباشرة.
- **`ADMIN_ACCESS.md`** فيه معلومات عن صلاحيات الأدمن (اقراه قبل الـ deploy).
- **مفيش authentication في الـ frontend** — الأمان معتمد على RLS في Supabase.
- الـ dashboard يستخدم `<meta name="robots" content="noindex, nofollow">` — مش هيتفهرس في Google (مقصود).
- **shool logo**: `school_logo.jpeg` لازم يكون موجود أو الـ fallback `onerror` هيخفيه.
- مفيش package manager dependencies — مفيش `npm install`.
- **دعم PHP قد يكون محدود** على Hostinger — تأكد من `upload_max_filesize` للصور.