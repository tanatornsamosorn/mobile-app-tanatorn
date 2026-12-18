<?php
/**
 * PHP Form Handler สำหรับรับ ตรวจสอบ และบันทึกข้อมูลโครงงานลง MySQL/MariaDB ด้วย PDO
 * ไฟล์นี้ทำหน้าที่:
 * 1. รับข้อมูลที่ส่งมาจากฟอร์มด้วยเมธอด POST
 * 2. ตรวจสอบความถูกต้องของข้อมูล (Server-side Validation)
 * 3. ตรวจสอบครูที่ปรึกษาและบันทึกข้อมูลด้วย Prepared Statements (ป้องกัน SQL Injection)
 * 4. ป้องกันการโจมตีแบบ XSS ด้วย escapeHtml() (htmlspecialchars)
 */

declare(strict_types=1);

header('Content-Type: text/html; charset=UTF-8');
date_default_timezone_set('Asia/Bangkok');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/helpers.php';

// 1. ตรวจสอบว่าผู้ใช้เข้าหน้านี้ผ่านการส่งฟอร์มแบบ POST หรือไม่
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Location: project-form.php');
    exit;
}

// 2. รับค่าจาก $_POST และตัดช่องว่างหน้า-หลังด้วย trim()
$data = [
    'title'       => trim((string) ($_POST['title'] ?? '')),
    'groupName'   => trim((string) ($_POST['groupName'] ?? '')),
    'rationale'   => trim((string) ($_POST['rationale'] ?? '')),
    'objectives'  => trim((string) ($_POST['objectives'] ?? '')),
    'description' => trim((string) ($_POST['description'] ?? '')),
    'advisorId'   => trim((string) ($_POST['advisorId'] ?? '')),
];

// ถ้าไม่ได้กรอกชื่อกลุ่ม ให้ใช้ค่าเริ่มต้นเหมือนใน schema.sql และ JavaScript เดิม
if ($data['groupName'] === '') {
    $data['groupName'] = 'กลุ่มโครงงานใหม่';
}

// 3. ตรวจสอบความถูกต้องของข้อมูล (Server-side Validation)
$errors = [];

$titleLen = mb_strlen($data['title'], 'UTF-8');
if ($titleLen < 3 || $titleLen > 255) {
    $errors['title'] = 'กรุณาระบุชื่อโครงงาน (3 ถึง 255 ตัวอักษร)';
}

if (mb_strlen($data['groupName'], 'UTF-8') > 150) {
    $errors['groupName'] = 'ชื่อกลุ่มต้องมีความยาวไม่เกิน 150 ตัวอักษร';
}

if (mb_strlen($data['rationale'], 'UTF-8') < 5) {
    $errors['rationale'] = 'กรุณาระบุหลักการและเหตุผล (อย่างน้อย 5 ตัวอักษร)';
}

if ($data['advisorId'] === '' || !ctype_digit($data['advisorId']) || (int) $data['advisorId'] <= 0) {
    $errors['advisorId'] = 'กรุณาเลือกครูที่ปรึกษาให้ถูกต้อง';
}

$advisorName  = '-';
$newProjectId = null;
$academicYear = '2569';

// 4. ตรวจสอบครูที่ปรึกษาในฐานข้อมูล และบันทึกข้อมูลด้วย Prepared Statements
if (empty($errors)) {
    try {
        $pdo = getDbConnection();

        // ตรวจสอบว่า advisor_id มีอยู่จริงและเป็นครูที่ปรึกษาที่ใช้งานอยู่
        $stmtAdvisor = $pdo->prepare(
            "SELECT id, full_name
             FROM users
             WHERE id = :id AND role = :role AND status = :status
             LIMIT 1"
        );
        $stmtAdvisor->execute([
            ':id'     => (int) $data['advisorId'],
            ':role'   => 'advisor',
            ':status' => 'active',
        ]);
        $advisorRow = $stmtAdvisor->fetch();

        if (!$advisorRow) {
            $errors['advisorId'] = 'ไม่พบข้อมูลครูที่ปรึกษาที่เลือกในระบบ หรือบัญชีถูกระงับ';
        } else {
            $advisorName  = (string) $advisorRow['full_name'];
            $academicYear = fetchAcademicYear($pdo);

            $insertSql = "INSERT INTO projects (
                              title,
                              group_name,
                              rationale,
                              objectives,
                              description,
                              advisor_id,
                              created_by,
                              status,
                              progress,
                              academic_year
                          ) VALUES (
                              :title,
                              :group_name,
                              :rationale,
                              :objectives,
                              :description,
                              :advisor_id,
                              NULL,
                              'not_started',
                              0,
                              :academic_year
                          )";

            $stmtInsert = $pdo->prepare($insertSql);
            $stmtInsert->execute([
                ':title'         => $data['title'],
                ':group_name'    => $data['groupName'],
                ':rationale'     => $data['rationale'],
                ':objectives'    => $data['objectives'] !== '' ? $data['objectives'] : null,
                ':description'   => $data['description'] !== '' ? $data['description'] : null,
                ':advisor_id'    => (int) $data['advisorId'],
                ':academic_year' => $academicYear,
            ]);

            $newProjectId = (int) $pdo->lastInsertId();
        }
    } catch (PDOException $e) {
        $errors['database'] = 'เกิดข้อผิดพลาดในการบันทึกข้อมูลลงฐานข้อมูล กรุณาลองใหม่อีกครั้ง';
    }
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>ผลการบันทึกข้อมูลโครงงาน | ระบบติดตามโครงงานนักเรียน</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&family=Orbitron:wght@500;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="../css/variables.css">
  <link rel="stylesheet" href="../css/base.css">
  <link rel="stylesheet" href="../css/layout.css">
  <link rel="stylesheet" href="../css/components.css">
