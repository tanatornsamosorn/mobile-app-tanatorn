<?php
/**
 * หน้ารายการโครงงานนักเรียน (ดึงข้อมูลจริงจากฐานข้อมูล MySQL/MariaDB ด้วย PDO)
 * - ใช้ Prepared Statements สำหรับการค้นหาและกรองข้อมูล (FR-10)
 * - รักษา UI เดิม (Cyberpunk HUD + Mobile-first) จาก CSS เดิมของโปรเจกต์
 * - ป้องกัน XSS ด้วย escapeHtml() ทุกจุดที่แสดงผลข้อมูล
 */

declare(strict_types=1);

header('Content-Type: text/html; charset=UTF-8');
date_default_timezone_set('Asia/Bangkok');

require_once __DIR__ . '/../config/database.php';
require_once __DIR__ . '/helpers.php';

// รับพารามิเตอร์การค้นหาและกรอง (GET)
$searchQuery   = trim((string) ($_GET['q'] ?? ''));
$statusFilter  = trim((string) ($_GET['status'] ?? 'all'));
$advisorFilter = trim((string) ($_GET['advisor'] ?? 'all'));
$createdSuccess = isset($_GET['created']) && $_GET['created'] === '1';

$allowedStatuses = ['all', 'not_started', 'in_progress', 'completed'];
if (!in_array($statusFilter, $allowedStatuses, true)) {
    $statusFilter = 'all';
}

$advisors = [];
$projects = [];
$dbError  = '';

