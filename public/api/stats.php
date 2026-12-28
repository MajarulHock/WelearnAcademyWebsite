<?php
require_once __DIR__ . '/config.php';
init_api();

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') !== 'GET') {
    json_response(['success' => false, 'error' => 'Method not allowed.'], 405);
}

try {
    $db = get_db();

    $courseCount = (int)$db->query('SELECT COUNT(*) FROM courses')->fetchColumn();
    $studentCount = (int)$db->query('SELECT COUNT(*) FROM students')->fetchColumn();
    $activeStudentCount = (int)$db->query("SELECT COUNT(*) FROM students WHERE status = 'Active'")->fetchColumn();
    $bootcampCount = (int)$db->query('SELECT COUNT(*) FROM bootcamps')->fetchColumn();

    json_response([
        'success' => true,
        'data' => [
            'totalCourses' => $courseCount,
            'totalStudents' => $studentCount,
            'activeStudents' => $activeStudentCount,
            'totalBootcamps' => $bootcampCount,
            'dbConnected' => true,
        ],
    ], 200);
} catch (PDOException $e) {
    error_log('stats.php error: ' . $e->getMessage());
    json_response([
        'success' => false,
        'error' => 'Database error occurred.',
        'data' => [
            'totalCourses' => 0,
            'totalStudents' => 0,
            'activeStudents' => 0,
            'totalBootcamps' => 0,
            'dbConnected' => false,
        ],
    ], 500);
}