</head>
<body>
  <div class="cyber-bg-grid" aria-hidden="true"></div>
  <div class="cyber-scanline" aria-hidden="true"></div>

  <div class="prototype-banner" role="status">
    <span class="prototype-badge">PHP + MySQL (PDO)</span>
    <span class="prototype-text">ประมวลผลและบันทึกข้อมูลโครงงานผ่าน Prepared Statements</span>
  </div>

  <main class="main-content" style="max-width: 780px; margin: 1.5rem auto; padding: 0 1rem 3rem;">
    <div class="page-head">
      <h1 class="page-title">
        <?php echo empty($errors) ? 'บันทึกข้อมูลโครงงานลงฐานข้อมูลสำเร็จ' : 'พบข้อผิดพลาดในการบันทึกข้อมูล'; ?>
      </h1>
    </div>

    <div class="card">
      <?php if (!empty($errors)): ?>
        <!-- กรณีตรวจสอบข้อมูลไม่ผ่าน: แสดงรายการข้อผิดพลาด -->
        <div class="alert alert-danger mb-3" role="alert">
          <strong>กรุณาตรวจสอบข้อมูลต่อไปนี้:</strong>
          <ul style="margin: 0.5rem 0 0 1.25rem;">
            <?php foreach ($errors as $fieldError): ?>
              <li><?php echo escapeHtml($fieldError); ?></li>
            <?php endforeach; ?>
          </ul>
        </div>

        <div class="form-actions">
          <button type="button" class="btn btn-outline" onclick="history.back()">กลับไปแก้ไขฟอร์ม</button>
          <a href="project-form.php" class="btn btn-primary">กรอกฟอร์มใหม่</a>
        </div>

      <?php else: ?>
        <!-- กรณีบันทึกสำเร็จ: แสดงรายละเอียดข้อมูลที่บันทึกลงฐานข้อมูล -->
        <div class="alert alert-success mb-3" role="status">
          บันทึกโครงงานรหัส <strong>#<?php echo escapeHtml((string) $newProjectId); ?></strong> ลงฐานข้อมูลเรียบร้อยแล้ว
        </div>

        <div class="form-stack">
          <div>
            <div class="form-label">รหัสโครงงานในฐานข้อมูล</div>
            <div>#<?php echo escapeHtml((string) $newProjectId); ?></div>
          </div>

          <div>
            <div class="form-label">ชื่อโครงงาน</div>
            <div><?php echo escapeHtml($data['title']); ?></div>
          </div>

          <div>
            <div class="form-label">ชื่อกลุ่ม</div>
            <div><?php echo escapeHtml($data['groupName']); ?></div>
          </div>

          <div>
            <div class="form-label">หลักการและเหตุผล</div>
            <div style="white-space: pre-line;"><?php echo escapeHtml($data['rationale']); ?></div>
          </div>

          <div>
            <div class="form-label">วัตถุประสงค์</div>
            <div style="white-space: pre-line;">
              <?php echo $data['objectives'] !== '' ? escapeHtml($data['objectives']) : '-'; ?>
            </div>
          </div>

          <div>
            <div class="form-label">รายละเอียดโครงงาน</div>
            <div style="white-space: pre-line;">
              <?php echo $data['description'] !== '' ? escapeHtml($data['description']) : '-'; ?>
            </div>
          </div>

          <div>
            <div class="form-label">ครูที่ปรึกษา</div>
            <div><?php echo escapeHtml($advisorName); ?> (ID: <?php echo escapeHtml($data['advisorId']); ?>)</div>
          </div>

          <div>
            <div class="form-label">สถานะเริ่มต้น / ปีการศึกษา</div>
            <div>ยังไม่เริ่ม (0%) | ปีการศึกษา <?php echo escapeHtml($academicYear); ?></div>
          </div>

          <div>
            <div class="form-label">เวลาที่บันทึก</div>
            <div><?php echo date('d/m/Y H:i:s'); ?></div>
          </div>
        </div>

        <div class="form-actions mt-4">
          <a href="projects.php?created=1" class="btn btn-primary">ดูรายการโครงงานทั้งหมด</a>
          <a href="project-form.php" class="btn btn-outline">สร้างโครงงานอื่นเพิ่มเติม</a>
        </div>
      <?php endif; ?>
    </div>
  </main>
</body>
</html>
