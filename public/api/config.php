<?php
/**
 * WeLearn Academy - Hostinger PHP API Configuration & Helpers
 *
 * IMPORTANT: Update DB_NAME, DB_USER, and DB_PASS with the exact values
 * from Hostinger hPanel -> Databases -> MySQL Databases.
 */

if (basename($_SERVER['SCRIPT_FILENAME'] ?? '') === 'config.php') {
    http_response_code(403);
    exit('Forbidden');
}

// Production error handling (keep errors out of JSON output)
error_reporting(E_ALL);
ini_set('display_errors', '0');

// -----------------------------------------------------------------------------
// Hostinger MySQL Database Credentials — UPDATE THESE BEFORE OR AFTER UPLOAD
// -----------------------------------------------------------------------------
define('DB_HOST', 'localhost');
define('DB_PORT', 3306);
define('DB_NAME', 'REPLACE_WITH_HOSTINGER_DB_NAME');
define('DB_USER', 'REPLACE_WITH_HOSTINGER_DB_USER');
define('DB_PASS', 'REPLACE_WITH_HOSTINGER_DB_PASS');

// -----------------------------------------------------------------------------
// Session & Headers
// -----------------------------------------------------------------------------
function init_api(): void {
    header('Content-Type: application/json; charset=UTF-8');
    header('X-Content-Type-Options: nosniff');
    // Never cache dynamic API responses (prevents stale data & cached errors)
    header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
    header('Pragma: no-cache');
    header('Expires: 0');

    // Allow OPTIONS preflight if needed
    if (($_SERVER['REQUEST_METHOD'] ?? '') === 'OPTIONS') {
        http_response_code(204);
        exit;
    }
}

function start_admin_session(): void {
    if (session_status() === PHP_SESSION_NONE) {
        $isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
            || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

        session_name('welearn_admin');
        session_set_cookie_params([
            'lifetime' => 86400,
            'path' => '/',
            'secure' => $isHttps,
            'httponly' => true,
            'samesite' => 'Lax',
        ]);
        session_start();
    }
}

function get_db(): PDO {
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    if (str_starts_with(DB_NAME, 'REPLACE_WITH_') || str_starts_with(DB_USER, 'REPLACE_WITH_')) {
        json_response([
            'success' => false,
            'error' => 'Database credentials not configured. Edit /api/config.php with your Hostinger MySQL details.',
        ], 500);
    }

    $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', DB_HOST, DB_PORT, DB_NAME);
    $options = [
        PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES => false,
        PDO::ATTR_TIMEOUT => 5,
    ];

    $transientCodes = [2002, 2006, 1040, 1203];
    $lastException = null;

    for ($attempt = 0; $attempt < 2; $attempt++) {
        try {
            $pdo = new PDO($dsn, DB_USER, DB_PASS, $options);
            return $pdo;
        } catch (PDOException $e) {
            $lastException = $e;
            $driverCode = (int)($e->errorInfo[1] ?? $e->getCode());
            if ($attempt === 0 && in_array($driverCode, $transientCodes, true)) {
                usleep(150000); // brief pause before 1 retry on transient connection error
                continue;
            }
            break;
        }
    }

    $driverCode = (int)($lastException?->errorInfo[1] ?? $lastException?->getCode() ?? 0);
    error_log('WeLearn DB connection error [' . $driverCode . ']: ' . ($lastException?->getMessage() ?? 'unknown'));
    json_response([
        'success' => false,
        'error' => 'Database connection failed (MySQL #' . $driverCode . '). Please verify credentials in /api/config.php.',
    ], 500);
}

function json_response(array $payload, int $status = 200): never {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function get_json_body(): array {
    $raw = file_get_contents('php://input');
    if ($raw === false || trim($raw) === '') {
        return [];
    }
    $decoded = json_decode($raw, true);
    if (!is_array($decoded)) {
        json_response(['success' => false, 'error' => 'Invalid JSON request body.'], 400);
    }
    return $decoded;
}

function get_authenticated_user(): ?array {
    start_admin_session();
    if (!empty($_SESSION['admin_user']) && is_array($_SESSION['admin_user'])) {
        return $_SESSION['admin_user'];
    }
    return null;
}

function require_auth(): array {
    $user = get_authenticated_user();
    if ($user === null) {
        json_response([
            'success' => false,
            'authenticated' => false,
            'error' => 'Authentication required.',
        ], 401);
    }
    return $user;
}

