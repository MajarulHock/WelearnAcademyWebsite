<?php
require_once __DIR__ . '/../config.php';
init_api();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'POST') {
    json_response(['success' => false, 'error' => 'Method not allowed.'], 405);
}

$body = get_json_body();
$username = trim((string)($body['username'] ?? ''));
$password = (string)($body['password'] ?? '');

if ($username === '' || $password === '') {
    json_response(['success' => false, 'error' => 'Username and password are required.'], 400);
}

try {
    $db = get_db();
    $stmt = $db->prepare('SELECT * FROM admin_users WHERE username = ? OR email = ? LIMIT 1');
    $stmt->execute([$username, $username]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password'])) {
        json_response(['success' => false, 'error' => 'Invalid username or password.'], 401);
    }

    start_admin_session();
    session_regenerate_id(true);

    $safeUser = [
        'id' => (int)$user['id'],
        'username' => $user['username'],
        'email' => $user['email'],
        'name' => $user['name'],
        'role' => $user['role'],
    ];

    $_SESSION['admin_user'] = $safeUser;

    json_response([
        'success' => true,
        'message' => 'Login successful',
        'user' => $safeUser,
    ], 200);
} catch (PDOException $e) {
    error_log('auth/login.php error: ' . $e->getMessage());
    json_response(['success' => false, 'error' => 'Authentication error.'], 500);
}

