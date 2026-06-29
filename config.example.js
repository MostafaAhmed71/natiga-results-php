// مثال على ملف الإعدادات
// انسخ هذا الملف إلى config.js واملأ البيانات

// إعدادات Supabase
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// تهيئة Supabase Client
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// رابط PHP لرفع الصور (يجب تعديله حسب مسارك على Hostinger)
const UPLOAD_PHP_URL = 'upload.php';
