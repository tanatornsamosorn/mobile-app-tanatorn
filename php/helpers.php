<?php
/**
 * ฟังก์ชันช่วยเหลือกลางสำหรับฝั่ง PHP
 * - ป้องกัน XSS ด้วย escapeHtml()
 * - แปลงสถานะโครงงานจาก ENUM ในฐานข้อมูลเป็นข้อความภาษาไทยและคลาส Badge เดิม
 * - ดึงรายชื่อครูที่ปรึกษาที่ใช้งานอยู่ด้วย Prepared Statements
 */

declare(strict_types=1);

/**
 * แปลงอักขระพิเศษใน HTML เพื่อป้องกัน XSS
 */
function escapeHtml(?string $text): string
{
    return htmlspecialchars((string) ($text ?? ''), ENT_QUOTES, 'UTF-8');
}

/**
 * คืนค่าข้อมูล Badge (ข้อความภาษาไทย, CSS class, ไอคอน) ตามสถานะในฐานข้อมูล
 *
 * @return array{label: string, class: string, icon: string}
 */
function getProjectStatusBadge(string $status): array
{
    $map = [
        'not_started' => [
            'label' => 'ยังไม่เริ่ม',
            'class' => 'badge-neutral',
            'icon'  => '&#9675;',
        ],
        'in_progress' => [
            'label' => 'กำลังดำเนินการ',
            'class' => 'badge-info',
            'icon'  => '&#9679;',
        ],
        'completed' => [
            'label' => 'เสร็จสิ้น',
            'class' => 'badge-success',
            'icon'  => '&#10003;',
        ],
    ];

    return $map[$status] ?? [
        'label' => $status,
        'class' => 'badge-neutral',
        'icon'  => '&#8226;',
    ];
}

/**
 * ดึงรายชื่อครูที่ปรึกษาที่เปิดใช้งานอยู่จากตาราง users
 *
 * @return array<int, array{id: int, full_name: string, department_or_room: ?string}>
 */
function fetchActiveAdvisors(PDO $pdo): array
{
    $sql = "SELECT id, full_name, department_or_room
            FROM users
            WHERE role = :role AND status = :status
            ORDER BY full_name ASC";
    $stmt = $pdo->prepare($sql);
    $stmt->execute([
        ':role'   => 'advisor',
        ':status' => 'active',
    ]);

    return $stmt->fetchAll();
}

/**
 * ดึงค่าปีการศึกษาปัจจุบันจากตาราง system_settings
 */
function fetchAcademicYear(PDO $pdo): string
{
    $stmt = $pdo->prepare("SELECT setting_value FROM system_settings WHERE setting_key = :key LIMIT 1");
    $stmt->execute([':key' => 'academic_year']);
    $value = $stmt->fetchColumn();

    return is_string($value) && $value !== '' ? $value : '2569';
}
