// إعدادات Supabase
// ⚠️ تحذير: في الإنتاج، يجب استخدام متغيرات البيئة أو ملف منفصل محمي
// هذا الملف يجب أن يكون في .gitignore في الإنتاج

(function() {
    'use strict';
    
    // إعدادات Supabase
    const SUPABASE_URL = 'https://sbjutfbxdeynxqtimwma.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNianV0ZmJ4ZGV5bnhxdGltd21hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk0MjE4NTksImV4cCI6MjA4NDk5Nzg1OX0.gbLxP9ioRcw0KQQGPh5lyrRn-K24RD8UjxruM68AIaw';
    const UPLOAD_PHP_URL = 'https://northelite0.com/upload.php';

    // جعل المتغيرات متاحة عالمياً
    window.SUPABASE_URL = SUPABASE_URL;
    window.SUPABASE_ANON_KEY = SUPABASE_ANON_KEY;
    window.UPLOAD_PHP_URL = UPLOAD_PHP_URL;

    // تهيئة Supabase Client
    // المكتبة متاحة من CDN كـ window.supabase (الكائن الرئيسي)
    // نستخدم window.supabase.createClient لإنشاء العميل
    function initSupabase() {
        if (typeof window.supabase !== 'undefined' && window.supabase && typeof window.supabase.createClient === 'function') {
            window.supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
            return true;
        }
        return false;
    }

    // محاولة التهيئة فوراً
    if (!initSupabase()) {
        // إذا فشلت، انتظر تحميل المكتبة
        if (document.readyState === 'loading') {
            document.addEventListener('DOMContentLoaded', initSupabase);
        } else {
            // DOM محمل بالفعل، انتظر قليلاً
            setTimeout(function() {
                if (!initSupabase()) {
                    console.warn('Supabase library not loaded yet, retrying...');
                    setTimeout(initSupabase, 500);
                }
            }, 100);
        }
    }
})();
