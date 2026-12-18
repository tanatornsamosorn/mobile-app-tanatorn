<?php
/**
 * ตัวอย่างไฟล์ตั้งค่าฐานข้อมูลสำหรับ Local / Production
 * คัดลอกไฟล์นี้เป็น config/database.local.php แล้วใส่ค่าจริงของเครื่องคุณ
 * (ห้าม Commit ไฟล์ database.local.php หรือรหัสผ่านจริงขึ้น Git)
 */
return [
    'host'    => '127.0.0.1',
    'port'    => '3306',
    'dbname'  => 'student_project_tracking',
    'charset' => 'utf8mb4',
    'user'    => 'root',
    'pass'    => '',
];
