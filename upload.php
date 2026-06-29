<?php
/**
 * ملف رفع الصور إلى Hostinger
 * يجب وضع هذا الملف في مجلد الرفع على Hostinger
 */

header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: POST, GET, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// إعدادات
$uploadDir = 'uploads/'; // مجلد الرفع (يجب إنشاؤه مسبقاً)
$allowedTypes = ['image/jpeg', 'image/jpg', 'image/png'];
$maxFileSize = 5 * 1024 * 1024; // 5MB

// Proxy آمن للصور لتجاوز قيود CORS عند التصدير ZIP
if (
    $_SERVER['REQUEST_METHOD'] === 'GET' &&
    isset($_GET['action']) &&
    $_GET['action'] === 'proxy-image' &&
    isset($_GET['url'])
) {
    $rawUrl = trim((string)$_GET['url']);
    $parsedUrl = parse_url($rawUrl);
    $path = isset($parsedUrl['path']) ? $parsedUrl['path'] : '';

    if ($path === '' || strpos($path, '/uploads/') !== 0) {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'رابط الصورة غير صالح'
        ]);
        exit;
    }

    $fileName = basename($path);
    if ($fileName === '' || $fileName === '.' || $fileName === '..') {
        http_response_code(400);
        echo json_encode([
            'success' => false,
            'message' => 'اسم الملف غير صالح'
        ]);
        exit;
    }

    $localFilePath = __DIR__ . DIRECTORY_SEPARATOR . $uploadDir . $fileName;
    if (!file_exists($localFilePath) || !is_readable($localFilePath)) {
        http_response_code(404);
        echo json_encode([
            'success' => false,
            'message' => 'الصورة غير موجودة'
        ]);
        exit;
    }

    $mimeType = mime_content_type($localFilePath);
    if (!in_array($mimeType, $allowedTypes)) {
        http_response_code(403);
        echo json_encode([
            'success' => false,
            'message' => 'نوع الملف غير مسموح'
        ]);
        exit;
    }

    header('Content-Type: ' . $mimeType);
    header('Content-Length: ' . filesize($localFilePath));
    header('Cache-Control: public, max-age=86400');
    readfile($localFilePath);
    exit;
}

// زيادة حدود PHP للملفات الكبيرة
ini_set('upload_max_filesize', '10M');
ini_set('post_max_size', '10M');
ini_set('max_execution_time', '300');
ini_set('memory_limit', '128M');

// التحقق من وجود مجلد الرفع
if (!file_exists($uploadDir)) {
    mkdir($uploadDir, 0755, true);
}

// إنشاء/تحديث ملف .htaccess لمنع تنفيذ الملفات وتفعيل CORS للصور
$htaccessPath = $uploadDir . '.htaccess';
$requiredHtaccessRules = [
    'Options -ExecCGI',
    'AddHandler cgi-script .php .pl .py .jsp .asp .sh .cgi',
    'RemoveHandler .php .pl .py .jsp .asp .sh .cgi',
    '<IfModule mod_headers.c>',
    'Header set Access-Control-Allow-Origin "*"',
    'Header set Access-Control-Allow-Methods "GET, OPTIONS"',
    'Header set Access-Control-Allow-Headers "Origin, Content-Type, Accept"',
    '</IfModule>'
];

$existingHtaccess = file_exists($htaccessPath) ? file_get_contents($htaccessPath) : '';
if ($existingHtaccess === false) {
    $existingHtaccess = '';
}

$missingRules = [];
foreach ($requiredHtaccessRules as $rule) {
    if (strpos($existingHtaccess, $rule) === false) {
        $missingRules[] = $rule;
    }
}

if (!empty($missingRules)) {
    $prefix = $existingHtaccess !== '' && substr($existingHtaccess, -1) !== "\n" ? "\n" : '';
    $newRules = $prefix . implode("\n", $missingRules) . "\n";
    file_put_contents($htaccessPath, $existingHtaccess . $newRules);
}

