// معالجة نموذج الإدخال

document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('studentForm');
    const imageInput = document.getElementById('image');
    const imagePreview = document.getElementById('imagePreview');
    const submitBtn = document.getElementById('submitBtn');
    const submitText = document.getElementById('submitText');
    const submitLoader = document.getElementById('submitLoader');
    const successMessage = document.getElementById('successMessage');

    // معاينة الصورة
    imageInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file) {
            // التحقق من نوع الملف
            if (!file.type.match('image/(jpeg|jpg|png)')) {
                showError('imageError', 'يُسمح بملفات JPG و PNG فقط');
                imageInput.value = '';
                imagePreview.innerHTML = '';
                return;
            }

            // التحقق من حجم الملف (5MB)
            if (file.size > 5 * 1024 * 1024) {
                showError('imageError', 'حجم الصورة يجب أن يكون أقل من 5MB');
                imageInput.value = '';
                imagePreview.innerHTML = '';
                return;
            }

            clearError('imageError');

            // عرض معاينة الصورة
            const reader = new FileReader();
            reader.onload = function(e) {
                imagePreview.innerHTML = `<img src="${e.target.result}" alt="معاينة الصورة">`;
            };
            reader.readAsDataURL(file);
        }
    });

    // معالجة إرسال النموذج
    form.addEventListener('submit', async function(e) {
        e.preventDefault();

        // التحقق من وجود العناصر
        if (!form || !imageInput) {
            alert('خطأ في تحميل النموذج. يرجى تحديث الصفحة.');
            return;
        }

        // التحقق من صحة البيانات
        if (!validateForm()) {
            return;
        }
        
        // التحقق مرة أخرى من الملف قبل الإرسال
        if (!imageInput.files || imageInput.files.length === 0) {
            showError('imageError', 'يرجى اختيار صورة النتيجة');
            imageInput.focus();
            return;
        }

        // تعطيل الزر وإظهار المؤشر
        submitBtn.disabled = true;
        submitText.style.display = 'none';
        submitLoader.style.display = 'inline-block';

        try {
            // 1. رفع الصورة أولاً
            // التحقق من وجود input الملف
            if (!imageInput || !imageInput.files || imageInput.files.length === 0) {
                throw new Error('يرجى اختيار صورة النتيجة');
            }
            
            const imageFile = imageInput.files[0];
            if (!imageFile) {
                throw new Error('يرجى اختيار صورة النتيجة');
            }
            
            // التحقق من أن الملف صالح
            if (!(imageFile instanceof File)) {
                throw new Error('الملف المحدد غير صالح');
            }
            
            console.log('جاري رفع الملف:', imageFile.name, imageFile.size, 'bytes');
            const imageUrl = await uploadImage(imageFile);

            if (!imageUrl) {
                throw new Error('فشل رفع الصورة');
            }

            // 2. حفظ البيانات في Supabase
            const formData = {
                name: document.getElementById('name').value.trim(),
                grade: document.getElementById('grade').value,
                score: parseInt(document.getElementById('score').value),
                image_url: imageUrl
            };

            // الحصول على Supabase Client
            let supabaseClient = window.supabaseClient;
            if (!supabaseClient && window.supabase && typeof window.supabase.createClient === 'function') {
                supabaseClient = window.supabase.createClient(
                    window.SUPABASE_URL || 'https://sbjutfbxdeynxqtimwma.supabase.co',
                    window.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNianV0ZmJ4ZGV5bnhxdGltd21hIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Njk0MjE4NTksImV4cCI6MjA4NDk5Nzg1OX0.gbLxP9ioRcw0KQQGPh5lyrRn-K24RD8UjxruM68AIaw'
                );
            }
            
            if (!supabaseClient) {
                throw new Error('Supabase client not initialized. Please check your configuration.');
            }
            
            const { data, error } = await supabaseClient
                .from('results')
                .insert([formData])
                .select();

            if (error) {
                throw error;
            }

            // نجاح العملية
            form.style.display = 'none';
            successMessage.style.display = 'block';
            successMessage.scrollIntoView({ behavior: 'smooth' });

        } catch (error) {
            console.error('خطأ:', error);
            alert('حدث خطأ أثناء إدخال البيانات. يرجى المحاولة مرة أخرى.\n' + error.message);
        } finally {
            // إعادة تفعيل الزر
            submitBtn.disabled = false;
            submitText.style.display = 'inline';
            submitLoader.style.display = 'none';
        }
    });

    // رفع الصورة إلى Hostinger
    async function uploadImage(file) {
        // تحقق شامل من الملف
        if (!file) {
            throw new Error('لم يتم اختيار ملف');
        }
        
        if (!(file instanceof File) && !(file instanceof Blob)) {
            throw new Error('الملف المحدد غير صالح');
        }
        
        if (file.size === 0) {
            throw new Error('الملف فارغ');
        }

        console.log('رفع الملف:', file.name, 'حجم:', file.size, 'bytes', 'نوع:', file.type);
        
        const formData = new FormData();
        formData.append('image', file);

        try {
            const uploadUrl = window.UPLOAD_PHP_URL || 'https://northelite0.com/upload.php';
            console.log('جاري الإرسال إلى:', uploadUrl);
            console.log('حجم FormData:', formData.get('image')?.size || 'unknown');
            
            const response = await fetch(uploadUrl, {
                method: 'POST',
                body: formData
            });

            console.log('استجابة الخادم:', response.status, response.statusText);

            if (!response.ok) {
                const errorText = await response.text();
                console.error('نص الخطأ من الخادم:', errorText);
                let errorData;
                try {
                    errorData = JSON.parse(errorText);
                    console.error('بيانات الخطأ:', errorData);
                } catch (e) {
                    console.error('فشل تحليل JSON:', e);
                    throw new Error('فشل رفع الصورة: ' + response.statusText + ' - ' + errorText.substring(0, 100));
                }
                throw new Error(errorData.message || 'فشل رفع الصورة');
            }

            const result = await response.json();
            console.log('نتيجة الرفع:', result);

            if (!result.success) {
                console.error('فشل الرفع:', result);
                throw new Error(result.message || 'فشل رفع الصورة');
            }

            console.log('تم الرفع بنجاح! الرابط:', result.imageUrl);
            return result.imageUrl;
        } catch (error) {
            console.error('خطأ في رفع الصورة:', error);
            throw error;
        }
    }

    // التحقق من صحة النموذج
    function validateForm() {
        let isValid = true;

        // التحقق من الاسم
        const name = document.getElementById('name').value.trim();
        if (name.length < 2) {
            showError('nameError', 'الاسم يجب أن يكون على الأقل حرفين');
            isValid = false;
        } else {
            clearError('nameError');
        }

        // التحقق من الصف
        const grade = document.getElementById('grade').value;
        if (!grade) {
            showError('gradeError', 'يرجى اختيار الصف');
            isValid = false;
        } else {
            clearError('gradeError');
        }

        // التحقق من الدرجة
        const score = parseInt(document.getElementById('score').value);
        if (isNaN(score) || score < 0 || score > 100) {
            showError('scoreError', 'الدرجة يجب أن تكون بين 0 و 100');
            isValid = false;
        } else {
            clearError('scoreError');
        }

        // التحقق من الصورة
        if (!imageInput || !imageInput.files || imageInput.files.length === 0) {
            showError('imageError', 'يرجى اختيار صورة النتيجة');
            isValid = false;
        } else {
            const imageFile = imageInput.files[0];
            if (!imageFile) {
                showError('imageError', 'يرجى اختيار صورة النتيجة');
                isValid = false;
            } else {
                // التحقق من نوع الملف
                if (!imageFile.type || !imageFile.type.match('image/(jpeg|jpg|png)')) {
                    showError('imageError', 'يُسمح بملفات JPG و PNG فقط');
                    isValid = false;
                } else if (imageFile.size > 5 * 1024 * 1024) {
                    showError('imageError', 'حجم الصورة يجب أن يكون أقل من 5MB');
                    isValid = false;
                } else if (imageFile.size === 0) {
                    showError('imageError', 'الملف المحدد فارغ');
                    isValid = false;
                } else {
                    clearError('imageError');
                }
            }
        }

        return isValid;
    }

    // عرض رسالة خطأ
    function showError(elementId, message) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = message;
        }
    }

    // مسح رسالة الخطأ
    function clearError(elementId) {
        const errorElement = document.getElementById(elementId);
        if (errorElement) {
            errorElement.textContent = '';
        }
    }
});
