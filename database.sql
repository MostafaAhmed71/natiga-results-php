-- إنشاء جدول results في Supabase

CREATE TABLE IF NOT EXISTS results (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name TEXT NOT NULL,
  grade TEXT NOT NULL,
  score INTEGER NOT NULL CHECK (score >= 0 AND score <= 100),
  image_url TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- إنشاء فهرس للبحث السريع
CREATE INDEX IF NOT EXISTS idx_results_name ON results(name);
CREATE INDEX IF NOT EXISTS idx_results_grade ON results(grade);
CREATE INDEX IF NOT EXISTS idx_results_score ON results(score DESC);
CREATE INDEX IF NOT EXISTS idx_results_created_at ON results(created_at DESC);

-- تعليقات على الجدول
COMMENT ON TABLE results IS 'جدول نتائج اختبار القدرات للطلاب';
COMMENT ON COLUMN results.id IS 'المعرف الفريد للسجل';
COMMENT ON COLUMN results.name IS 'الاسم الكامل للطالب';
COMMENT ON COLUMN results.grade IS 'الصف الدراسي';
COMMENT ON COLUMN results.score IS 'الدرجة في اختبار القدرات (0-100)';
COMMENT ON COLUMN results.image_url IS 'رابط صورة النتيجة على Hostinger';
COMMENT ON COLUMN results.created_at IS 'تاريخ ووقت إدخال السجل';
