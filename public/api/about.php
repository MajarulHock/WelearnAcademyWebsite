<?php
require_once __DIR__ . '/config.php';
init_api();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($method !== 'GET') {
        require_auth();
    }
    $db = get_db();

    switch ($method) {
        case 'GET':
            $stmt = $db->query("SELECT * FROM about_info WHERE section_key = 'main' LIMIT 1");
            $row = $stmt->fetch();
            json_response(['success' => true, 'data' => $row ?: null], 200);

        case 'PUT':
            require_auth();
            $body = get_json_body();

            $stmt = $db->prepare(
                "INSERT INTO about_info (section_key, title, subtitle, content, mission, vision, stats_json, banner_url)
                 VALUES ('main', ?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                   title = VALUES(title),
                   subtitle = VALUES(subtitle),
                   content = VALUES(content),
                   mission = VALUES(mission),
                   vision = VALUES(vision),
                   stats_json = VALUES(stats_json),
                   banner_url = VALUES(banner_url)"
            );
            $stmt->execute([
                $body['title'] ?? '',
                $body['subtitle'] ?? '',
                $body['content'] ?? '',
                $body['mission'] ?? '',
                $body['vision'] ?? '',
                $body['stats_json'] ?? '[]',
                $body['banner_url'] ?? '/uploads/award_hero.png',
            ]);

            json_response([
                'success' => true,
                'message' => 'About information updated successfully',
                'affectedRows' => $stmt->rowCount(),
            ], 200);

        default:
            json_response(['success' => false, 'error' => 'Method not allowed.'], 405);
    }
} catch (PDOException $e) {
    error_log('about.php error: ' . $e->getMessage());
    json_response(['success' => false, 'error' => 'Database error occurred.'], 500);
}

