# تعليمات الإعداد النهائية

## ✅ تم تحديث الإعدادات التالية:

### 1. Supabase Configuration
- **URL**: `https://sbjutfbxdeynxqtimwma.supabase.co`
- **Anon Key**: تم إضافتها في `config.js`
- ✅ تم التحديث في `config.js`

### 2. Hostinger Upload Configuration
- **Domain**: `https://northelite0.com/`
- **Upload URL**: `https://northelite0.com/upload.php`
- ✅ تم التحديث في `config.js` و `upload.php`

## خطوات الإعداد النهائية:

### 1. إنشاء جدول في Supabase

قم بتشغيل هذا السكريبت في Supabase SQL Editor:

```sql
CREATE TABLE IF NOT EXISTS results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  grade TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  image_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء فهارس للبحث السريع
CREATE INDEX IF NOT EXISTS idx_results_name ON results(name);
CREATE INDEX IF NOT EXISTS idx_results_grade ON results(grade);
CREATE INDEX IF NOT EXISTS idx_results_score ON results(score DESC);
CREATE INDEX IF NOT EXISTS idx_results_created_at ON results(created_at DESC);
```

### 2. إعداد الصلاحيات في Supabase

1. اذهب إلى **Authentication** > **Policies** في Supabase
2. أنشئ سياسات Row Level Security (RLS) أو عطّل RLS مؤقتاً للاختبار:
   - **INSERT**: مسموح للجميع (anon)
   - **SELECT**: مسموح للجميع (anon)
   - **UPDATE/DELETE**: مرفوض

أو يمكنك تعطيل RLS مؤقتاً للاختبار من **Table Editor** > **results** > **Settings** > **Disable RLS**

### 3. رفع الملفات إلى Hostinger

1. ارفع جميع الملفات إلى مجلد على `northelite0.com`
   - يمكنك إنشاء مجلد فرعي مثل `/natiga/` أو وضع الملفات في الجذر

2. إنشاء مجلد `uploads/`:
   ```bash
   # على الخادم
   mkdir uploads
   chmod 755 uploads
   ```

3. تأكد من أن `upload.php` في نفس المجلد الذي يحتوي على `index.html`

4. إذا وضعت الملفات في مجلد فرعي (مثل `/natiga/`)، قم بتحديث `UPLOAD_PHP_URL` في `config.js`:
   ```javascript
   const UPLOAD_PHP_URL = 'https://northelite0.com/natiga/upload.php';
   ```

### 4. هيكل الملفات الموصى به على Hostinger

```
public_html/
├── natiga/                    (أو أي اسم مجلد تريده)
│   ├── index.html
│   ├── dashboard.html
│   ├── styles.css
│   ├── config.js
│   ├── form-handler.js
│   ├── dashboard.js
│   ├── upload.php
│   ├── school_logo.jpeg
│   └── uploads/
│       └── .htaccess (سيتم إنشاؤه تلقائياً)
```

### 5. اختبار النظام

1. افتح `https://northelite0.com/natiga/index.html` (أو المسار الذي اخترته)
2. جرب إدخال بيانات تجريبية
3. تحقق من رفع الصورة في مجلد `uploads/`
4. تحقق من حفظ البيانات في Supabase من خلال Dashboard
5. افتح `dashboard.html` للتحقق من عرض البيانات

## ملاحظات مهمة:

⚠️ **الأمان**:
- ملف `config.js` يحتوي على مفاتيح حساسة
- تأكد من أن `.gitignore` يحتوي على `config.js` إذا كنت تستخدم Git
- في الإنتاج، يُنصح باستخدام متغيرات البيئة

✅ **التحقق من العمل**:
- تأكد من أن PHP يعمل على الخادم
- تأكد من صلاحيات الكتابة على مجلد `uploads/`
- تحقق من أن Supabase يعمل من خلال Network tab في المتصفح

## الدعم:

إذا واجهت أي مشاكل:
1. تحقق من Console في المتصفح (F12)
2. تحقق من Network tab لرؤية طلبات API
3. تحقق من سجلات الأخطاء في Supabase Dashboard
4. تحقق من سجلات PHP على Hostinger

---

**النظام جاهز للاستخدام! 🎉**
