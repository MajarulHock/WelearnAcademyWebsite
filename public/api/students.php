<?php
require_once __DIR__ . '/config.php';
init_api();

$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

try {
    if ($method !== 'POST') {
        require_auth();
    }
    $db = get_db();

    switch ($method) {
        case 'GET':
            // Student PII list requires authenticated admin session
            require_auth();

            $search = trim((string)($_GET['search'] ?? ''));
            $status = trim((string)($_GET['status'] ?? ''));

            $sql = 'SELECT * FROM students WHERE 1=1';
            $params = [];

            if ($search !== '') {
                $sql .= ' AND (name LIKE ? OR email LIKE ? OR phone LIKE ? OR course_enrolled LIKE ?)';
                $like = '%' . $search . '%';
                $params[] = $like;
                $params[] = $like;
                $params[] = $like;
                $params[] = $like;
            }

            if ($status !== '' && $status !== 'All') {
                $sql .= ' AND status = ?';
                $params[] = $status;
            }

            $sql .= ' ORDER BY id DESC';

            $stmt = $db->prepare($sql);
            $stmt->execute($params);
            json_response(['success' => true, 'data' => $stmt->fetchAll()], 200);

        case 'POST':
            // Open for public Admission / Demo / Contact form submissions as well as Admin
            $body = get_json_body();

            $name = trim((string)($body['name'] ?? $body['fullName'] ?? $body['studentName'] ?? ''));
            $email = trim((string)($body['email'] ?? ''));
            $phone = trim((string)($body['phone'] ?? $body['mobile'] ?? ''));
            $course = trim((string)(
                $body['course_enrolled']
                ?? $body['courseTitle']
                ?? $body['programInterest']
                ?? $body['course']
                ?? 'General Inquiry'
            ));
            $progress = isset($body['progress_percentage']) && $body['progress_percentage'] !== ''
                ? max(0, min(100, (int)$body['progress_percentage']))
                : 0;
            $status = trim((string)($body['status'] ?? 'Active'));
            $regDate = trim((string)($body['registration_date'] ?? date('Y-m-d')));

            if ($name === '' && $phone === '' && $email === '') {
                json_response(['success' => false, 'error' => 'Student name and email or phone are required.'], 400);
            }
            if ($name === '') {
                $name = 'Website Lead';
            }

            // Schema enforces email NOT NULL UNIQUE — create a unique placeholder for phone-only submissions
            if ($email === '') {
                $digits = preg_replace('/\D+/', '', $phone) ?: 'lead';
                $email = 'lead-' . $digits . '-' . bin2hex(random_bytes(3)) . '@welearn.local';
            } elseif (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                json_response(['success' => false, 'error' => 'Please provide a valid email address.'], 400);
            }

            $stmt = $db->prepare(
                'INSERT INTO students (name, email, phone, course_enrolled, progress_percentage, status, registration_date)
                 VALUES (?, ?, ?, ?, ?, ?, ?)
                 ON DUPLICATE KEY UPDATE
                   name = VALUES(name),
                   phone = IF(VALUES(phone) <> "", VALUES(phone), phone),
                   course_enrolled = VALUES(course_enrolled),
                   status = VALUES(status)'
            );
            $stmt->execute([
                $name,
                $email,
                $phone,
                $course,
                $progress,
                $status,
                $regDate,
            ]);

            $insertedId = (int)$db->lastInsertId();
            if ($insertedId === 0) {
                $lookup = $db->prepare('SELECT id FROM students WHERE email = ? LIMIT 1');
                $lookup->execute([$email]);
                $insertedId = (int)($lookup->fetchColumn() ?: 0);
            }

            json_response([
                'success' => true,
                'message' => 'Student record saved successfully',
                'insertedId' => $insertedId,
                'registrationId' => 'WL-' . str_pad((string)$insertedId, 5, '0', STR_PAD_LEFT),
            ], 201);

        case 'PUT':
            require_auth();
            $body = get_json_body();

            $id = $body['id'] ?? null;
            if (!$id) {
                json_response(['success' => false, 'error' => 'Student ID is required for update.'], 400);
            }

            $stmt = $db->prepare(
                'UPDATE students
                 SET name = ?, email = ?, phone = ?, course_enrolled = ?, progress_percentage = ?, status = ?, registration_date = ?
                 WHERE id = ?'
            );
            $stmt->execute([
                $body['name'] ?? '',
                $body['email'] ?? '',
                $body['phone'] ?? '',
                $body['course_enrolled'] ?? '',
                isset($body['progress_percentage']) && $body['progress_percentage'] !== '' ? (int)$body['progress_percentage'] : 0,
                $body['status'] ?? 'Active',
                $body['registration_date'] ?? date('Y-m-d'),
                (int)$id,
            ]);

            json_response([
                'success' => true,
                'message' => 'Student updated successfully',
                'affectedRows' => $stmt->rowCount(),
            ], 200);

        case 'DELETE':
            require_auth();
            $id = $_GET['id'] ?? null;
            if (!$id) {
                json_response(['success' => false, 'error' => 'Student ID is required for deletion.'], 400);
            }

            $stmt = $db->prepare('DELETE FROM students WHERE id = ?');
            $stmt->execute([(int)$id]);

            json_response([
                'success' => true,
                'message' => 'Student deleted successfully',
                'affectedRows' => $stmt->rowCount(),
            ], 200);

        default:
            json_response(['success' => false, 'error' => 'Method not allowed.'], 405);
    }
} catch (PDOException $e) {
    error_log('students.php error: ' . $e->getMessage());
    json_response(['success' => false, 'error' => 'Database error occurred.'], 500);
}

