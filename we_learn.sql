-- phpMyAdmin SQL Dump
-- version 5.2.1
-- https://www.phpmyadmin.net/
--
-- Host: 127.0.0.1
-- Generation Time: Dec 28, 2026 at 06:34 PM
-- Server version: 10.4.32-MariaDB
-- PHP Version: 8.2.12

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Database: `we_learn`
--

-- --------------------------------------------------------

--
-- Table structure for table `about_info`
--

CREATE TABLE `about_info` (
  `id` int(11) NOT NULL,
  `section_key` varchar(50) DEFAULT 'main',
  `title` varchar(255) NOT NULL,
  `subtitle` varchar(255) DEFAULT NULL,
  `content` text DEFAULT NULL,
  `mission` text DEFAULT NULL,
  `vision` text DEFAULT NULL,
  `stats_json` text DEFAULT NULL,
  `banner_url` varchar(255) DEFAULT '/images/award_hero.png',
  `updated_at` datetime DEFAULT current_timestamp() ON UPDATE current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `about_info`
--

INSERT INTO `about_info` (`id`, `section_key`, `title`, `subtitle`, `content`, `mission`, `vision`, `stats_json`, `banner_url`, `updated_at`) VALUES
(1, 'main', 'We Learn. We Assist. We Grow.', 'WeLearn Academy is a premier technology institute offering 2026 industry-aligned diplomas, AI bootcamps, and professional career programs.', 'Founded with a mission to bridge the gap between academic learning and industry demands, WeLearn Academy provides practical, 1:1 lab-guided education with experienced faculties. Our curricula reflect the latest 2026 tech developments in AI, Full Stack Development, Data Analysis, Taxation, Networking, and E-Commerce.', 'To deliver accessible, world-class technical education that enables learners to build meaningful tech careers.', 'To become the leading global learning hub for future software engineers, data analysts, AI automation experts, and finance professionals.', '[{\"label\":\"Learners Trained\",\"value\":\"15,000+\"},{\"label\":\"Hiring Partners\",\"value\":\"350+\"},{\"label\":\"Placement Rate\",\"value\":\"94%\"},{\"label\":\"Expert Mentors\",\"value\":\"80+\"}]', '/images/award_hero.png', '2026-12-28 11:56:11');

-- --------------------------------------------------------

--
-- Table structure for table `admin_audit_logs`
--

CREATE TABLE `admin_audit_logs` (
  `id` int(11) NOT NULL,
  `user_id` int(11) DEFAULT NULL,
  `username` varchar(100) DEFAULT NULL,
  `user_role` varchar(50) DEFAULT NULL,
  `action` varchar(50) NOT NULL,
  `entity_type` varchar(50) NOT NULL,
  `entity_id` varchar(50) DEFAULT NULL,
  `summary` varchar(500) DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

--
-- Dumping data for table `admin_audit_logs`
--

INSERT INTO `admin_audit_logs` (`id`, `user_id`, `username`, `user_role`, `action`, `entity_type`, `entity_id`, `summary`, `created_at`) VALUES
(1, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 12:33:13'),
(2, 1, 'admin', 'super_admin', 'DB_INIT', 'database', 'we_learn', 'Executed database schema verification & seed', '2026-12-28 12:33:13'),
(3, 2, 'academic', 'academic_manager', 'LOGIN', 'auth', '2', 'Academic Manager (Academic Manager) signed in', '2026-12-28 12:33:13'),
(4, 3, 'counselor', 'admissions', 'LOGIN', 'auth', '3', 'Admissions Counselor (Counselor / Admissions) signed in', '2026-12-28 12:33:14'),
(5, 4, 'editor', 'content_editor', 'LOGIN', 'auth', '4', 'Content Editor (Content Editor) signed in', '2026-12-28 12:33:14'),
(6, 5, 'mentor', 'instructor', 'LOGIN', 'auth', '5', 'Lead Instructor (Instructor / Mentor) signed in', '2026-12-28 12:33:14'),
(7, 6, 'auditor', 'viewer', 'LOGIN', 'auth', '6', 'Management Auditor (Viewer / Auditor) signed in', '2026-12-28 12:33:15'),
(8, NULL, 'system', 'public', 'CREATE', 'student', '8', 'Public form submission: \"RBAC Public Test\" (Inquiry)', '2026-12-28 12:33:15'),
(9, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 12:33:15'),
(10, 1, 'admin', 'super_admin', 'DELETE', 'student', '8', 'Deleted student \"RBAC Public Test\"', '2026-12-28 12:33:15'),
(11, 4, 'editor', 'content_editor', 'LOGIN', 'auth', '4', 'Content Editor (Content Editor) signed in', '2026-12-28 12:33:27'),
(12, 4, 'editor', 'content_editor', 'UPDATE', 'course', '1', 'Updated content/image for course \"Certificate in Office Automation & Artificial Intelligence\"', '2026-12-28 12:33:27'),
(13, 5, 'mentor', 'instructor', 'LOGIN', 'auth', '5', 'Lead Instructor (Instructor / Mentor) signed in', '2026-12-28 12:33:27'),
(14, 5, 'mentor', 'instructor', 'UPDATE', 'student', '1', 'Updated progress for student #1 → 85% (Active)', '2026-12-28 12:33:27'),
(15, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 12:33:28'),
(16, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 12:35:11'),
(17, 4, 'editor', 'content_editor', 'LOGIN', 'auth', '4', 'Content Editor (Content Editor) signed in', '2026-12-28 12:40:18'),
(18, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 12:40:18'),
(19, 4, 'editor', 'content_editor', 'LOGIN', 'auth', '4', 'Content Editor (Content Editor) signed in', '2026-12-28 12:45:02'),
(20, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 12:45:02'),
(21, 1, 'admin', 'super_admin', 'CREATE', 'frontend_file', 'public/_smoke_editor_test.txt', 'Created frontend file \"public/_smoke_editor_test.txt\"', '2026-12-28 12:45:02'),
(22, 1, 'admin', 'super_admin', 'UPDATE', 'frontend_file', 'public/_smoke_editor_test.txt', 'Saved frontend file \"public/_smoke_editor_test.txt\" (13 bytes, backup created)', '2026-12-28 12:45:02'),
(23, 1, 'admin', 'super_admin', 'UPDATE', 'frontend_file', 'public/_smoke_editor_test.txt', 'Restored \"public/_smoke_editor_test.txt\" from backup 2026-12-28T07-15-02-847Z.bak', '2026-12-28 12:45:03'),
(24, 1, 'admin', 'super_admin', 'DELETE', 'frontend_file', 'public/_smoke_editor_test.txt', 'Deleted frontend file \"public/_smoke_editor_test.txt\" (backup saved)', '2026-12-28 12:45:03'),
(25, 4, 'editor', 'content_editor', 'LOGIN', 'auth', '4', 'Content Editor (Content Editor) signed in', '2026-12-28 12:58:54'),
(26, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 12:58:54'),
(27, 1, 'admin', 'super_admin', 'UPDATE', 'frontend_design', '/', 'Updated visual element \"#hero-test-heading\" on /', '2026-12-28 12:58:54'),
(28, 1, 'admin', 'super_admin', 'UPDATE', 'frontend_design', 'siteTheme', 'Updated global theme & CSS (Outfit/Inter, primary #f95738)', '2026-12-28 12:58:55'),
(29, 1, 'admin', 'super_admin', 'DELETE', 'frontend_design', 'siteTheme', 'Reset frontend theme to defaults', '2026-12-28 12:58:55'),
(30, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 13:02:13'),
(31, 1, 'admin', 'super_admin', 'UPDATE', 'frontend_design', '/', 'Saved graphical section \"#hero-test-sec\" (2 override(s)) on /', '2026-12-28 13:02:13'),
(32, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 13:09:58'),
(33, 1, 'admin', 'super_admin', 'CREATE', 'database', 'bootcamps:3', 'Added row #3 into table \"bootcamps\"', '2026-12-28 13:09:58'),
(34, 1, 'admin', 'super_admin', 'UPDATE', 'database', 'bootcamps:3', 'Updated record #3 in table \"bootcamps\"', '2026-12-28 13:09:58'),
(35, 1, 'admin', 'super_admin', 'DELETE', 'database', 'bootcamps:3', 'Deleted record #3 from table \"bootcamps\"', '2026-12-28 13:09:58'),
(36, 1, 'admin', 'super_admin', 'UPDATE', 'frontend_design', 'siteTheme', 'Updated global theme & CSS (Outfit/Inter, primary #f95738)', '2026-12-28 13:09:58'),
(37, 1, 'admin', 'super_admin', 'DELETE', 'frontend_design', 'siteTheme', 'Reset frontend theme to defaults', '2026-12-28 13:09:58'),
(38, 1, 'admin', 'super_admin', 'LOGOUT', 'auth', '1', 'System Administrator signed out', '2026-12-28 13:17:01'),
(39, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 13:48:49'),
(40, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 14:00:13'),
(41, 4, 'editor', 'content_editor', 'LOGIN', 'auth', '4', 'Content Editor (Content Editor) signed in', '2026-12-28 14:03:03'),
(42, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 14:03:04'),
(43, 1, 'admin', 'super_admin', 'UPDATE', 'content', 'stats', 'Updated \"Achievement Stats\" (stats.js) — backup saved', '2026-12-28 14:03:04'),
(44, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 14:03:24'),
(45, 1, 'admin', 'super_admin', 'UPDATE', 'content', 'aiPlatforms', 'Updated \"AI Tools & Pillars\" (aiPlatforms.js) — backup saved', '2026-12-28 14:03:24'),
(46, 4, 'editor', 'content_editor', 'LOGIN', 'auth', '4', 'Content Editor (Content Editor) signed in', '2026-12-28 14:07:04'),
(47, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 14:07:05'),
(48, 1, 'admin', 'super_admin', 'UPDATE', 'contact_page', 'contactPage', 'Updated contact info & Google Map (\"Kolkata, West Bengal\")', '2026-12-28 14:07:05'),
(49, 1, 'admin', 'super_admin', 'UPDATE', 'contact_page', 'contactPage', 'Updated contact info & Google Map (\"Mitra Market, Amtala, Bishnupur, West Bengal 743503\")', '2026-12-28 14:07:05'),
(50, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 19:46:44'),
(51, 6, 'auditor', 'viewer', 'LOGIN', 'auth', '6', 'Management Auditor (Viewer / Auditor) signed in', '2026-12-28 19:46:45'),
(52, 1, 'admin', 'super_admin', 'UPDATE', 'announcement', 'global_announcement', 'Enabled global announcement (both, on_enter): \"Test Live Announcement\"', '2026-12-28 19:46:45'),
(53, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 19:47:36'),
(54, 1, 'admin', 'super_admin', 'UPDATE', 'announcement', 'global_announcement', 'Enabled global announcement (both, on_enter): \"Admissions Open for 2026 Batches!\"', '2026-12-28 19:49:11'),
(55, 1, 'admin', 'super_admin', 'UPDATE', 'announcement', 'global_announcement', 'Enabled global announcement (both, on_enter): \"Admissions Open for 2026 Batches!\"', '2026-12-28 19:49:12'),
(56, 6, 'auditor', 'viewer', 'LOGIN', 'auth', '6', 'Management Auditor (Viewer / Auditor) signed in', '2026-12-28 20:00:48'),
(57, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 20:00:48'),
(58, 1, 'admin', 'super_admin', 'UPDATE', 'live_activity', 'liveActivity', 'Enabled live activity cards (7 items, every 10s)', '2026-12-28 20:00:48'),
(59, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 20:01:54'),
(60, 1, 'admin', 'super_admin', 'UPDATE', 'announcement', 'global_announcement', 'Disabled global announcement (both, on_enter): \"Admissions Open for 2026 Batches!\"', '2026-12-28 20:02:23'),
(61, 6, 'auditor', 'viewer', 'LOGIN', 'auth', '6', 'Management Auditor (Viewer / Auditor) signed in', '2026-12-28 20:25:18'),
(62, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 20:25:19'),
(63, 1, 'admin', 'super_admin', 'UPDATE', 'header_footer', 'headerFooter', 'Updated global Header & Footer (7 nav links, 3 footer columns)', '2026-12-28 20:25:19'),
(64, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 20:29:59'),
(65, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 20:39:38'),
(66, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 20:47:47'),
(67, 1, 'admin', 'super_admin', 'UPDATE', 'header_footer', 'headerFooter', 'Updated global Header & Footer (6 nav links, 3 footer columns)', '2026-12-28 20:47:47'),
(68, 6, 'auditor', 'viewer', 'LOGIN', 'auth', '6', 'Management Auditor (Viewer / Auditor) signed in', '2026-12-28 20:53:07'),
(69, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 20:53:07'),
(70, 1, 'admin', 'super_admin', 'UPLOAD', 'gallery', '2_photos', 'Uploaded & optimized 2 gallery photo(s) (WebP <= 1 MB)', '2026-12-28 20:53:12'),
(71, 1, 'admin', 'super_admin', 'LOGOUT', 'auth', '1', 'System Administrator signed out', '2026-12-28 21:03:17'),
(72, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 21:07:00'),
(73, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 21:12:08'),
(74, 2, 'academic', 'academic_manager', 'LOGIN', 'auth', '2', 'Academic Manager (Academic Manager) signed in', '2026-12-28 21:12:08'),
(75, 3, 'counselor', 'admissions', 'LOGIN', 'auth', '3', 'Admissions Counselor (Counselor / Admissions) signed in', '2026-12-28 21:12:08'),
(76, 4, 'editor', 'content_editor', 'LOGIN', 'auth', '4', 'Content Editor (Content Editor) signed in', '2026-12-28 21:12:08'),
(77, 5, 'mentor', 'instructor', 'LOGIN', 'auth', '5', 'Lead Instructor (Instructor / Mentor) signed in', '2026-12-28 21:12:08'),
(78, 6, 'auditor', 'viewer', 'LOGIN', 'auth', '6', 'Management Auditor (Viewer / Auditor) signed in', '2026-12-28 21:12:08'),
(79, 1, 'admin', 'super_admin', 'UPDATE', 'reviews', 'testimonialsReviews', 'Updated Reviews & Testimonials (4 approved, 0 pending)', '2026-12-28 21:12:08'),
(80, 1, 'admin', 'super_admin', 'LOGOUT', 'auth', '1', 'System Administrator signed out', '2026-12-28 21:13:37'),
(81, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 21:17:15'),
(82, 6, 'auditor', 'viewer', 'LOGIN', 'auth', '6', 'Management Auditor (Viewer / Auditor) signed in', '2026-12-28 21:28:08'),
(83, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 21:28:08'),
(84, 1, 'admin', 'super_admin', 'UPDATE', 'login_page', 'loginPage', 'Updated Admin Login Page (\"Staff Portal Test\")', '2026-12-28 21:28:08'),
(85, 1, 'admin', 'super_admin', 'UPDATE', 'categories', 'courseCategories', 'Updated Course Categories (11 categories)', '2026-12-28 21:28:08'),
(86, 1, 'admin', 'super_admin', 'UPDATE', 'header_footer', 'headerFooter', 'Updated global Header & Footer (8 nav links, 3 footer columns)', '2026-12-28 21:28:08'),
(87, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 21:34:28'),
(88, 6, 'auditor', 'viewer', 'LOGIN', 'auth', '6', 'Management Auditor (Viewer / Auditor) signed in', '2026-12-28 21:34:28'),
(89, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 21:47:18'),
(90, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 21:57:58'),
(91, 1, 'admin', 'super_admin', 'UPDATE', 'header_footer', 'headerFooter', 'Updated global Header & Footer (8 nav links, 3 footer columns)', '2026-12-28 21:59:54'),
(92, 1, 'admin', 'super_admin', 'LOGOUT', 'auth', '1', 'System Administrator signed out', '2026-12-28 22:00:08'),
(93, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 22:00:26'),
(94, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 22:05:17'),
(95, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 22:09:25'),
(96, 2, 'academic', 'academic_manager', 'LOGIN', 'auth', '2', 'Academic Manager (Academic Manager) signed in', '2026-12-28 22:09:25'),
(97, 3, 'counselor', 'admissions', 'LOGIN', 'auth', '3', 'Admissions Counselor (Counselor / Admissions) signed in', '2026-12-28 22:09:25'),
(98, 4, 'editor', 'content_editor', 'LOGIN', 'auth', '4', 'Content Editor (Content Editor) signed in', '2026-12-28 22:09:25'),
(99, 5, 'mentor', 'instructor', 'LOGIN', 'auth', '5', 'Lead Instructor (Instructor / Mentor) signed in', '2026-12-28 22:09:25'),
(100, 6, 'auditor', 'viewer', 'LOGIN', 'auth', '6', 'Management Auditor (Viewer / Auditor) signed in', '2026-12-28 22:09:25'),
(101, 1, 'admin', 'super_admin', 'LOGOUT', 'auth', '1', 'System Administrator signed out', '2026-12-28 22:09:26'),
(102, 1, 'admin', 'super_admin', 'LOGIN', 'auth', '1', 'System Administrator (Super Admin) signed in', '2026-12-28 22:10:42');

-- --------------------------------------------------------

--
-- Table structure for table `admin_users`
--

CREATE TABLE `admin_users` (
  `id` int(11) NOT NULL,
  `username` varchar(100) NOT NULL,
  `email` varchar(150) NOT NULL,
  `password` varchar(255) NOT NULL,
  `name` varchar(100) DEFAULT 'Administrator',
  `role` varchar(50) DEFAULT 'Administrator',
  `created_at` datetime DEFAULT current_timestamp(),
  `is_active` tinyint(1) DEFAULT 1,
  `last_login` datetime DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `admin_users`
--

INSERT INTO `admin_users` (`id`, `username`, `email`, `password`, `name`, `role`, `created_at`, `is_active`, `last_login`) VALUES
(1, 'admin', 'admin@welearn.com', '$2b$10$KqUMHYHYNdEbvWNviHBzB.pAFJDNZ7iFlfUCK6EyM8hcBQm/xqnz6', 'System Administrator', 'super_admin', '2026-12-28 11:56:11', 1, '2026-12-28 22:10:42'),
(2, 'academic', 'academic@welearn.com', '$2b$10$QKuBByK76DbATzrNnZo7Te1FZYU7thl7i/GBrFVabC3NSa8DRe.na', 'Academic Manager', 'academic_manager', '2026-12-28 12:33:11', 1, '2026-12-28 22:09:25'),
(3, 'counselor', 'counselor@welearn.com', '$2b$10$KwSZA1n2UhocoFFU5PbV5OXu4hZ9N2NJpBBtV4Zg2Zv6.6yCdlMvq', 'Admissions Counselor', 'admissions', '2026-12-28 12:33:11', 1, '2026-12-28 22:09:25'),
(4, 'editor', 'editor@welearn.com', '$2b$10$8eA5sb7UQjsBvzxfym21Zu/5j03fLP8iNnvaTSehFwOsMcx.BmVS.', 'Content Editor', 'content_editor', '2026-12-28 12:33:12', 1, '2026-12-28 22:09:25'),
(5, 'mentor', 'mentor@welearn.com', '$2b$10$.ooVFVhwrmaxvjqQyzfOlu.ixNN8pwIJeZc1TwfwpxrRkELYdB2wW', 'Lead Instructor', 'instructor', '2026-12-28 12:33:12', 1, '2026-12-28 22:09:25'),
(6, 'auditor', 'auditor@welearn.com', '$2b$10$TigtRsezKsRV7Ocgf8mWKO0UWN.vQW0zwhWYgScM.SPFkuV80tljK', 'Management Auditor', 'viewer', '2026-12-28 12:33:12', 1, '2026-12-28 22:09:25');

-- --------------------------------------------------------

--
-- Table structure for table `bootcamps`
--

CREATE TABLE `bootcamps` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `duration` varchar(50) DEFAULT NULL,
  `seats` int(11) DEFAULT 25,
  `price` decimal(10,2) DEFAULT NULL,
  `description` text DEFAULT NULL,
  `status` varchar(20) DEFAULT 'Active',
  `image_url` varchar(255) DEFAULT '/images/Artificial-Intelligence-bootcamp.png'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `bootcamps`
--

INSERT INTO `bootcamps` (`id`, `title`, `duration`, `seats`, `price`, `description`, `status`, `image_url`) VALUES
(1, 'Artificial Intelligence Bootcamp', '4 Weeks', 30, 299.00, 'Start your journey into AI, machine learning, prompt engineering, and intelligent systems with hands-on practice.', 'Active', '/images/Artificial-Intelligence-bootcamp.png'),
(2, 'Cybersecurity Bootcamp', '4 Weeks', 25, 299.00, 'Understand the fundamentals of cybersecurity, threat vectors, network security, ethical hacking concepts, and digital defense systems.', 'Active', '/images/banner_4_cyberSecurity.png');

-- --------------------------------------------------------

--
-- Table structure for table `courses`
--

CREATE TABLE `courses` (
  `id` int(11) NOT NULL,
  `title` varchar(255) NOT NULL,
  `category` varchar(100) NOT NULL,
  `duration` varchar(50) DEFAULT '12 Months',
  `mode` varchar(50) DEFAULT 'Hybrid',
  `price` decimal(10,2) DEFAULT 499.00,
  `rating` decimal(3,2) DEFAULT 4.80,
  `enrolled_count` int(11) DEFAULT 200,
  `description` text DEFAULT NULL,
  `topics` text DEFAULT NULL,
  `status` varchar(20) DEFAULT 'Published',
  `image_url` varchar(255) DEFAULT '/images/course-slide/computer.png',
  `badge` varchar(100) DEFAULT 'JOB READY',
  `badge_color` varchar(50) DEFAULT 'orange',
  `salary_range` varchar(100) DEFAULT '₹4 - 10 LPA',
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `courses`
--

INSERT INTO `courses` (`id`, `title`, `category`, `duration`, `mode`, `price`, `rating`, `enrolled_count`, `description`, `topics`, `status`, `image_url`, `badge`, `badge_color`, `salary_range`, `created_at`) VALUES
(1, 'Certificate in Office Automation & Artificial Intelligence', 'Office & AI', '4 Months', 'Hybrid', 299.00, 4.80, 240, 'Build strong digital foundations. Master modern office tools. Start working with AI. High-impact foundation course covering MS Office, Google Workspace, cloud documentation, and AI tools.', 'Computer Fundamentals, Operating Systems, File Management & Documentation, MS Word, MS Excel, MS PowerPoint, Google Docs, Google Sheets, Google Forms, Google Slides, Computer Hardware Fundamentals, AI Tools, Soft Skills, Communicative English', 'Published', '/images/course-slide/computer.png', 'FAST TRACK 4M', 'blue', '₹2.5 - 5 LPA', '2026-12-28 11:56:11'),
(2, 'Diploma in E-Commerce & Digital Marketing', 'Digital Marketing', '12 Months', 'Hybrid', 699.00, 4.90, 380, 'Learn how modern brands grow, sell and build an audience online. Master WordPress store creation, SEO, Google Ads, Meta Ads, social media marketing, content creation, and AI marketing tools.', 'Computer & Cloud Essentials, E-Commerce & Digital Marketing Fundamentals, WordPress & WooCommerce Store Creation, Canva & Photoshop Design, SEO & Blogging, Social Media Marketing, Affiliate & Email Marketing, Performance Marketing (Google Ads & Meta Ads)', 'Published', '/images/banner_2_ecommerce_analytics.png', 'HIGH DEMAND 2026', 'orange', '₹3.5 - 8 LPA', '2026-12-28 11:56:11'),
(3, 'Diploma in Data Analysis', 'Data & Analytics', '12 Months', 'Hybrid', 799.00, 4.90, 420, 'Turn raw data into insights, dashboards and business decisions. Master Advanced Excel, Python programming, Pandas, NumPy, SQL relational databases, and interactive Power BI business dashboards.', 'Data Analysis Lifecycle, Advanced Excel Automation, Python Programming for Analytics, Pandas & NumPy Data Processing, SQL Relational Database Queries, Power BI & DAX Executive Dashboards, ChatGPT Code Interpreter', 'Published', '/images/banner_3_data_analysis_dashboard.png', 'POPULAR CHOICE', 'purple', '₹4.5 - 10 LPA', '2026-12-28 11:56:11'),
(4, 'Diploma in Web Design & Development', 'Web Development', '12 Months', 'Hybrid', 899.00, 4.80, 510, 'From your first webpage to building modern interactive web applications. Master UI/UX in Figma, HTML5, CSS3, Tailwind CSS, JavaScript (ES6+), ReactJS, PHP server-side scripting, and MySQL database management.', 'UI/UX & Figma Design Workflow, HTML5 & CSS3 Responsive Design, Tailwind CSS & Bootstrap 5, JavaScript (ES6+), ReactJS Component Architecture, PHP Server-Side Scripting, MySQL Database Engineering, Git & Cloud Hosting', 'Published', '/images/course-slide/Coding.png', 'FLAGSHIP PROGRAM', 'green', '₹4 - 9 LPA', '2026-12-28 11:56:11'),
(5, 'Diploma in Financial Accounting', 'Finance & Taxation', '12 Months', 'Hybrid', 649.00, 4.80, 360, 'Master practical accounting with TallyPrime, GST and modern business tools. Cover accounting principles, finalization, GST compliance, BRS, E-Way Bills, corporate payroll, and statutory deductions.', 'Accounting Principles & Double Entry, Financial Statement Finalization, Computerized Accounting with TallyPrime ERP, GST Accounting & Returns, Bank Reconciliation (BRS), E-Way Bill Compliance, Corporate Payroll & Statutory Deductions (EPF, ESI, TDS)', 'Published', '/images/course-slide/Accounting.png', 'CAREER ESSENTIAL', 'orange', '₹3 - 7 LPA', '2026-12-28 11:56:11'),
(6, 'Diploma in Taxation & Audit', 'Finance & Taxation', '12 Months', 'Hybrid', 699.00, 4.90, 290, 'Build practical knowledge of Income Tax, GST, TDS, TCS, EPFO, ESIC and Audit procedures. Master ITR filing, tax deductions, balance sheet analysis, and audit documentation.', 'Income Tax Law & ITR Preparation, GST Registration & Return Filing, Tax Deductions & Calculations under IT Law, TDS & TCS Compliance, Balance Sheet Analysis & Interpretation, Professional Tax Filing, EPFO & ESIC Compliance, Audit Concepts & Reports', 'Published', '/images/web-finance.png', 'CAREER SPECIAL', 'blue', '₹3.5 - 8.5 LPA', '2026-12-28 11:56:11'),
(7, 'Diploma in Hardware, Networking & Server Administration', 'IT Infrastructure', '12 Months', 'Hybrid', 699.00, 4.70, 230, 'Learn to build, troubleshoot, secure and manage modern IT infrastructure. Master hardware assembly, BIOS/UEFI, networking (LAN/WAN, Routers, Switches, Firewalls), and Windows/Linux server administration.', 'Motherboards, CPU, RAM, SMPS & Storage (SSD/NVMe/RAID), PC Assembly & Hardware Troubleshooting, LAN/WAN Topologies, OSI & TCP/IP, Routers, Switches, Firewalls & Subnetting, Server Administration (Active Directory, DNS, DHCP, Virtualization)', 'Published', '/images/banner_4_cyberSecurity.png', 'TECH MASTER', 'cyan', '₹3.5 - 7.5 LPA', '2026-12-28 11:56:11'),
(8, 'AI Career Growth & Business Automation Program', 'Artificial Intelligence', '6 Months', 'Hybrid', 599.00, 5.00, 620, 'Learn AI. Build Workflows. Automate Business. Accelerate Your Career. Master prompt engineering, n8n automations, AI content pipelines, and autonomous AI agents.', 'AI Fundamentals & Prompt Engineering, Leading AI Platforms (ChatGPT, Gemini, Claude, Perplexity), Prompt Libraries & Productivity Frameworks, AI Content Creation & Automated Content Workflows, Business Process Automation using n8n, Autonomous AI Agents, Portfolio Showcase', 'Published', '/images/banner_4_ai_robotics.png', 'HIGH DEMAND 2026', 'purple', '₹5 - 12 LPA', '2026-12-28 11:56:11'),
(9, 'Corporate Grooming & Professional Leadership', 'Career & Communication', '3 Months', 'Hybrid', 349.00, 4.90, 450, 'Build the confidence, communication and professional mindset to succeed in the workplace. Master management skills, communicative English, business strategy, and world-class productivity frameworks.', 'Personality & Attitude Development, Communication & Self-Grooming, Career & Corporate Readiness, Sales & Marketing Strategy, Problem-Solving & Decision-Making, Mind Reprogramming & Flowstate, Public Speaking & Mock Interviews, Productivity Frameworks (Ikigai, SWOT, Pareto, Eisenhower, Kaizen)', 'Published', '/images/banner_6_corporate_grooming.png', 'EXECUTIVE PRESENCE', 'yellow', 'Skill Add-on', '2026-12-28 11:56:11'),
(10, 'Cybersecurity Bootcamp', 'Bootcamps', '4 Weeks', 'Weekend Intensive', 299.00, 4.80, 310, 'Understand the fundamentals of cybersecurity, threat vectors, network security, ethical hacking concepts, and digital defense systems.', 'Foundations of Cyber Threat Landscape, Network Security & Vulnerability Basics, Ethical Hacking Concepts & Penetration Testing, Live Demonstrations & Security Case Studies, Cybersecurity Career Pathways', 'Published', '/images/banner_4_cyberSecurity.png', 'BOOTCAMP', 'red', '₹4 - 10 LPA', '2026-12-28 11:56:11'),
(11, 'Artificial Intelligence Bootcamp', 'Bootcamps', '4 Weeks', 'Weekend Intensive', 299.00, 4.90, 390, 'Start your journey into AI, machine learning, prompt engineering, and intelligent systems with hands-on practice.', 'Understanding Artificial Intelligence & Neural Concepts, Basics of Machine Learning & Data Thinking, AI Tools & Industry Applications (ChatGPT, Gemini, Claude), Data & Model Thinking for Workflows, Future Career Scope in AI', 'Published', '/images/Artificial-Intelligence-bootcamp.png', 'BOOTCAMP', 'purple', '₹5 - 12 LPA', '2026-12-28 11:56:11');

-- --------------------------------------------------------

--
-- Table structure for table `students`
--

CREATE TABLE `students` (
  `id` int(11) NOT NULL,
  `name` varchar(150) NOT NULL,
  `email` varchar(150) NOT NULL,
  `phone` varchar(50) DEFAULT NULL,
  `course_enrolled` varchar(255) DEFAULT NULL,
  `progress_percentage` int(11) DEFAULT 0,
  `status` varchar(20) DEFAULT 'Active',
  `registration_date` date DEFAULT NULL,
  `created_at` datetime DEFAULT current_timestamp()
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Dumping data for table `students`
--

INSERT INTO `students` (`id`, `name`, `email`, `phone`, `course_enrolled`, `progress_percentage`, `status`, `registration_date`, `created_at`) VALUES
(1, 'Aarav Sharma', 'aarav.sharma@example.com', '+91 9876543210', 'AI Career Growth & Business Automation Program', 85, 'Active', '2026-07-10', '2026-12-28 11:56:11'),
(2, 'Priya Mukherjee', 'priya.m@example.com', '+91 9812345678', 'Diploma in Web Design & Development', 92, 'Active', '2026-06-15', '2026-12-28 11:56:11'),
(3, 'Rohan Roy', 'rohan.roy@example.com', '+91 9765432109', 'Diploma in Data Analysis', 45, 'Active', '2026-08-01', '2026-12-28 11:56:11'),
(4, 'Ananya Das', 'ananya.das@example.com', '+91 9654321098', 'Diploma in Financial Accounting', 100, 'Completed', '2026-05-20', '2026-12-28 11:56:11'),
(5, 'Vikram Patel', 'vikram.patel@example.com', '+91 9543210987', 'Cybersecurity Bootcamp', 15, 'Pending', '2026-08-18', '2026-12-28 11:56:11');

--
-- Indexes for dumped tables
--

--
-- Indexes for table `about_info`
--
ALTER TABLE `about_info`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `section_key` (`section_key`);

--
-- Indexes for table `admin_audit_logs`
--
ALTER TABLE `admin_audit_logs`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `admin_users`
--
ALTER TABLE `admin_users`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `username` (`username`),
  ADD UNIQUE KEY `email` (`email`);

--
-- Indexes for table `bootcamps`
--
ALTER TABLE `bootcamps`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `courses`
--
ALTER TABLE `courses`
  ADD PRIMARY KEY (`id`);

--
-- Indexes for table `students`
--
ALTER TABLE `students`
  ADD PRIMARY KEY (`id`),
  ADD UNIQUE KEY `email` (`email`);

--
-- AUTO_INCREMENT for dumped tables
--

--
-- AUTO_INCREMENT for table `about_info`
--
ALTER TABLE `about_info`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- AUTO_INCREMENT for table `admin_audit_logs`
--
ALTER TABLE `admin_audit_logs`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=103;

--
-- AUTO_INCREMENT for table `admin_users`
--
ALTER TABLE `admin_users`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=7;

--
-- AUTO_INCREMENT for table `bootcamps`
--
ALTER TABLE `bootcamps`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=4;

--
-- AUTO_INCREMENT for table `courses`
--
ALTER TABLE `courses`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=12;

--
-- AUTO_INCREMENT for table `students`
--
ALTER TABLE `students`
  MODIFY `id` int(11) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=9;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
