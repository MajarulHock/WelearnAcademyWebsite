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
            $stmt = $db->query('SELECT * FROM bootcamps ORDER BY id DESC');
            json_response(['success' => true, 'data' => $stmt->fetchAll()], 200);

        case 'POST':
            require_auth();
            $body = get_json_body();

            $title = trim((string)($body['title'] ?? ''));
            if ($title === '') {
                json_response(['success' => false, 'error' => 'Bootcamp title is required.'], 400);
            }

            $stmt = $db->prepare(
                'INSERT INTO bootcamps (title, duration, seats, price, description, status, image_url)
                 VALUES (?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $title,
                $body['duration'] ?? '12 Weeks',
                isset($body['seats']) && $body['seats'] !== '' ? (int)$body['seats'] : 25,
                isset($body['price']) && $body['price'] !== '' ? (float)$body['price'] : 0.0,
                $body['description'] ?? '',
                $body['status'] ?? 'Active',
                $body['image_url'] ?? '/uploads/banner_2_ecommerce_analytics.png',
            ]);

            json_response([
                'success' => true,
                'message' => 'Bootcamp created successfully',
                'insertedId' => (int)$db->lastInsertId(),
            ], 201);

        case 'PUT':
            require_auth();
            $body = get_json_body();

            $id = $body['id'] ?? null;
            if (!$id) {
                json_response(['success' => false, 'error' => 'Bootcamp ID is required for update.'], 400);
            }

            $stmt = $db->prepare(
                'UPDATE bootcamps
                 SET title = ?, duration = ?, seats = ?, price = ?, description = ?, status = ?, image_url = ?
                 WHERE id = ?'
            );
            $stmt->execute([
                $body['title'] ?? '',
                $body['duration'] ?? '',
                isset($body['seats']) && $body['seats'] !== '' ? (int)$body['seats'] : 25,
                isset($body['price']) && $body['price'] !== '' ? (float)$body['price'] : 0.0,
                $body['description'] ?? '',
                $body['status'] ?? 'Active',
                $body['image_url'] ?? '/uploads/banner_2_ecommerce_analytics.png',
                (int)$id,
            ]);

            json_response([
                'success' => true,
                'message' => 'Bootcamp updated successfully',
                'affectedRows' => $stmt->rowCount(),
            ], 200);

        case 'DELETE':
            require_auth();
            $id = $_GET['id'] ?? null;
            if (!$id) {
                json_response(['success' => false, 'error' => 'Bootcamp ID is required for deletion.'], 400);
            }

            $stmt = $db->prepare('DELETE FROM bootcamps WHERE id = ?');
            $stmt->execute([(int)$id]);

            json_response([
                'success' => true,
                'message' => 'Bootcamp deleted successfully',
                'affectedRows' => $stmt->rowCount(),
            ], 200);

        default:
            json_response(['success' => false, 'error' => 'Method not allowed.'], 405);
    }
} catch (PDOException $e) {
    error_log('bootcamps.php error: ' . $e->getMessage());
    json_response(['success' => false, 'error' => 'Database error occurred.'], 500);
}

