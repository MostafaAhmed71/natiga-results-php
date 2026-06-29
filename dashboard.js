// معالجة شاشة عرض البيانات

document.addEventListener('DOMContentLoaded', function() {
    const searchInput = document.getElementById('searchInput');
    const gradeFilter = document.getElementById('gradeFilter');
    const sortBy = document.getElementById('sortBy');
    const resultsTableBody = document.getElementById('resultsTableBody');
    const resultsCount = document.getElementById('resultsCount');
    const loadingIndicator = document.getElementById('loadingIndicator');
    const noResults = document.getElementById('noResults');
    const pagination = document.getElementById('pagination');
    const exportPdfBtn = document.getElementById('exportPdfBtn');
    const exportImagesBtn = document.getElementById('exportImagesBtn');
    const imageModal = document.getElementById('imageModal');
    const modalImage = document.getElementById('modalImage');
    const closeModal = document.querySelector('.close-modal');

    let allResults = [];
    let currentPage = 1;
    const itemsPerPage = 10;

    // تحميل البيانات عند تحميل الصفحة
    loadResults();

    // البحث
    searchInput.addEventListener('input', function() {
        currentPage = 1;
        filterAndDisplayResults();
    });

    // التصفية حسب الصف
    gradeFilter.addEventListener('change', function() {
        currentPage = 1;
        filterAndDisplayResults();
    });

    // الترتيب
    sortBy.addEventListener('change', function() {
        currentPage = 1;
        filterAndDisplayResults();
    });

    if (exportPdfBtn) {
        exportPdfBtn.addEventListener('click', exportResultsToPdf);
    }
    if (exportImagesBtn) {
        exportImagesBtn.addEventListener('click', exportImagesAsZip);
    }

    // إغلاق Modal
    closeModal.addEventListener('click', function() {
        imageModal.style.display = 'none';
    });

    window.addEventListener('click', function(e) {
        if (e.target === imageModal) {
            imageModal.style.display = 'none';
        }
    });

    // تحميل البيانات من Supabase
    async function loadResults() {
        loadingIndicator.style.display = 'block';
        noResults.style.display = 'none';

        try {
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
                .select('*')
                .order('created_at', { ascending: false });

            if (error) {
                throw error;
            }

            allResults = data || [];
            filterAndDisplayResults();
        } catch (error) {
            console.error('خطأ في تحميل البيانات:', error);
            alert('حدث خطأ أثناء تحميل البيانات. يرجى تحديث الصفحة.');
            noResults.style.display = 'block';
        } finally {
            loadingIndicator.style.display = 'none';
        }
    }

    // تصفية وعرض النتائج
    function filterAndDisplayResults() {
        let filteredResults = [...allResults];

        // البحث بالاسم
        const searchTerm = searchInput.value.trim().toLowerCase();
        if (searchTerm) {
            filteredResults = filteredResults.filter(result =>
                result.name.toLowerCase().includes(searchTerm)
            );
        }

        // التصفية حسب الصف
        const selectedGrade = gradeFilter.value;
        if (selectedGrade) {
            filteredResults = filteredResults.filter(result =>
                result.grade === selectedGrade
            );
        }

        // الترتيب
        const sortValue = sortBy.value;
        filteredResults.sort((a, b) => {
            switch (sortValue) {
                case 'score_desc':
                    return b.score - a.score;
                case 'score_asc':
                    return a.score - b.score;
                case 'created_desc':
                    return new Date(b.created_at) - new Date(a.created_at);
                case 'created_asc':
                    return new Date(a.created_at) - new Date(b.created_at);
                default:
                    return 0;
            }
        });

        // تحديث العداد
        resultsCount.textContent = filteredResults.length;

        // عرض النتائج مع Pagination
        displayResultsWithPagination(filteredResults);
    }

    // عرض النتائج مع Pagination
    function displayResultsWithPagination(results) {
        const totalPages = Math.ceil(results.length / itemsPerPage);
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const pageResults = results.slice(startIndex, endIndex);

        if (pageResults.length === 0) {
            resultsTableBody.innerHTML = '';
            noResults.style.display = 'block';
            pagination.innerHTML = '';
            return;
        }

        noResults.style.display = 'none';

        // عرض البيانات في الجدول
        resultsTableBody.innerHTML = pageResults.map(result => `
            <tr>
                <td>${escapeHtml(result.name)}</td>
                <td>${escapeHtml(result.grade)}</td>
                <td><strong>${result.score}</strong></td>
                <td>${formatDate(result.created_at)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="view-image-btn" onclick="showImage('${escapeHtml(result.image_url)}')">
                            عرض الصورة
                        </button>
                        <button class="delete-btn" onclick="deleteResult('${result.id}', '${escapeHtml(result.name)}')">
                            حذف
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');

        // عرض Pagination
        displayPagination(totalPages);
    }

    // عرض Pagination
    function displayPagination(totalPages) {
        if (totalPages <= 1) {
            pagination.innerHTML = '';
            return;
        }

        let paginationHTML = '';

        // زر السابق
        paginationHTML += `
            <button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>
                السابق
            </button>
        `;

        // أرقام الصفحات
        for (let i = 1; i <= totalPages; i++) {
            if (
                i === 1 ||
                i === totalPages ||
                (i >= currentPage - 2 && i <= currentPage + 2)
            ) {
                paginationHTML += `
                    <button 
                        onclick="changePage(${i})" 
                        class="${i === currentPage ? 'active' : ''}"
                    >
                        ${i}
                    </button>
                `;
            } else if (i === currentPage - 3 || i === currentPage + 3) {
                paginationHTML += `<span>...</span>`;
            }
        }

        // زر التالي
        paginationHTML += `
            <button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>
                التالي
            </button>
        `;

        pagination.innerHTML = paginationHTML;
    }

    // تغيير الصفحة
    window.changePage = function(page) {
        const totalPages = Math.ceil(
            getFilteredResults().length / itemsPerPage
        );
        if (page >= 1 && page <= totalPages) {
            currentPage = page;
            filterAndDisplayResults();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    // الحصول على النتائج المصفاة
    function getFilteredResults() {
        let filteredResults = [...allResults];

        const searchTerm = searchInput.value.trim().toLowerCase();
        if (searchTerm) {
            filteredResults = filteredResults.filter(result =>
                result.name.toLowerCase().includes(searchTerm)
            );
        }

        const selectedGrade = gradeFilter.value;
        if (selectedGrade) {
            filteredResults = filteredResults.filter(result =>
                result.grade === selectedGrade
            );
        }

        const sortValue = sortBy.value;
        filteredResults.sort((a, b) => {
            switch (sortValue) {
                case 'score_desc':
                    return b.score - a.score;
                case 'score_asc':
                    return a.score - b.score;
                case 'created_desc':
                    return new Date(b.created_at) - new Date(a.created_at);
                case 'created_asc':
                    return new Date(a.created_at) - new Date(b.created_at);
                default:
                    return 0;
            }
        });

        return filteredResults;
    }

    async function exportResultsToPdf() {
        const filteredResults = getFilteredResults();
        if (filteredResults.length === 0) {
            alert('لا توجد نتائج لتصديرها.');
            return;
        }

        if (typeof html2pdf === 'undefined') {
            alert('مكتبة تصدير PDF غير متاحة حالياً. يرجى المحاولة مرة أخرى.');
            return;
        }

        const originalButtonText = exportPdfBtn ? exportPdfBtn.textContent : '';
        if (exportPdfBtn) {
            exportPdfBtn.disabled = true;
            exportPdfBtn.textContent = 'جاري إنشاء PDF...';
        }

        try {
            const exportContainer = document.createElement('div');
            exportContainer.className = 'pdf-export-container';
            exportContainer.innerHTML = `
                <div class="pdf-header">
                    <h2>نتائج اختبار القدرات</h2>
                    <p>متوسطة وثانوية نخبة الشمال الأهلية</p>
                    <p>عدد النتائج: ${filteredResults.length}</p>
                </div>
                <table class="pdf-results-table">
                    <thead>
                        <tr>
                            <th>الاسم</th>
                            <th>الصف</th>
                            <th>الدرجة</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${filteredResults.map(result => `
                            <tr>
                                <td>${escapeHtml(result.name)}</td>
                                <td>${escapeHtml(result.grade)}</td>
                                <td>${result.score}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            `;

            document.body.appendChild(exportContainer);

            const fileDate = new Date().toISOString().slice(0, 10);
            const options = {
                margin: 10,
                filename: `results-${fileDate}.pdf`,
                image: { type: 'jpeg', quality: 0.98 },
                html2canvas: { scale: 2, useCORS: true },
                jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' },
                pagebreak: { mode: ['avoid-all', 'css', 'legacy'] }
            };

            await html2pdf().set(options).from(exportContainer).save();
            document.body.removeChild(exportContainer);
        } catch (error) {
            console.error('خطأ أثناء تصدير PDF:', error);
            alert('حدث خطأ أثناء تصدير PDF. يرجى المحاولة مرة أخرى.');
        } finally {
            const tempContainer = document.querySelector('.pdf-export-container');
            if (tempContainer && tempContainer.parentNode) {
                tempContainer.parentNode.removeChild(tempContainer);
            }

            if (exportPdfBtn) {
                exportPdfBtn.disabled = false;
                exportPdfBtn.textContent = originalButtonText;
            }
        }
    }

    async function exportImagesAsZip() {
        const filteredResults = getFilteredResults();
        if (filteredResults.length === 0) {
            alert('لا توجد نتائج لتصدير الصور.');
            return;
        }

        if (typeof JSZip === 'undefined') {
            alert('مكتبة ZIP غير متاحة حالياً. يرجى المحاولة مرة أخرى.');
            return;
        }

        const imageRows = filteredResults.filter(result => result.image_url);
        if (imageRows.length === 0) {
            alert('لا توجد صور مرتبطة بالنتائج الحالية.');
            return;
        }

        const originalButtonText = exportImagesBtn ? exportImagesBtn.textContent : '';
        if (exportImagesBtn) {
            exportImagesBtn.disabled = true;
            exportImagesBtn.textContent = 'جاري تجهيز الصور...';
        }

        try {
            const zip = new JSZip();
            let addedCount = 0;

            for (let i = 0; i < imageRows.length; i++) {
                const result = imageRows[i];
                const imageUrl = String(result.image_url).trim();
                if (!imageUrl) {
                    continue;
                }

                try {
                    if (exportImagesBtn) {
                        exportImagesBtn.textContent = `تحميل الصور... ${i + 1}/${imageRows.length}`;
                    }

                    const uploadUrl = window.UPLOAD_PHP_URL || 'https://northelite0.com/upload.php';
                    const proxyUrl = `${uploadUrl}?action=proxy-image&url=${encodeURIComponent(imageUrl)}`;
                    const response = await fetch(proxyUrl);
                    if (!response.ok) {
                        continue;
                    }

                    const imageBlob = await response.blob();
                    const extension = getImageExtension(imageUrl, response.headers.get('content-type'));
                    const safeName = sanitizeFileName(result.name || `student-${i + 1}`);
                    const fileName = `${String(i + 1).padStart(3, '0')}-${safeName}.${extension}`;
                    zip.file(fileName, imageBlob);
                    addedCount++;
                } catch (imageError) {
                    console.error('تعذر تحميل صورة:', imageUrl, imageError);
                }
            }

            if (addedCount === 0) {
                alert('تعذر تحميل أي صورة للتصدير.');
                return;
            }

            if (exportImagesBtn) {
                exportImagesBtn.textContent = 'جاري إنشاء ZIP...';
            }

            const zipBlob = await zip.generateAsync({ type: 'blob' });
            const fileDate = new Date().toISOString().slice(0, 10);
            downloadBlob(zipBlob, `images-${fileDate}.zip`);

            if (addedCount < imageRows.length) {
                alert(`تم تصدير ${addedCount} صورة من أصل ${imageRows.length}.`);
            }
        } catch (error) {
            console.error('خطأ أثناء تصدير الصور:', error);
            alert('حدث خطأ أثناء تصدير الصور. يرجى المحاولة مرة أخرى.');
        } finally {
            if (exportImagesBtn) {
                exportImagesBtn.disabled = false;
                exportImagesBtn.textContent = originalButtonText;
            }
        }
    }

    function getImageExtension(imageUrl, contentType) {
        const type = (contentType || '').toLowerCase();
        if (type.includes('png')) return 'png';
        if (type.includes('jpeg') || type.includes('jpg')) return 'jpg';
        if (type.includes('webp')) return 'webp';

        const cleanUrl = imageUrl.split('?')[0];
        const parts = cleanUrl.split('.');
        const urlExt = parts[parts.length - 1]?.toLowerCase();
        if (urlExt && /^[a-z0-9]{2,5}$/.test(urlExt)) {
            return urlExt;
        }
        return 'jpg';
    }

    function sanitizeFileName(value) {
        return String(value)
            .trim()
            .replace(/[\\/:*?"<>|]+/g, '-')
            .replace(/\s+/g, '-')
            .slice(0, 80) || 'student';
    }

    function downloadBlob(blob, fileName) {
        const blobUrl = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = blobUrl;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(blobUrl);
    }

    // عرض الصورة في Modal
    window.showImage = function(imageUrl) {
        modalImage.src = imageUrl;
        imageModal.style.display = 'block';
    };

    // تنسيق التاريخ
    function formatDate(dateString) {
        const date = new Date(dateString);
        const options = {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        return date.toLocaleDateString('ar-SA', options);
    }

    // حماية من XSS
    function escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // حذف نتيجة
    window.deleteResult = async function(resultId, studentName) {
        // تأكيد الحذف
        const confirmMessage = `هل أنت متأكد من حذف نتيجة الطالب "${studentName}"؟\n\nهذا الإجراء لا يمكن التراجع عنه.`;
        if (!confirm(confirmMessage)) {
            return;
        }

        try {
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

            // حذف السجل من قاعدة البيانات
            const { error } = await supabaseClient
                .from('results')
                .delete()
                .eq('id', resultId);

            if (error) {
                throw error;
            }

            // إزالة السجل من القائمة المحلية
            allResults = allResults.filter(result => result.id !== resultId);

            // إعادة عرض النتائج
            filterAndDisplayResults();

            // رسالة نجاح
            alert(`تم حذف نتيجة الطالب "${studentName}" بنجاح.`);

        } catch (error) {
            console.error('خطأ في حذف النتيجة:', error);
            alert('حدث خطأ أثناء حذف النتيجة. يرجى المحاولة مرة أخرى.\n' + error.message);
        }
    };
});