try {
    $pdo = getDbConnection();
    $advisors = fetchActiveAdvisors($pdo);

    // สร้างเงื่อนไข WHERE แบบไดนามิกด้วย Prepared Statements (ไม่ต่อสตริงค่าจากผู้ใช้ลง SQL)
    $conditions = [];
    $params = [];

    if ($searchQuery !== '') {
        $conditions[] = '(p.title LIKE :q1 OR p.group_name LIKE :q2 OR u.full_name LIKE :q3)';
        $likeValue = '%' . $searchQuery . '%';
        $params[':q1'] = $likeValue;
        $params[':q2'] = $likeValue;
        $params[':q3'] = $likeValue;
    }

    if ($statusFilter !== 'all') {
        $conditions[] = 'p.status = :status';
        $params[':status'] = $statusFilter;
    }

    if ($advisorFilter !== 'all' && ctype_digit($advisorFilter)) {
        $conditions[] = 'p.advisor_id = :advisor_id';
        $params[':advisor_id'] = (int) $advisorFilter;
    } else {
        $advisorFilter = 'all';
    }

    $whereSql = $conditions ? ('WHERE ' . implode(' AND ', $conditions)) : '';

    $sql = "SELECT
                p.id,
                p.title,
                p.group_name,
                p.rationale,
                p.objectives,
                p.description,
                p.advisor_id,
                p.status,
                p.progress,
                p.academic_year,
                p.created_at,
                u.full_name AS advisor_name
            FROM projects p
            INNER JOIN users u ON p.advisor_id = u.id
            {$whereSql}
            ORDER BY p.created_at DESC, p.id DESC";

    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $projects = $stmt->fetchAll();
} catch (PDOException $e) {
    $dbError = 'ไม่สามารถเชื่อมต่อฐานข้อมูลหรือดึงรายการโครงงานได้ กรุณาตรวจสอบการตั้งค่าฐานข้อมูล MySQL ใน XAMPP';
}
?>
<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>รายการโครงงานนักเรียน | ระบบติดตามโครงงานนักเรียน</title>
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
    <span class="prototype-text">แสดงข้อมูลโครงงานจริงจากฐานข้อมูล student_project_tracking</span>
  </div>

  <main class="main-content" style="max-width: 1080px; margin: 1.5rem auto; padding: 0 1rem 3rem;">
    <section aria-labelledby="projects-heading">
      <div class="page-head">
        <div>
          <h1 id="projects-heading" class="page-title">รายการโครงงานนักเรียน</h1>
          <p class="text-xs text-muted">พบทั้งหมด <?php echo count($projects); ?> โครงงาน</p>
        </div>
        <div class="form-actions" style="margin-top: 0;">
          <a href="../index.html" class="btn btn-outline btn-sm">หน้าต้นแบบ JS</a>
          <a href="project-form.php" class="btn btn-primary btn-sm">+ สร้างโครงงานใหม่</a>
        </div>
      </div>

      <?php if ($createdSuccess): ?>
        <div class="alert alert-success mb-3" role="status">
          บันทึกข้อมูลโครงงานใหม่ลงฐานข้อมูลเรียบร้อยแล้ว
        </div>
      <?php endif; ?>

      <?php if ($dbError !== ''): ?>
        <div class="alert alert-danger mb-3" role="alert">
          <?php echo escapeHtml($dbError); ?>
        </div>
      <?php endif; ?>

      <!-- แถบค้นหาและกรองข้อมูล (FR-10) -->
      <form method="GET" action="projects.php" class="filter-bar">
        <div class="search-input-wrap">
          <input
            id="filter-project-search"
            name="q"
            type="search"
            class="form-control"
            placeholder="ค้นหาชื่อโครงงาน กลุ่ม หรือครูที่ปรึกษา..."
            value="<?php echo escapeHtml($searchQuery); ?>"
          >
        </div>
        <div class="filter-row">
          <select id="filter-project-status" name="status" class="form-control" aria-label="กรองสถานะโครงงาน">
            <option value="all" <?php echo $statusFilter === 'all' ? 'selected' : ''; ?>>ทุกสถานะ</option>
            <option value="not_started" <?php echo $statusFilter === 'not_started' ? 'selected' : ''; ?>>ยังไม่เริ่ม</option>
            <option value="in_progress" <?php echo $statusFilter === 'in_progress' ? 'selected' : ''; ?>>กำลังดำเนินการ</option>
            <option value="completed" <?php echo $statusFilter === 'completed' ? 'selected' : ''; ?>>เสร็จสิ้น</option>
          </select>

          <select id="filter-project-advisor" name="advisor" class="form-control" aria-label="กรองครูที่ปรึกษา">
            <option value="all" <?php echo $advisorFilter === 'all' ? 'selected' : ''; ?>>ครูที่ปรึกษาทั้งหมด</option>
            <?php foreach ($advisors as $advisor): ?>
              <?php $advIdStr = (string) $advisor['id']; ?>
              <option value="<?php echo escapeHtml($advIdStr); ?>" <?php echo $advisorFilter === $advIdStr ? 'selected' : ''; ?>>
                <?php echo escapeHtml($advisor['full_name']); ?>
              </option>
            <?php endforeach; ?>
          </select>

          <button type="submit" class="btn btn-soft btn-sm">ค้นหา / กรอง</button>
          <?php if ($searchQuery !== '' || $statusFilter !== 'all' || $advisorFilter !== 'all'): ?>
            <a href="projects.php" class="btn btn-outline btn-sm">ล้างตัวกรอง</a>
          <?php endif; ?>
        </div>
      </form>

      <?php if ($dbError === '' && empty($projects)): ?>
        <div class="empty-state">
          <p class="text-muted mb-3">ยังไม่มีโครงงานที่ตรงกับเงื่อนไข</p>
          <a href="project-form.php" class="btn btn-primary btn-sm">+ สร้างโครงงานใหม่</a>
        </div>
      <?php elseif (!empty($projects)): ?>
        <div class="grid-cards">
          <?php foreach ($projects as $project): ?>
            <?php
              $badge = getProjectStatusBadge((string) $project['status']);
              $progress = max(0, min(100, (int) $project['progress']));
              $completeCls = $progress === 100 ? 'complete' : '';
            ?>
            <article class="card">
              <div class="card-header">
                <h2 class="card-title"><?php echo escapeHtml($project['title']); ?></h2>
                <span class="badge <?php echo escapeHtml($badge['class']); ?>">
                  <span aria-hidden="true"><?php echo $badge['icon']; ?></span>
                  <?php echo escapeHtml($badge['label']); ?>
                </span>
              </div>

              <p class="text-xs text-muted">กลุ่ม: <?php echo escapeHtml($project['group_name']); ?></p>
              <p class="text-xs text-muted mb-2">ครูที่ปรึกษา: <?php echo escapeHtml($project['advisor_name']); ?></p>

              <p class="text-sm mb-3" style="white-space: pre-line;">
                <?php echo escapeHtml($project['rationale']); ?>
              </p>

              <div class="progress-wrap">
                <div class="progress-meta">
                  <span>ความคืบหน้า (ปีการศึกษา <?php echo escapeHtml($project['academic_year']); ?>)</span>
                  <strong><?php echo $progress; ?>%</strong>
                </div>
                <div class="progress-track" role="progressbar" aria-valuenow="<?php echo $progress; ?>" aria-valuemin="0" aria-valuemax="100">
                  <div class="progress-fill <?php echo $completeCls; ?>" style="width: <?php echo $progress; ?>%"></div>
                </div>
              </div>
            </article>
          <?php endforeach; ?>
        </div>
      <?php endif; ?>
    </section>
  </main>
</body>
</html>