// التحقق من وجود الملف
if (!isset($_FILES['image'])) {
    // تسجيل للمساعدة في التشخيص
    error_log('Upload Error: $_FILES is empty. POST data: ' . print_r($_POST, true));
    error_log('Upload Error: Content-Type: ' . (isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : 'not set'));
    error_log('Upload Error: Content-Length: ' . (isset($_SERVER['CONTENT_LENGTH']) ? $_SERVER['CONTENT_LENGTH'] : 'not set'));
    
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'لم يتم إرسال أي ملف. تأكد من اختيار ملف صورة.',
        'debug' => [
            'files_set' => isset($_FILES),
            'files_count' => isset($_FILES) ? count($_FILES) : 0,
            'content_type' => isset($_SERVER['CONTENT_TYPE']) ? $_SERVER['CONTENT_TYPE'] : 'not set',
            'content_length' => isset($_SERVER['CONTENT_LENGTH']) ? $_SERVER['CONTENT_LENGTH'] : 'not set'
        ]
    ]);
    exit;
}

$file = $_FILES['image'];

// التحقق من وجود أخطاء في الرفع
if ($file['error'] !== UPLOAD_ERR_OK) {
    $errorMessages = [
        UPLOAD_ERR_INI_SIZE => 'حجم الملف أكبر من الحد المسموح في PHP',
        UPLOAD_ERR_FORM_SIZE => 'حجم الملف أكبر من الحد المسموح في النموذج',
        UPLOAD_ERR_PARTIAL => 'تم رفع الملف جزئياً فقط',
        UPLOAD_ERR_NO_FILE => 'لم يتم اختيار ملف',
        UPLOAD_ERR_NO_TMP_DIR => 'مجلد مؤقت مفقود',
        UPLOAD_ERR_CANT_WRITE => 'فشل كتابة الملف على القرص',
        UPLOAD_ERR_EXTENSION => 'تم إيقاف الرفع بواسطة إضافة PHP'
    ];
    
    $errorMessage = isset($errorMessages[$file['error']]) 
        ? $errorMessages[$file['error']] 
        : 'حدث خطأ أثناء رفع الملف (كود الخطأ: ' . $file['error'] . ')';
    
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => $errorMessage,
        'error_code' => $file['error']
    ]);
    exit;
}

// التحقق من نوع الملف
$fileType = mime_content_type($file['tmp_name']);
if (!in_array($fileType, $allowedTypes)) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'نوع الملف غير مسموح. يُسمح بملفات JPG و PNG فقط'
    ]);
    exit;
}

// التحقق من حجم الملف
if ($file['size'] > $maxFileSize) {
    http_response_code(400);
    echo json_encode([
        'success' => false,
        'message' => 'حجم الملف أكبر من 5MB'
    ]);
    exit;
}

// إنشاء اسم فريد للملف
$extension = pathinfo($file['name'], PATHINFO_EXTENSION);
$fileName = uniqid('img_', true) . '_' . time() . '.' . $extension;
$filePath = $uploadDir . $fileName;

// نقل الملف
if (!move_uploaded_file($file['tmp_name'], $filePath)) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'فشل حفظ الملف'
    ]);
    exit;
}

// الحصول على الرابط الكامل
// استخدام دومين ثابت بدلاً من $_SERVER['HTTP_HOST'] لتجنب مشاكل DNS
$baseUrl = 'https://northelite0.com';

// الحصول على المسار النسبي للملف
$scriptPath = dirname($_SERVER['SCRIPT_NAME']);
// إزالة الشرطة المائلة المزدوجة والشرطة المائلة في البداية
$scriptPath = trim($scriptPath, '/');
$filePath = trim($filePath, '/');

// بناء الرابط الكامل
if ($scriptPath && $scriptPath !== '.' && $scriptPath !== '') {
    // إذا كان الملف في مجلد فرعي (مثل /natiga/)
    $imageUrl = $baseUrl . '/' . $scriptPath . '/' . $filePath;
} else {
    // إذا كان الملف في الجذر
    $imageUrl = $baseUrl . '/' . $filePath;
}

// تنظيف الرابط من الشرطات المائلة المزدوجة
$imageUrl = preg_replace('#([^:])//+#', '$1/', $imageUrl);

// تسجيل للمساعدة في التشخيص (يمكن حذفه في الإنتاج)
error_log('Upload successful: ' . $fileName);
error_log('File path: ' . $filePath);
error_log('Image URL: ' . $imageUrl);

// إرجاع النجاح
echo json_encode([
    'success' => true,
    'imageUrl' => $imageUrl,
    'message' => 'تم رفع الصورة بنجاح',
    'debug' => [
        'fileName' => $fileName,
        'filePath' => $filePath,
        'scriptPath' => $scriptPath,
        'baseUrl' => $baseUrl
    ]
]);
?>
