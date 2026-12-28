<?php
require_once __DIR__ . '/config.php';
init_api();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(['success' => false, 'error' => 'Method not allowed.'], 405);
}

require_auth();

if (empty($_FILES['file']) || $_FILES['file']['error'] !== UPLOAD_ERR_OK) {
    json_response(['success' => false, 'error' => 'No valid file uploaded.'], 400);
}

$file = $_FILES['file'];
$maxSize = 5 * 1024 * 1024; // 5 MB
if ($file['size'] > $maxSize) {
    json_response(['success' => false, 'error' => 'File exceeds 5 MB limit.'], 400);
}

$allowedMime = [
    'image/jpeg' => 'jpg',
    'image/png' => 'png',
    'image/gif' => 'gif',
    'image/webp' => 'webp',
];

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime = $finfo->file($file['tmp_name']);
if (!isset($allowedMime[$mime])) {
    json_response(['success' => false, 'error' => 'Only JPG, PNG, GIF, and WEBP images are allowed.'], 400);
}

$uploadsDir = dirname(__DIR__) . '/uploads';
if (!is_dir($uploadsDir) && !mkdir($uploadsDir, 0755, true) && !is_dir($uploadsDir)) {
    json_response(['success' => false, 'error' => 'Upload directory is not writable.'], 500);
}

$safeName = 'img_' . time() . '_' . bin2hex(random_bytes(4)) . '.' . $allowedMime[$mime];
$destPath = $uploadsDir . '/' . $safeName;

if (!move_uploaded_file($file['tmp_name'], $destPath)) {
    json_response(['success' => false, 'error' => 'Failed to save uploaded file.'], 500);
}

json_response([
    'success' => true,
    'url' => '/uploads/' . $safeName,
    'filename' => $safeName,
], 201);

