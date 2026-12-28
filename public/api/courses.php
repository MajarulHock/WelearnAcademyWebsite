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
            $search = trim((string)($_GET['search'] ?? ''));
            $category = trim((string)($_GET['category'] ?? ''));

            $sql = 'SELECT * FROM courses WHERE 1=1';
            $params = [];

            if ($search !== '') {
                $sql .= ' AND (title LIKE ? OR description LIKE ? OR topics LIKE ?)';
                $like = '%' . $search . '%';
                $params[] = $like;
                $params[] = $like;
                $params[] = $like;
            }

            if ($category !== '' && $category !== 'All') {
                $sql .= ' AND category = ?';
                $params[] = $category;
            }

            $sql .= ' ORDER BY id DESC';

            $stmt = $db->prepare($sql);
            $stmt->execute($params);
            $rows = $stmt->fetchAll();

            // Add frontend-friendly aliases alongside original MySQL columns
            foreach ($rows as &$row) {
                $row['image'] = $row['image_url'] ?? '/images/hero_banner2.png';
                $row['shortDesc'] = $row['description'] ?? '';
                $row['badgeColor'] = $row['badge_color'] ?? 'orange';
                $row['salaryRange'] = $row['salary_range'] ?? '';
                if (!empty($row['topics']) && is_string($row['topics'])) {
                    $row['tools'] = array_values(array_filter(array_map('trim', explode(',', $row['topics']))));
                } else {
                    $row['tools'] = [];
                }
            }
            unset($row);

            json_response(['success' => true, 'data' => $rows], 200);

        case 'POST':
            require_auth();
            $body = get_json_body();

            $title = trim((string)($body['title'] ?? ''));
            $category = trim((string)($body['category'] ?? ''));
            if ($title === '' || $category === '') {
                json_response(['success' => false, 'error' => 'Title and category are required fields.'], 400);
            }

            $stmt = $db->prepare(
                'INSERT INTO courses (title, category, duration, mode, price, badge, badge_color, salary_range, rating, enrolled_count, description, topics, status, image_url)
                 VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)'
            );
            $stmt->execute([
                $title,
                $category,
                $body['duration'] ?? '6 Weeks',
                $body['mode'] ?? 'Online Live',
                isset($body['price']) && $body['price'] !== '' ? (float)$body['price'] : 499.00,
                $body['badge'] ?? 'JOB READY',
                $body['badge_color'] ?? 'orange',
                $body['salary_range'] ?? '₹4 - 10 LPA',
                isset($body['rating']) && $body['rating'] !== '' ? (float)$body['rating'] : 4.5,
                isset($body['enrolled_count']) && $body['enrolled_count'] !== '' ? (int)$body['enrolled_count'] : 0,
                $body['description'] ?? '',
                $body['topics'] ?? '',
                $body['status'] ?? 'Published',
                $body['image_url'] ?? '/uploads/hero_banner2.png',
            ]);

            json_response([
                'success' => true,
                'message' => 'Course created successfully',
                'insertedId' => (int)$db->lastInsertId(),
            ], 201);

        case 'PUT':
            require_auth();
            $body = get_json_body();

            $id = $body['id'] ?? null;
            if (!$id) {
                json_response(['success' => false, 'error' => 'Course ID is required for update.'], 400);
            }

            $stmt = $db->prepare(
                'UPDATE courses
                 SET title = ?, category = ?, duration = ?, mode = ?, price = ?, badge = ?, badge_color = ?, salary_range = ?, rating = ?, enrolled_count = ?, description = ?, topics = ?, status = ?, image_url = ?
                 WHERE id = ?'
            );
            $stmt->execute([
                $body['title'] ?? '',
                $body['category'] ?? '',
                $body['duration'] ?? '',
                $body['mode'] ?? '',
                isset($body['price']) && $body['price'] !== '' ? (float)$body['price'] : 0.00,
                $body['badge'] ?? 'JOB READY',
                $body['badge_color'] ?? 'orange',
                $body['salary_range'] ?? '₹4 - 10 LPA',
                isset($body['rating']) && $body['rating'] !== '' ? (float)$body['rating'] : 4.5,
                isset($body['enrolled_count']) && $body['enrolled_count'] !== '' ? (int)$body['enrolled_count'] : 0,
                $body['description'] ?? '',
                $body['topics'] ?? '',
                $body['status'] ?? 'Published',
                $body['image_url'] ?? '/uploads/hero_banner2.png',
                (int)$id,
            ]);

            json_response([
                'success' => true,
                'message' => 'Course updated successfully',
                'affectedRows' => $stmt->rowCount(),
            ], 200);

        case 'DELETE':
            require_auth();
            $id = $_GET['id'] ?? null;
            if (!$id) {
                json_response(['success' => false, 'error' => 'Course ID is required for deletion.'], 400);
            }

            $stmt = $db->prepare('DELETE FROM courses WHERE id = ?');
            $stmt->execute([(int)$id]);

            json_response([
                'success' => true,
                'message' => 'Course deleted successfully',
                'affectedRows' => $stmt->rowCount(),
            ], 200);

        default:
            json_response(['success' => false, 'error' => 'Method not allowed.'], 405);
    }
} catch (PDOException $e) {
    error_log('courses.php error: ' . $e->getMessage());
    json_response(['success' => false, 'error' => 'Database error occurred.'], 500);
}
