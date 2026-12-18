<?php
/**
 * ไฟล์ตั้งค่าและเชื่อมต่อฐานข้อมูล MySQL/MariaDB ด้วย PDO (Vanilla PHP)
 * ลำดับการอ่านค่า:
 *   1. config/database.local.php (ถ้ามี - ไม่อยู่ใน Git)
 *   2. Environment Variables (DB_HOST, DB_PORT, DB_NAME, DB_USER, DB_PASS, DB_CHARSET)
 *   3. ค่าเริ่มต้นสำหรับ XAMPP Local Development (ไม่มีรหัสผ่านลับ)
 */

declare(strict_types=1);

/**
 * สร้างและคืนค่า PDO instance สำหรับเชื่อมต่อฐานข้อมูล
 *
 * @throws PDOException เมื่อเชื่อมต่อฐานข้อมูลไม่สำเร็จ
 */
function getDbConnection(): PDO
{
    static $pdo = null;
    if ($pdo instanceof PDO) {
        return $pdo;
    }

    $localConfigPath = __DIR__ . '/database.local.php';
    $localConfig = is_file($localConfigPath) ? require $localConfigPath : [];
    if (!is_array($localConfig)) {
        $localConfig = [];
    }

    $host    = (string) ($localConfig['host']    ?? (getenv('DB_HOST') ?: '127.0.0.1'));
    $port    = (string) ($localConfig['port']    ?? (getenv('DB_PORT') ?: '3306'));
    $dbname  = (string) ($localConfig['dbname']  ?? (getenv('DB_NAME') ?: 'student_project_tracking'));
    $charset = (string) ($localConfig['charset'] ?? (getenv('DB_CHARSET') ?: 'utf8mb4'));
    $user    = (string) ($localConfig['user']    ?? (getenv('DB_USER') ?: 'root'));
    $pass    = (string) ($localConfig['pass']    ?? (getenv('DB_PASS') !== false ? getenv('DB_PASS') : ''));

    $dsn = sprintf(
        'mysql:host=%s;port=%s;dbname=%s;charset=%s',
        $host,
        $port,
        $dbname,
        $charset
    );

    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];

    $pdo = new PDO($dsn, $user, $pass, $options);
    $pdo->exec("SET time_zone = '+07:00'");

    return $pdo;
}
