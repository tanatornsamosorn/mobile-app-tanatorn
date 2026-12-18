<?php
/**
 * หน้าฟอร์มสร้างโครงงาน (เวอร์ชัน PHP เชื่อมต่อฐานข้อมูล MySQL/MariaDB ด้วย PDO)
 * ดึงรายชื่อครูที่ปรึกษาจริงจากตาราง users และส่งข้อมูลด้วย method="POST" ไปยัง project-handler.php
 */

declare(strict_types=1);

header('Content-Type: text/html; charset=UTF-8');
date_default_timezone_set('Asia/Bangkok');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/helpers.php';

$advisors = [];
$dbError  = '';

try {
    $pdo = getDbConnection();
    $advisors = fetchActiveAdvisors($pdo);
} catch (PDOException $e) {
    $dbError = 'ไม่สามารถเชื่อมต่อฐานข้อมูลเพื่อโหลดรายชื่อครูที่ปรึกษาได้';
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>สร้างโครงงานใหม่ | ระบบติดตามโครงงานนักเรียน</title>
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
    <span class="prototype-text">หน้านี้ดึงรายชื่อครูที่ปรึกษาจากฐานข้อมูลจริง และบันทึกข้อมูลผ่าน php/project-handler.php</span>
  </div>

  <main class="main-content" style="max-width: 780px; margin: 1.5rem auto; padding: 0 1rem 3rem;">
    <div class="page-head">
      <h1 class="page-title">สร้างโครงงานใหม่</h1>
      <a href="projects.php" class="btn btn-outline btn-sm">ดูรายการโครงงาน</a>
    </div>

    <?php if ($dbError !== ''): ?>
      <div class="alert alert-danger mb-3" role="alert">
        <?php echo escapeHtml($dbError); ?>
      </div>
    <?php endif; ?>

    <div class="card">
      <!-- กำหนด action ไปยังไฟล์ PHP และใช้ method="POST" -->
      <form action="project-handler.php" method="POST" class="form-stack">
        <div class="form-group">
          <label class="form-label" for="prj-title">ชื่อโครงงาน <span class="required-mark">*</span></label>
          <input id="prj-title" name="title" type="text" class="form-control" placeholder="ระบุชื่อโครงงาน (อย่างน้อย 3 ตัวอักษร)" required minlength="3" maxlength="255">
        </div>

        <div class="form-group">
          <label class="form-label" for="prj-group">ชื่อกลุ่ม</label>
          <input id="prj-group" name="groupName" type="text" class="form-control" placeholder="เช่น กลุ่มนวัตกรรม ม.6/1" maxlength="150">
        </div>

        <div class="form-group">
          <label class="form-label" for="prj-rationale">หลักการและเหตุผล <span class="required-mark">*</span></label>
          <textarea id="prj-rationale" name="rationale" class="form-control" placeholder="อธิบายที่มาและความสำคัญของโครงงาน (อย่างน้อย 5 ตัวอักษร)" required minlength="5"></textarea>
        </div>

        <div class="form-group">
          <label class="form-label" for="prj-objectives">วัตถุประสงค์</label>
          <textarea id="prj-objectives" name="objectives" class="form-control" placeholder="ระบุวัตถุประสงค์เป็นข้อๆ"></textarea>
        </div>

        <div class="form-group">
          <label class="form-label" for="prj-desc">รายละเอียดโครงงาน</label>
          <textarea id="prj-desc" name="description" class="form-control" placeholder="รายละเอียดเพิ่มเติม"></textarea>
        </div>

        <div class="form-group">
          <label class="form-label" for="prj-advisor">ครูที่ปรึกษา <span class="required-mark">*</span></label>
          <select id="prj-advisor" name="advisorId" class="form-control" required>
            <option value="">-- เลือกครูที่ปรึกษา --</option>
            <?php foreach ($advisors as $advisor): ?>
              <option value="<?php echo escapeHtml((string) $advisor['id']); ?>">
                <?php
                  $label = $advisor['full_name'];
                  if (!empty($advisor['department_or_room'])) {
                      $label .= ' (' . $advisor['department_or_room'] . ')';
                  }
                  echo escapeHtml($label);
                ?>
              </option>
            <?php endforeach; ?>
          </select>
        </div>

        <div class="form-actions">
          <a href="projects.php" class="btn btn-outline">กลับหน้ารายการโครงงาน</a>
          <button type="submit" class="btn btn-primary" <?php echo $dbError !== '' ? 'disabled' : ''; ?>>บันทึกข้อมูลโครงงาน</button>
        </div>
      </form>
    </div>
  </main>
</body>
</html>
