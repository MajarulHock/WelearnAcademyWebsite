<?php
require_once __DIR__ . '/../config.php';
init_api();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    json_response(['success' => false, 'error' => 'Method not allowed.'], 405);
}

$user = get_authenticated_user();
if ($user === null) {
    json_response([
        'success' => false,
        'authenticated' => false,
        'error' => 'Not authenticated',
    ], 401);
}

json_response([
    'success' => true,
    'authenticated' => true,
    'user' => $user,
], 200);

