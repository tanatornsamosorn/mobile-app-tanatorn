-- ============================================================================
-- ระบบติดตามโครงงานนักเรียน (Student Project Tracking System)
-- Database Schema & Sample Data for MySQL / MariaDB (XAMPP)
-- Charset: utf8mb4 / Collation: utf8mb4_unicode_ci
-- ============================================================================

SET NAMES utf8mb4;
SET time_zone = '+07:00';

-- 1. สร้างฐานข้อมูล
CREATE DATABASE IF NOT EXISTS `student_project_tracking`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `student_project_tracking`;

-- ปิดการตรวจสอบ Foreign Key ชั่วคราวระหว่างลบตารางเดิม (กรณีรันซ้ำเพื่อทดสอบ)
SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `notifications`;
DROP TABLE IF EXISTS `comments`;
DROP TABLE IF EXISTS `document_versions`;
DROP TABLE IF EXISTS `documents`;
DROP TABLE IF EXISTS `tasks`;
DROP TABLE IF EXISTS `project_members`;
DROP TABLE IF EXISTS `projects`;
DROP TABLE IF EXISTS `users`;
DROP TABLE IF EXISTS `system_settings`;
SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================================
-- 2. สร้างตาราง (Tables)
-- ============================================================================

-- 2.1 ตารางผู้ใช้งาน (users) - รองรับ FR-01
CREATE TABLE `users` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'รหัสอ้างอิงผู้ใช้ (PK)',
  `user_code` VARCHAR(20) NOT NULL COMMENT 'รหัสประจำตัวนักเรียน/ครู/ผู้ดูแล',
  `full_name` VARCHAR(150) NOT NULL COMMENT 'ชื่อ-นามสกุล',
  `email` VARCHAR(150) NOT NULL COMMENT 'อีเมลสำหรับเข้าสู่ระบบ',
  `password_hash` VARCHAR(255) NOT NULL COMMENT 'รหัสผ่านที่เข้ารหัสแล้ว (bcrypt/argon2)',
  `role` ENUM('student', 'advisor', 'admin') NOT NULL DEFAULT 'student' COMMENT 'บทบาทผู้ใช้',
  `department_or_room` VARCHAR(100) NULL COMMENT 'ห้องเรียน (นักเรียน) หรือกลุ่มสาระฯ/หน่วยงาน',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active' COMMENT 'สถานะการใช้งานบัญชี',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_users_code` (`user_code`),
  UNIQUE KEY `uq_users_email` (`email`),
  KEY `idx_users_role_status` (`role`, `status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ข้อมูลบัญชีผู้ใช้งานและบทบาท';

-- 2.2 ตารางโครงงาน (projects) - รองรับ FR-02, FR-09, FR-10
CREATE TABLE `projects` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'รหัสอ้างอิงโครงงาน (PK)',
  `title` VARCHAR(255) NOT NULL COMMENT 'ชื่อโครงงาน',
  `group_name` VARCHAR(150) NOT NULL DEFAULT 'กลุ่มโครงงานใหม่' COMMENT 'ชื่อกลุ่มนักเรียน',
  `rationale` TEXT NOT NULL COMMENT 'หลักการและเหตุผล',
  `objectives` TEXT NULL COMMENT 'วัตถุประสงค์ของโครงงาน',
  `description` TEXT NULL COMMENT 'รายละเอียดเพิ่มเติมของโครงงาน',
  `advisor_id` INT UNSIGNED NOT NULL COMMENT 'รหัสครูที่ปรึกษา (FK -> users.id)',
  `created_by` INT UNSIGNED NULL COMMENT 'รหัสผู้สร้างโครงงาน (FK -> users.id)',
  `status` ENUM('not_started', 'in_progress', 'completed') NOT NULL DEFAULT 'not_started' COMMENT 'สถานะโครงงาน',
  `progress` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'ความคืบหน้ารวม (0-100%)',
  `academic_year` VARCHAR(10) NOT NULL DEFAULT '2569' COMMENT 'ปีการศึกษา',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_projects_advisor` (`advisor_id`),
  KEY `idx_projects_status` (`status`),
  KEY `idx_projects_title` (`title`),
  CONSTRAINT `fk_projects_advisor` FOREIGN KEY (`advisor_id`) REFERENCES `users` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE,
  CONSTRAINT `fk_projects_creator` FOREIGN KEY (`created_by`) REFERENCES `users` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_projects_progress` CHECK (`progress` BETWEEN 0 AND 100)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ข้อมูลโครงงานนักเรียน';

-- 2.3 ตารางสมาชิกโครงงาน (project_members) - รองรับ FR-03
CREATE TABLE `project_members` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'รหัสอ้างอิงสมาชิกในโครงงาน (PK)',
  `project_id` INT UNSIGNED NOT NULL COMMENT 'รหัสโครงงาน (FK -> projects.id)',
  `user_id` INT UNSIGNED NOT NULL COMMENT 'รหัสผู้ใช้งาน/นักเรียน (FK -> users.id)',
  `role_in_group` VARCHAR(120) NOT NULL DEFAULT 'สมาชิกกลุ่ม' COMMENT 'หน้าที่รับผิดชอบภายในกลุ่ม',
  `joined_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_project_member` (`project_id`, `user_id`),
  KEY `idx_pm_user` (`user_id`),
  CONSTRAINT `fk_pm_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_pm_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='สมาชิกและหน้าที่ในแต่ละโครงงาน';

-- 2.4 ตารางรายการงานและความคืบหน้า (tasks) - รองรับ FR-04, FR-05, FR-08, FR-09
CREATE TABLE `tasks` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'รหัสอ้างอิงงาน (PK)',
  `project_id` INT UNSIGNED NOT NULL COMMENT 'รหัสโครงงาน (FK -> projects.id)',
  `title` VARCHAR(255) NOT NULL COMMENT 'ชื่องาน',
  `description` TEXT NULL COMMENT 'รายละเอียดงาน',
  `assignee_id` INT UNSIGNED NULL COMMENT 'ผู้รับผิดชอบงาน (FK -> users.id)',
  `start_date` DATE NULL COMMENT 'วันเริ่มต้นงาน',
  `due_date` DATE NOT NULL COMMENT 'วันกำหนดส่งงาน',
  `status` ENUM('not_started', 'in_progress', 'completed') NOT NULL DEFAULT 'not_started' COMMENT 'สถานะงาน',
  `progress` TINYINT UNSIGNED NOT NULL DEFAULT 0 COMMENT 'เปอร์เซ็นต์ความคืบหน้า (0-100)',
  `progress_note` TEXT NULL COMMENT 'หมายเหตุการอัปเดตความคืบหน้าล่าสุด',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_tasks_project_status` (`project_id`, `status`),
  KEY `idx_tasks_assignee` (`assignee_id`),
  KEY `idx_tasks_due_date` (`due_date`),
  CONSTRAINT `fk_tasks_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_tasks_assignee` FOREIGN KEY (`assignee_id`) REFERENCES `users` (`id`)
    ON DELETE SET NULL ON UPDATE CASCADE,
  CONSTRAINT `chk_tasks_progress` CHECK (`progress` BETWEEN 0 AND 100),
  CONSTRAINT `chk_tasks_dates` CHECK (`start_date` IS NULL OR `due_date` >= `start_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='แผนงาน รายการงาน และความคืบหน้า';

-- 2.5 ตารางหัวข้อเอกสารโครงงาน (documents) - รองรับ FR-06
CREATE TABLE `documents` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'รหัสอ้างอิงเอกสาร (PK)',
  `project_id` INT UNSIGNED NOT NULL COMMENT 'รหัสโครงงาน (FK -> projects.id)',
  `title` VARCHAR(255) NOT NULL COMMENT 'ชื่อเอกสาร (เช่น รายงานบทที่ 1)',
  `current_version` SMALLINT UNSIGNED NOT NULL DEFAULT 1 COMMENT 'เลขฉบับล่าสุด',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_documents_project` (`project_id`),
  CONSTRAINT `fk_documents_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='รายการเอกสารของโครงงาน';

-- 2.6 ตารางประวัติการส่งไฟล์เอกสาร (document_versions) - รองรับ FR-06
CREATE TABLE `document_versions` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'รหัสอ้างอิงฉบับเอกสาร (PK)',
  `document_id` INT UNSIGNED NOT NULL COMMENT 'รหัสเอกสารหลัก (FK -> documents.id)',
  `version_no` SMALLINT UNSIGNED NOT NULL COMMENT 'หมายเลขฉบับ (1, 2, 3, ...)',
  `file_name` VARCHAR(255) NOT NULL COMMENT 'ชื่อไฟล์ที่อัปโหลด',
  `file_path` VARCHAR(500) NOT NULL COMMENT 'พาธจัดเก็บไฟล์บนเซิร์ฟเวอร์',
  `file_size_bytes` INT UNSIGNED NOT NULL COMMENT 'ขนาดไฟล์ (Bytes)',
  `uploaded_by` INT UNSIGNED NOT NULL COMMENT 'รหัสผู้อัปโหลด (FK -> users.id)',
  `version_note` VARCHAR(255) NULL COMMENT 'หมายเหตุการแก้ไขในฉบับนี้',
  `uploaded_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT 'วันเวลาที่ส่งไฟล์',
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_doc_version` (`document_id`, `version_no`),
  KEY `idx_docver_uploader` (`uploaded_by`),
  CONSTRAINT `fk_docver_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_docver_uploader` FOREIGN KEY (`uploaded_by`) REFERENCES `users` (`id`)
    ON DELETE RESTRICT ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ประวัติการส่งไฟล์เอกสารแต่ละฉบับ';

-- 2.7 ตารางความคิดเห็นและข้อเสนอแนะ (comments) - รองรับ FR-07
CREATE TABLE `comments` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'รหัสอ้างอิงความคิดเห็น (PK)',
  `project_id` INT UNSIGNED NOT NULL COMMENT 'รหัสโครงงาน (FK -> projects.id)',
  `task_id` INT UNSIGNED NULL COMMENT 'รหัสงานที่อ้างอิง (ถ้ามี, FK -> tasks.id)',
  `document_id` INT UNSIGNED NULL COMMENT 'รหัสเอกสารที่อ้างอิง (ถ้ามี, FK -> documents.id)',
  `author_id` INT UNSIGNED NOT NULL COMMENT 'ผู้แสดงความคิดเห็น (FK -> users.id)',
  `message` TEXT NOT NULL COMMENT 'ข้อความความคิดเห็นหรือข้อเสนอแนะ',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_comments_project` (`project_id`),
  KEY `idx_comments_task` (`task_id`),
  KEY `idx_comments_document` (`document_id`),
  CONSTRAINT `fk_comments_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_comments_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_comments_document` FOREIGN KEY (`document_id`) REFERENCES `documents` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_comments_author` FOREIGN KEY (`author_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ความคิดเห็นและข้อเสนอแนะต่อโครงงาน/งาน/เอกสาร';

-- 2.8 ตารางการแจ้งเตือน (notifications) - รองรับ FR-08
CREATE TABLE `notifications` (
  `id` INT UNSIGNED NOT NULL AUTO_INCREMENT COMMENT 'รหัสอ้างอิงการแจ้งเตือน (PK)',
  `user_id` INT UNSIGNED NOT NULL COMMENT 'ผู้รับการแจ้งเตือน (FK -> users.id)',
  `type` ENUM('due_soon', 'overdue', 'new_comment') NOT NULL COMMENT 'ประเภทการแจ้งเตือน',
  `title` VARCHAR(200) NOT NULL COMMENT 'หัวข้อการแจ้งเตือน',
  `detail` VARCHAR(500) NOT NULL COMMENT 'รายละเอียดการแจ้งเตือน',
  `project_id` INT UNSIGNED NULL COMMENT 'โครงงานที่เกี่ยวข้อง (FK -> projects.id)',
  `task_id` INT UNSIGNED NULL COMMENT 'งานที่เกี่ยวข้อง (FK -> tasks.id)',
  `is_read` TINYINT(1) NOT NULL DEFAULT 0 COMMENT 'สถานะการอ่าน (0=ยังไม่อ่าน, 1=อ่านแล้ว)',
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_noti_user_read` (`user_id`, `is_read`),
  KEY `idx_noti_project` (`project_id`),
  CONSTRAINT `fk_noti_user` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_noti_project` FOREIGN KEY (`project_id`) REFERENCES `projects` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_noti_task` FOREIGN KEY (`task_id`) REFERENCES `tasks` (`id`)
    ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='การแจ้งเตือนภายในระบบ';

-- 2.9 ตารางตั้งค่าพื้นฐานระบบ (system_settings) - รองรับขอบเขต 6.2 และผู้ดูแลระบบ
CREATE TABLE `system_settings` (
  `setting_key` VARCHAR(50) NOT NULL COMMENT 'ชื่อคีย์การตั้งค่า (PK)',
  `setting_value` VARCHAR(255) NOT NULL COMMENT 'ค่าที่กำหนด',
  `description` VARCHAR(255) NULL COMMENT 'คำอธิบายการตั้งค่า',
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`setting_key`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci COMMENT='ค่าตั้งพื้นฐานของระบบ';


-- ============================================================================
-- 3. ข้อมูลจำลองสำหรับทดสอบ (Sample / Seed Data)
-- ============================================================================

-- 3.1 ตั้งค่าระบบพื้นฐาน
INSERT INTO `system_settings` (`setting_key`, `setting_value`, `description`) VALUES
('academic_year', '2569', 'ปีการศึกษาปัจจุบัน'),
('allowed_extensions', '.pdf,.docx,.xlsx,.pptx,.zip', 'นามสกุลไฟล์ที่อนุญาตให้อัปโหลด'),
('max_file_size_mb', '10', 'ขนาดไฟล์สูงสุดที่อนุญาต (MB)'),
('notify_days_before', '3', 'จำนวนวันล่วงหน้าในการแจ้งเตือนงานใกล้ครบกำหนด');

-- 3.2 ผู้ใช้งาน (รหัสผ่านจำลองใช้ hash ตัวอย่างของคำว่า "demo")
INSERT INTO `users` (`id`, `user_code`, `full_name`, `email`, `password_hash`, `role`, `department_or_room`, `status`) VALUES
(1, '660101', 'นายธนธรณ์ สโมสร', 'tanatorn@school.ac.th', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'ม.6/1', 'active'),
(2, '660102', 'นางสาวพิมพ์ชนก ใจดี', 'pimchanok@school.ac.th', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'ม.6/1', 'active'),
(3, '660103', 'นายกิตติพงศ์ รักเรียน', 'kittipong@school.ac.th', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'student', 'ม.6/2', 'active'),
(4, 'T-101',  'อ.สมชาย วิชาการ', 'somchai.t@school.ac.th', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'advisor', 'กลุ่มสาระฯ คอมพิวเตอร์', 'active'),
(5, 'T-102',  'อ.วรรณา พัฒนา', 'wanna.t@school.ac.th', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'advisor', 'กลุ่มสาระฯ วิทยาศาสตร์', 'active'),
(6, 'ADM-01', 'ผู้ดูแลระบบ กลาง', 'admin@school.ac.th', '$2y$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'admin', 'งานทะเบียนและวัดผล', 'active');

-- 3.3 โครงงาน
INSERT INTO `projects` (`id`, `title`, `group_name`, `rationale`, `objectives`, `description`, `advisor_id`, `created_by`, `status`, `progress`, `academic_year`) VALUES
(1, 'ระบบแจ้งเตือนการรดน้ำต้นไม้อัตโนมัติด้วย IoT', 'กลุ่มนวัตกรรมสีเขียว (ม.6/1)',
    'ต้นไม้ในแปลงเกษตรโรงเรียนมักขาดน้ำในช่วงวันหยุดยาว จึงต้องการระบบตรวจวัดความชื้นและแจ้งเตือนอัตโนมัติ',
    '1. พัฒนาเซนเซอร์วัดความชื้นในดิน\n2. แสดงผลและแจ้งเตือนผ่านเว็บแอปพลิเคชัน',
    'โครงงานบูรณาการวิทยาศาสตร์และเทคโนโลยี ใช้บอร์ดไมโครคอนโทรลเลอร์ร่วมกับเซนเซอร์ความชื้น',
    4, 1, 'in_progress', 73, '2569'),
(2, 'สื่อการเรียนรู้คำศัพท์ภาษาอังกฤษแบบ Gamification', 'กลุ่ม EduPlay (ม.6/1)',
    'นักเรียนชั้นมัธยมต้นมักเบื่อหน่ายกับการท่องจำคำศัพท์แบบเดิม จึงออกแบบเกมช่วยทบทวนคำศัพท์',
    '1. ออกแบบบทเรียนคำศัพท์ 5 หมวดหมู่\n2. ประเมินความพึงพอใจของกลุ่มตัวอย่าง',
    'เว็บเกมตอบคำถามสะสมคะแนนสำหรับนักเรียน ม.1-ม.3',
    5, 1, 'not_started', 0, '2569'),
(3, 'เครื่องคัดแยกขยะรีไซเคิลเบื้องต้นด้วยภาพถ่าย', 'กลุ่ม EcoVision (ม.6/2)',
    'ขยะในโรงอาหารมักถูกทิ้งปะปนกัน ทำให้คัดแยกนำไปรีไซเคิลได้ยาก',
    '1. รวบรวมภาพขวดพลาสติกและกระป๋อง\n2. ทดสอบความแม่นยำในการจำแนกประเภท',
    'โครงงานต้นแบบจำแนกประเภทขยะด้วยกล้องเว็บแคม',
    4, 3, 'in_progress', 45, '2569'),
(4, 'คู่มือการจัดการขยะอินทรีย์ในโรงเรียน', 'กลุ่มรักษ์โลก (ม.6/1)',
    'ลดปริมาณเศษอาหารเหลือทิ้งในโรงอาหารโดยนำมาทำปุ๋ยหมักชีวภาพ',
    '1. จัดทำคู่มือปฏิบัติการ\n2. ทดลองผลิตปุ๋ยหมัก 1 รุ่น',
    'โครงงานสิ่งแวดล้อมและพัฒนาชุมชนภายในโรงเรียน',
    5, 2, 'completed', 100, '2569');

-- 3.4 สมาชิกโครงงาน
INSERT INTO `project_members` (`project_id`, `user_id`, `role_in_group`) VALUES
(1, 1, 'หัวหน้ากลุ่ม / พัฒนาซอฟต์แวร์'),
(1, 2, 'จัดทำเอกสารและทดสอบระบบ'),
(2, 1, 'ออกแบบเนื้อหา'),
(2, 3, 'พัฒนาเกม'),
(3, 3, 'หัวหน้ากลุ่ม'),
(4, 2, 'หัวหน้ากลุ่ม');

-- 3.5 รายการงานและความคืบหน้า
INSERT INTO `tasks` (`id`, `project_id`, `title`, `description`, `assignee_id`, `start_date`, `due_date`, `status`, `progress`, `progress_note`) VALUES
(1, 1, 'ออกแบบโครงสร้างฐานข้อมูลและหน้าจอระบบ',
    'จัดทำ Sitemap, Wireframe และสรุปข้อมูลที่ต้องจัดเก็บ',
    1, '2026-11-20', '2026-12-05', 'in_progress', 70, 'ออกแบบ Wireframe เสร็จแล้ว กำลังปรับแก้ตามคำแนะนำครู'),
(2, 1, 'จัดทำรายงานบทที่ 2 เอกสารและงานวิจัยที่เกี่ยวข้อง',
    'รวบรวมทฤษฎีเซนเซอร์ความชื้นและงานวิจัยที่เกี่ยวข้องอย่างน้อย 5 เรื่อง',
    2, '2026-11-15', '2026-12-01', 'in_progress', 50, 'รอตรวจสอบบรรณานุกรมเพิ่มเติม'),
(3, 1, 'สรุปข้อเสนอโครงงานฉบับสมบูรณ์',
    'จัดรูปเล่มข้อเสนอโครงงานส่งครูที่ปรึกษาอนุมัติ',
    1, '2026-11-01', '2026-11-14', 'completed', 100, 'ครูที่ปรึกษาอนุมัติหัวข้อแล้ว'),
(4, 3, 'เก็บภาพตัวอย่างขวดพลาสติก 200 ภาพ',
    'ถ่ายภาพขยะในมุมแสงต่าง ๆ เพื่อเตรียมข้อมูลทดสอบ',
    3, '2026-11-18', '2026-11-30', 'in_progress', 45, 'เก็บได้แล้ว 90 ภาพ (เลยกำหนดส่ง ต้องเร่งดำเนินการ)');

-- 3.6 เอกสารและประวัติการส่ง
INSERT INTO `documents` (`id`, `project_id`, `title`, `current_version`) VALUES
(1, 1, 'รายงานบทที่ 1', 2),
(2, 1, 'แผนผังการทำงานระบบ', 1);

INSERT INTO `document_versions` (`document_id`, `version_no`, `file_name`, `file_path`, `file_size_bytes`, `uploaded_by`, `version_note`, `uploaded_at`) VALUES
(1, 1, 'รายงานบทที่ 1_v1.pdf', 'uploads/projects/1/doc1_v1.pdf', 1650000, 1, 'ส่งตรวจครั้งแรก', '2026-11-18 10:05:00'),
(1, 2, 'รายงานบทที่ 1_v2.pdf', 'uploads/projects/1/doc1_v2.pdf', 1887436, 1, 'ปรับแก้ขอบเขตโครงงานตามข้อเสนอแนะ', '2026-11-25 14:20:00'),
(2, 1, 'แผนผังการทำงานระบบ.docx', 'uploads/projects/1/doc2_v1.docx', 860160, 2, 'ส่งร่างแรก', '2026-11-29 16:45:00');

-- 3.7 ความคิดเห็นและข้อเสนอแนะ
INSERT INTO `comments` (`project_id`, `task_id`, `document_id`, `author_id`, `message`, `created_at`) VALUES
(1, NULL, 1, 4, 'วัตถุประสงค์ข้อ 2 ควรระบุตัวชี้วัดให้ชัดเจนขึ้น เช่น แจ้งเตือนภายในกี่วินาทีเมื่อความชื้นต่ำกว่าเกณฑ์', '2026-11-26 09:30:00'),
(1, NULL, 1, 1, 'รับทราบครับ กำลังปรับแก้เกณฑ์ความชื้นและระยะเวลาแจ้งเตือนในฉบับถัดไป', '2026-11-26 13:15:00');

-- 3.8 การแจ้งเตือน
INSERT INTO `notifications` (`user_id`, `type`, `title`, `detail`, `project_id`, `task_id`, `is_read`, `created_at`) VALUES
(1, 'due_soon', 'งานใกล้ครบกำหนดส่ง', 'ออกแบบโครงสร้างฐานข้อมูลและหน้าจอระบบ (กำหนดส่ง 2026-12-05)', 1, 1, 0, '2026-12-03 08:00:00'),
(1, 'overdue', 'งานเลยกำหนดส่ง', 'จัดทำรายงานบทที่ 2 เอกสารและงานวิจัยที่เกี่ยวข้อง (กำหนดส่ง 2026-12-01)', 1, 2, 0, '2026-12-02 08:00:00'),
(1, 'new_comment', 'ข้อเสนอแนะใหม่จากครูที่ปรึกษา', 'อ.สมชาย วิชาการ แสดงความคิดเห็นต่อ รายงานบทที่ 1', 1, NULL, 1, '2026-11-26 09:30:00'),
(4, 'overdue', 'กลุ่มที่มีงานเลยกำหนด', 'กลุ่ม EcoVision (ม.6/2): เก็บภาพตัวอย่างขวดพลาสติก 200 ภาพ (กำหนดส่ง 2026-11-30)', 3, 4, 0, '2026-12-01 08:00:00');
