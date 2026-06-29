# حل مشكلة ERR_NAME_NOT_RESOLVED على Hostinger

## المشكلة:
عند محاولة الوصول إلى `kdratt.northelite0.com` يظهر الخطأ:
```
ERR_NAME_NOT_RESOLVED
تعذر العثور على عنوان IP لخادم kdratt.northelite0.com
```

## الحلول المتاحة:

### الحل 1: استخدام الدومين الرئيسي مع مجلد فرعي (موصى به)

1. **رفع الملفات إلى مجلد فرعي:**
   ```
   public_html/
   └── kdratt/          (أو أي اسم تريده)
       ├── index.html
       ├── dashboard.html
       ├── styles.css
       ├── config.js
       ├── form-handler.js
       ├── dashboard.js
       ├── upload.php
       ├── school_logo.jpeg
       └── uploads/
   ```

2. **تحديث `config.js`:**
   ```javascript
   const UPLOAD_PHP_URL = 'https://northelite0.com/kdratt/upload.php';
   ```

3. **الوصول إلى الموقع:**
   - صفحة الإدخال: `https://northelite0.com/kdratt/index.html`
   - صفحة النتائج: `https://northelite0.com/kdratt/dashboard.html`

---

### الحل 2: رفع الملفات في الجذر مباشرة

1. **رفع الملفات إلى:**
   ```
   public_html/
   ├── index.html
   ├── dashboard.html
   ├── styles.css
   ├── config.js
   ├── form-handler.js
   ├── dashboard.js
   ├── upload.php
   ├── school_logo.jpeg
   └── uploads/
   ```

2. **تحديث `config.js`:**
   ```javascript
   const UPLOAD_PHP_URL = 'https://northelite0.com/upload.php';
   ```

3. **الوصول إلى الموقع:**
   - صفحة الإدخال: `https://northelite0.com/index.html`
   - صفحة النتائج: `https://northelite0.com/dashboard.html`

---

### الحل 3: إنشاء دومين فرعي في Hostinger

إذا كنت تريد استخدام `kdratt.northelite0.com`:

1. **في لوحة تحكم Hostinger:**
   - اذهب إلى **Domains** > **Subdomains**
   - أنشئ دومين فرعي: `kdratt`
   - اربطه بمجلد: `public_html/kdratt`

2. **رفع الملفات إلى:**
   ```
   public_html/
   └── kdratt/
       ├── index.html
       ├── dashboard.html
       └── ... (باقي الملفات)
   ```

3. **انتظر 24-48 ساعة** حتى يتم تفعيل DNS

4. **الوصول إلى الموقع:**
   - صفحة الإدخال: `https://kdratt.northelite0.com/index.html`
   - صفحة النتائج: `https://kdratt.northelite0.com/dashboard.html`

---

## خطوات سريعة (الحل 1 - موصى به):

### 1. رفع الملفات:
- استخدم File Manager في Hostinger
- أنشئ مجلد جديد اسمه `kdratt` في `public_html`
- ارفع جميع الملفات داخل هذا المجلد

### 2. إنشاء مجلد uploads:
```bash
# في File Manager
- أنشئ مجلد جديد اسمه uploads داخل kdratt
- اضبط الصلاحيات على 755
```

### 3. تحديث config.js:
افتح `config.js` وعدّل السطر:
```javascript
const UPLOAD_PHP_URL = 'https://northelite0.com/kdratt/upload.php';
```

### 4. اختبار:
افتح في المتصفح:
```
https://northelite0.com/kdratt/index.html
```

---

## ملاحظات مهمة:

⚠️ **تأكد من:**
- جميع الملفات في نفس المجلد
- مجلد `uploads/` موجود وله صلاحيات الكتابة (755)
- `upload.php` في نفس مجلد `index.html`
- تم تحديث `UPLOAD_PHP_URL` في `config.js`

✅ **للتحقق:**
- افتح Console في المتصفح (F12)
- تحقق من أي أخطاء في Network tab
- تأكد من أن PHP يعمل (افتح `upload.php` مباشرة)

---

## إذا استمرت المشكلة:

1. **تحقق من صلاحيات الملفات:**
   - الملفات: 644
   - المجلدات: 755
   - uploads/: 755 أو 775

2. **تحقق من .htaccess:**
   - تأكد من عدم وجود `.htaccess` يمنع الوصول

3. **اتصل بدعم Hostinger:**
   - قد تكون هناك مشكلة في إعدادات الخادم
