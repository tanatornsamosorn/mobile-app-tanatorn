/**
 * ฟังก์ชันสร้าง HTML สำหรับทุกหน้าจอตาม Wireframe ใน Design.md
 */
window.AppViews = {
  escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  renderStatusBadge(status) {
    const map = {
      'ยังไม่เริ่ม': { cls: 'badge-neutral', icon: '&#9675;' },
      'กำลังดำเนินการ': { cls: 'badge-info', icon: '&#9679;' },
      'เสร็จสิ้น': { cls: 'badge-success', icon: '&#10003;' },
      'ใกล้ครบกำหนด': { cls: 'badge-warning', icon: '&#9888;' },
      'เลยกำหนด': { cls: 'badge-danger', icon: '&#33;' },
      'ข้อเสนอแนะใหม่': { cls: 'badge-info', icon: '&#128172;' },
      'ใช้งานอยู่': { cls: 'badge-success', icon: '&#10003;' },
      'ระงับชั่วคราว': { cls: 'badge-danger', icon: '&#10005;' }
    };
    const cfg = map[status] || { cls: 'badge-neutral', icon: '&#8226;' };
    return `<span class="badge ${cfg.cls}"><span aria-hidden="true">${cfg.icon}</span> ${this.escapeHtml(status)}</span>`;
  },

  renderProgressBar(progress) {
    const pct = Math.max(0, Math.min(100, Number(progress || 0)));
    const completeCls = pct === 100 ? 'complete' : '';
    return `
      <div class="progress-wrap">
        <div class="progress-meta">
          <span>ความคืบหน้า</span>
          <strong>${pct}%</strong>
        </div>
        <div class="progress-track" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill ${completeCls}" style="width: ${pct}%"></div>
        </div>
      </div>
    `;
  },

  /* 4.2 หน้าจอเข้าสู่ระบบ */
  renderLogin(store) {
    const err = store.state.formErrors || {};
    const draft = store.state.formDraft || { email: '', password: '' };
    return `
      <section class="login-wrap" aria-labelledby="login-heading">
        <div class="login-hero">
          <div class="login-logo" aria-hidden="true">SP</div>
          <h1 id="login-heading" class="page-title">ระบบติดตามโครงงานนักเรียน</h1>
          <p class="text-sm text-muted mt-2">Student Project Tracking System</p>
        </div>

        <div class="card">
          ${err.general ? `<div class="alert alert-danger mb-3" role="alert">${this.escapeHtml(err.general)}</div>` : ''}
          <form id="login-form" class="form-stack" novalidate>
            <div class="form-group">
              <label class="form-label" for="login-email">อีเมล / ชื่อบัญชี <span class="required-mark">*</span></label>
              <input id="login-email" name="email" type="email" class="form-control ${err.email ? 'is-invalid' : ''}"
                     placeholder="เช่น tanatorn@school.ac.th" value="${this.escapeHtml(draft.email)}" autocomplete="username">
              ${err.email ? `<span class="form-error">${this.escapeHtml(err.email)}</span>` : ''}
            </div>

            <div class="form-group">
              <label class="form-label" for="login-password">รหัสผ่าน <span class="required-mark">*</span></label>
              <input id="login-password" name="password" type="password" class="form-control ${err.password ? 'is-invalid' : ''}"
                     placeholder="กรอกรหัสผ่าน (รหัสทดลอง: demo)" value="${this.escapeHtml(draft.password)}" autocomplete="current-password">
              ${err.password ? `<span class="form-error">${this.escapeHtml(err.password)}</span>` : ''}
            </div>

            <button type="submit" class="btn btn-primary btn-block">เข้าสู่ระบบ</button>
          </form>

          <p class="text-xs text-muted mt-3" style="text-align:center;">
            ติดต่อผู้ดูแลระบบหากเข้าใช้งานไม่ได้ หรือยังไม่มีบัญชีจากสถานศึกษา
          </p>

          <div class="demo-accounts-box">
            <div class="text-xs" style="font-weight:700;">บัญชีจำลองสำหรับทดสอบตามบทบาท (รหัสผ่าน: <code>demo</code>)</div>
            <div class="demo-btn-grid">
              <button type="button" class="btn btn-outline btn-sm" data-demo-login="tanatorn@school.ac.th">
                เข้าสู่ระบบเป็น: นักเรียน (นายธนธรณ์ สโมสร)
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-demo-login="somchai.t@school.ac.th">
                เข้าสู่ระบบเป็น: ครูที่ปรึกษา (อ.สมชาย วิชาการ)
              </button>
              <button type="button" class="btn btn-outline btn-sm" data-demo-login="admin@school.ac.th">
                เข้าสู่ระบบเป็น: ผู้ดูแลระบบ (Admin)
              </button>
            </div>
          </div>
        </div>
      </section>
    `;
  },

  /* 4.3 แดชบอร์ดนักเรียน */
  renderStudentDashboard(store) {
    const user = store.state.currentUser;
    const projects = store.getProjectsForCurrentUser();
    const total = projects.length;
    const doing = projects.filter(p => p.status === 'กำลังดำเนินการ').length;
    const done = projects.filter(p => p.status === 'เสร็จสิ้น').length;
    const dueSoon = store.getDueSoonTasksForCurrentUser();

    return `
      <section aria-labelledby="dash-title">
        <div class="page-head">
          <div>
            <h2 id="dash-title" class="page-title">สวัสดี, ${this.escapeHtml(user.name)}</h2>
            <p class="text-sm text-muted">ภาพรวมโครงงานและงานที่ต้องติดตาม</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-nav="project-form">+ สร้างโครงงาน</button>
        </div>

        <div class="grid-stats mb-4">
          <div class="stat-card">
            <div class="stat-value">${total}</div>
            <div class="stat-label">ทั้งหมด</div>
          </div>
          <div class="stat-card">
            <div class="stat-value warning">${doing}</div>
            <div class="stat-label">กำลังทำ</div>
          </div>
          <div class="stat-card">
            <div class="stat-value success">${done}</div>
            <div class="stat-label">เสร็จแล้ว</div>
          </div>
        </div>

        <div class="card mb-4">
          <div class="card-header">
            <h3 class="card-title">งานใกล้ครบกำหนด / เลยกำหนด</h3>
            <button type="button" class="btn btn-outline btn-sm" data-nav="notifications">ดูแจ้งเตือน</button>
          </div>
          ${dueSoon.length === 0 ? `
            <p class="text-sm text-muted">ไม่มีงานที่ใกล้ครบกำหนดในช่วง ${store.data.systemConfig.notifyDaysBefore} วันนี้</p>
          ` : `
            <div class="list-stack">
              ${dueSoon.map(t => {
                const diff = store.getDayDiff(store.data.currentDate, t.dueDate);
                const badgeType = diff < 0 ? 'เลยกำหนด' : 'ใกล้ครบกำหนด';
                return `
                  <div class="list-item">
                    <div>
                      <div style="font-weight:600;" class="text-sm">${this.escapeHtml(t.title)}</div>
                      <div class="text-xs text-muted">กำหนดส่ง: ${this.escapeHtml(t.dueDate)}</div>
                    </div>
                    <div style="display:flex; align-items:center; gap:0.5rem;">
                      ${this.renderStatusBadge(badgeType)}
                      <button type="button" class="btn btn-soft btn-sm" data-open-task="${t.projectId}:${t.id}">อัปเดต</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          `}
        </div>

        <div class="page-head">
          <h3 class="card-title">โครงงานของฉัน</h3>
          <button type="button" class="btn btn-outline btn-sm" data-nav="projects">ดูทั้งหมด</button>
        </div>
        ${this.renderProjectCardsGrid(store, projects)}
      </section>
    `;
  },

  /* 4.13 แดชบอร์ดครูที่ปรึกษา */
  renderAdvisorDashboard(store) {
    const user = store.state.currentUser;
    const projects = store.getProjectsForCurrentUser();
    const doing = projects.filter(p => p.status === 'กำลังดำเนินการ').length;
    const delayedProjects = projects.filter(p =>
      store.getTasksByProject(p.id).some(t => t.status !== 'เสร็จสิ้น' && t.dueDate < store.data.currentDate)
    );

    return `
      <section aria-labelledby="adv-dash-title">
        <div class="page-head">
          <div>
            <h2 id="adv-dash-title" class="page-title">แดชบอร์ดครูที่ปรึกษา</h2>
            <p class="text-sm text-muted">${this.escapeHtml(user.name)} (${this.escapeHtml(user.room)})</p>
          </div>
          <button type="button" class="btn btn-primary btn-sm" data-nav="reports">ไปหน้ารายงาน</button>
        </div>

        <div class="grid-stats mb-4">
          <div class="stat-card">
            <div class="stat-value">${projects.length}</div>
            <div class="stat-label">โครงงานที่ดูแล</div>
          </div>
          <div class="stat-card">
            <div class="stat-value warning">${doing}</div>
            <div class="stat-label">กำลังดำเนินการ</div>
          </div>
          <div class="stat-card">
            <div class="stat-value danger">${delayedProjects.length}</div>
            <div class="stat-label">กลุ่มที่ล่าช้า</div>
          </div>
        </div>

        <div class="page-head">
          <h3 class="card-title">กลุ่มที่รับผิดชอบ</h3>
          <button type="button" class="btn btn-outline btn-sm" data-nav="projects">ค้นหา/กรอง</button>
        </div>
        ${this.renderProjectCardsGrid(store, projects, true)}
      </section>
    `;
  },

  /* 4.13 หน้ารายงานสรุป (ครูที่ปรึกษา / ผู้ดูแลระบบ) */
  renderAdvisorReports(store) {
    const projects = store.getProjectsForCurrentUser();
    const statusFilter = store.state.filters.projectStatus;
    const filtered = projects.filter(p => statusFilter === 'ทั้งหมด' || p.status === statusFilter);

    return `
      <section aria-labelledby="report-title">
        <div class="page-head">
          <h2 id="report-title" class="page-title">รายงานสรุปความคืบหน้าโครงงาน</h2>
          <select id="report-status-filter" class="form-control" style="width:auto;" aria-label="กรองสถานะรายงาน">
            <option value="ทั้งหมด" ${statusFilter === 'ทั้งหมด' ? 'selected' : ''}>สถานะ: ทั้งหมด</option>
            <option value="ยังไม่เริ่ม" ${statusFilter === 'ยังไม่เริ่ม' ? 'selected' : ''}>ยังไม่เริ่ม</option>
            <option value="กำลังดำเนินการ" ${statusFilter === 'กำลังดำเนินการ' ? 'selected' : ''}>กำลังดำเนินการ</option>
            <option value="เสร็จสิ้น" ${statusFilter === 'เสร็จสิ้น' ? 'selected' : ''}>เสร็จสิ้น</option>
          </select>
        </div>

        <div class="alert alert-info mb-4">
          <strong>ขอบเขตต้นแบบ:</strong> แสดงรายงานสรุปบนหน้าจอตามข้อมูลจำลอง (การส่งออก PDF/Excel ต้องรอเชื่อมต่อ Backend)
        </div>

        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>ชื่อโครงงาน</th>
                <th>กลุ่ม</th>
                <th>สถานะ</th>
                <th>ความคืบหน้า</th>
                <th>งานล่าช้า</th>
                <th>จัดการ</th>
              </tr>
            </thead>
            <tbody>
              ${filtered.map(p => {
                const tasks = store.getTasksByProject(p.id);
                const overdueCount = tasks.filter(t => t.status !== 'เสร็จสิ้น' && t.dueDate < store.data.currentDate).length;
                return `
                  <tr>
                    <td><strong>${this.escapeHtml(p.title)}</strong></td>
                    <td>${this.escapeHtml(p.groupName)}</td>
                    <td>${this.renderStatusBadge(p.status)}</td>
                    <td>${p.progress}%</td>
                    <td>${overdueCount > 0 ? `<span class="badge badge-danger">ล่าช้า ${overdueCount} งาน</span>` : 'ปกติ'}</td>
                    <td><button type="button" class="btn btn-soft btn-sm" data-open-project="${p.id}">เปิดดู</button></td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </section>
    `;
  },

  /* 4.14 หน้าผู้ดูแลระบบ */
  renderAdminDashboard(store) {
    const sec = store.state.adminSection;
    const search = store.state.filters.adminUserSearch.toLowerCase();
    const users = store.data.users.filter(u =>
      u.name.toLowerCase().includes(search) ||
      u.email.toLowerCase().includes(search) ||
      u.roleLabel.toLowerCase().includes(search)
    );
    const cfg = store.data.systemConfig;

    return `
      <section aria-labelledby="admin-title">
        <div class="page-head">
          <h2 id="admin-title" class="page-title">พื้นที่ผู้ดูแลระบบ</h2>
        </div>

        <div class="tabs-bar" role="tablist">
          <button type="button" class="tab-btn ${sec === 'users' ? 'active' : ''}" data-admin-sec="users">จัดการบัญชีผู้ใช้</button>
          <button type="button" class="tab-btn ${sec === 'roles' ? 'active' : ''}" data-admin-sec="roles">กำหนดบทบาทและสิทธิ์</button>
          <button type="button" class="tab-btn ${sec === 'config' ? 'active' : ''}" data-admin-sec="config">จัดการข้อมูลพื้นฐาน</button>
          <button type="button" class="tab-btn ${sec === 'audit' ? 'active' : ''}" data-admin-sec="audit">ตรวจสอบการใช้งาน</button>
        </div>

        ${sec === 'users' ? `
          <div class="filter-bar">
            <div class="search-input-wrap">
              <input id="admin-user-search" type="search" class="form-control" placeholder="ค้นหาผู้ใช้ตามชื่อ อีเมล หรือบทบาท..." value="${this.escapeHtml(store.state.filters.adminUserSearch)}">
            </div>
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>รหัส</th>
                  <th>ชื่อ-นามสกุล</th>
                  <th>บทบาท</th>
                  <th>สถานะ</th>
                  <th>จัดการ</th>
                </tr>
              </thead>
              <tbody>
                ${users.map(u => `
                  <tr>
                    <td>${this.escapeHtml(u.code)}</td>
                    <td>
                      <div><strong>${this.escapeHtml(u.name)}</strong></div>
                      <div class="text-xs text-muted">${this.escapeHtml(u.email)}</div>
                    </td>
                    <td>${this.escapeHtml(u.roleLabel)}</td>
                    <td>${this.renderStatusBadge(u.status)}</td>
                    <td>
                      <button type="button" class="btn btn-outline btn-sm" data-toggle-user-status="${u.id}">
                        ${u.status === 'ใช้งานอยู่' ? 'จำลองระงับ' : 'จำลองเปิดใช้'}
                      </button>
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        ` : ''}

        ${sec === 'roles' ? `
          <div class="card">
            <h3 class="card-title mb-3">ตารางสิทธิ์การใช้งานตามบทบาท (RBAC)</h3>
            <div class="table-wrap">
              <table class="data-table">
                <thead>
                  <tr>
                    <th>บทบาท</th>
                    <th>ขอบเขตการเข้าถึง</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td><strong>นักเรียน</strong></td><td>สร้าง/แก้ไขโครงงานของกลุ่มตนเอง จัดการสมาชิก วางแผนงาน อัปเดตความคืบหน้า ส่งเอกสาร</td></tr>
                  <tr><td><strong>ครูที่ปรึกษา</strong></td><td>ดูโครงงานที่รับผิดชอบ ตรวจสอบความคืบหน้า แสดงความคิดเห็น และดูรายงานสรุป</td></tr>
                  <tr><td><strong>ผู้ดูแลระบบ</strong></td><td>จัดการบัญชี กำหนดสิทธิ์ ข้อมูลพื้นฐาน และตรวจสอบการใช้งานระบบ</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}

        ${sec === 'config' ? `
          <div class="card">
            <h3 class="card-title mb-3">ตั้งค่าข้อมูลพื้นฐานและเงื่อนไขการอัปโหลด</h3>
            <form id="admin-config-form" class="form-stack">
              <div class="form-group">
                <label class="form-label" for="cfg-year">ปีการศึกษาปัจจุบัน</label>
                <input id="cfg-year" name="academicYear" class="form-control" value="${this.escapeHtml(cfg.academicYear)}">
              </div>
              <div class="form-group">
                <label class="form-label" for="cfg-maxsize">ขนาดไฟล์สูงสุด (MB)</label>
                <input id="cfg-maxsize" name="maxFileSizeMB" type="number" min="1" max="50" class="form-control" value="${cfg.maxFileSizeMB}">
              </div>
              <div class="form-group">
                <label class="form-label" for="cfg-notify">แจ้งเตือนล่วงหน้าก่อนกำหนดส่ง (วัน)</label>
                <input id="cfg-notify" name="notifyDaysBefore" type="number" min="1" max="14" class="form-control" value="${cfg.notifyDaysBefore}">
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary">ทดสอบอัปเดตค่า (โหมดจำลอง)</button>
              </div>
            </form>
          </div>
        ` : ''}

        ${sec === 'audit' ? `
          <div class="card">
            <h3 class="card-title mb-3">สรุปภาพรวมการใช้งานระบบ (Mock Summary)</h3>
            <div class="grid-stats">
              <div class="stat-card"><div class="stat-value">${store.data.users.length}</div><div class="stat-label">บัญชีทั้งหมด</div></div>
              <div class="stat-card"><div class="stat-value">${store.data.projects.length}</div><div class="stat-label">โครงงานทั้งหมด</div></div>
              <div class="stat-card"><div class="stat-value">${store.data.documents.length}</div><div class="stat-label">เอกสารที่ส่ง</div></div>
            </div>
          </div>
        ` : ''}
      </section>
    `;
  },

  /* 4.4 หน้ารายการโครงงาน + ค้นหา/กรอง (FR-10) */
  renderProjectsList(store) {
    const user = store.state.currentUser;
    const f = store.state.filters;
    const advisors = store.data.users.filter(u => u.role === 'advisor');
    const allAccessible = store.getProjectsForCurrentUser();

    const filtered = allAccessible.filter(p => {
      const advisor = store.getUserById(p.advisorId);
      const q = f.projectSearch.trim().toLowerCase();
      const matchQuery = !q ||
        p.title.toLowerCase().includes(q) ||
        p.groupName.toLowerCase().includes(q) ||
        (advisor && advisor.name.toLowerCase().includes(q));
      const matchStatus = f.projectStatus === 'ทั้งหมด' || p.status === f.projectStatus;
      const matchAdvisor = f.projectAdvisor === 'ทั้งหมด' || p.advisorId === f.projectAdvisor;
      return matchQuery && matchStatus && matchAdvisor;
    });

    return `
      <section aria-labelledby="projects-heading">
        <div class="page-head">
          <h2 id="projects-heading" class="page-title">${user.role === 'advisor' ? 'โครงงานที่รับผิดชอบ' : 'โครงงานของฉัน'}</h2>
          ${user.role === 'student' ? `<button type="button" class="btn btn-primary btn-sm" data-nav="project-form">+ สร้าง</button>` : ''}
        </div>

        <div class="filter-bar">
          <div class="search-input-wrap">
            <input id="filter-project-search" type="search" class="form-control" placeholder="ค้นหาชื่อโครงงาน กลุ่ม หรือครู..." value="${this.escapeHtml(f.projectSearch)}">
          </div>
          <div class="filter-row">
            <select id="filter-project-status" class="form-control" aria-label="กรองสถานะโครงงาน">
              <option value="ทั้งหมด" ${f.projectStatus === 'ทั้งหมด' ? 'selected' : ''}>ทุกสถานะ</option>
              <option value="ยังไม่เริ่ม" ${f.projectStatus === 'ยังไม่เริ่ม' ? 'selected' : ''}>ยังไม่เริ่ม</option>
              <option value="กำลังดำเนินการ" ${f.projectStatus === 'กำลังดำเนินการ' ? 'selected' : ''}>กำลังดำเนินการ</option>
              <option value="เสร็จสิ้น" ${f.projectStatus === 'เสร็จสิ้น' ? 'selected' : ''}>เสร็จสิ้น</option>
            </select>
            <select id="filter-project-advisor" class="form-control" aria-label="กรองครูที่ปรึกษา">
              <option value="ทั้งหมด" ${f.projectAdvisor === 'ทั้งหมด' ? 'selected' : ''}>ครูทั้งหมด</option>
              ${advisors.map(a => `<option value="${a.id}" ${f.projectAdvisor === a.id ? 'selected' : ''}>${this.escapeHtml(a.name)}</option>`).join('')}
            </select>
          </div>
        </div>

        ${this.renderProjectCardsGrid(store, filtered, user.role === 'advisor')}
      </section>
    `;
  },

  renderProjectCardsGrid(store, projects, showOverdue = false) {
    if (projects.length === 0) {
      return `
        <div class="empty-state">
          <p class="text-muted mb-3">ยังไม่มีโครงงานที่ตรงกับเงื่อนไข</p>
          ${store.state.currentUser.role === 'student' ? `<button type="button" class="btn btn-primary btn-sm" data-nav="project-form">+ สร้างโครงงานใหม่</button>` : ''}
        </div>
      `;
    }

    return `
      <div class="grid-cards">
        ${projects.map(p => {
          const advisor = store.getUserById(p.advisorId);
          const overdueCount = store.getTasksByProject(p.id).filter(t => t.status !== 'เสร็จสิ้น' && t.dueDate < store.data.currentDate).length;
          return `
            <article class="card">
              <div class="card-header">
                <h3 class="card-title">${this.escapeHtml(p.title)}</h3>
                ${this.renderStatusBadge(p.status)}
              </div>
              <p class="text-xs text-muted">กลุ่ม: ${this.escapeHtml(p.groupName)}</p>
              <p class="text-xs text-muted mb-2">ครูที่ปรึกษา: ${this.escapeHtml(advisor ? advisor.name : '-')}</p>
              ${showOverdue && overdueCount > 0 ? `<div class="mb-2">${this.renderStatusBadge('เลยกำหนด')} <span class="text-xs text-muted">(${overdueCount} งาน)</span></div>` : ''}
              ${this.renderProgressBar(p.progress)}
              <div class="mt-3">
                <button type="button" class="btn btn-soft btn-block btn-sm" data-open-project="${p.id}">
                  ${store.state.currentUser.role === 'advisor' ? 'ดูรายละเอียด / ให้ข้อเสนอแนะ' : 'ดูรายละเอียด'}
                </button>
              </div>
            </article>
          `;
        }).join('')}
      </div>
    `;
  },

  /* 4.5 หน้าสร้าง/แก้ไขโครงงาน */
  renderProjectForm(store) {
    const editing = store.state.editingProjectId ? store.data.projects.find(p => p.id === store.state.editingProjectId) : null;
    const advisors = store.data.users.filter(u => u.role === 'advisor');
    const err = store.state.formErrors || {};
    const draft = store.state.formDraft || editing || {
      title: '', groupName: '', rationale: '', objectives: '', description: '', advisorId: ''
    };

    return `
      <section aria-labelledby="prj-form-title">
        <div class="page-head">
          <h2 id="prj-form-title" class="page-title">${editing ? 'แก้ไขข้อมูลโครงงาน' : 'สร้างโครงงานใหม่'}</h2>
        </div>

        <div class="card">
          <form id="project-form" class="form-stack" novalidate>
            <div class="form-group">
              <label class="form-label" for="prj-title">ชื่อโครงงาน <span class="required-mark">*</span></label>
              <input id="prj-title" name="title" class="form-control ${err.title ? 'is-invalid' : ''}" value="${this.escapeHtml(draft.title)}" placeholder="ระบุชื่อโครงงาน">
              ${err.title ? `<span class="form-error">${this.escapeHtml(err.title)}</span>` : ''}
            </div>

            <div class="form-group">
              <label class="form-label" for="prj-group">ชื่อกลุ่ม</label>
              <input id="prj-group" name="groupName" class="form-control" value="${this.escapeHtml(draft.groupName || '')}" placeholder="เช่น กลุ่มนวัตกรรม ม.6/1">
            </div>

            <div class="form-group">
              <label class="form-label" for="prj-rationale">หลักการและเหตุผล <span class="required-mark">*</span></label>
              <textarea id="prj-rationale" name="rationale" class="form-control ${err.rationale ? 'is-invalid' : ''}" placeholder="อธิบายที่มาและความสำคัญของโครงงาน">${this.escapeHtml(draft.rationale)}</textarea>
              ${err.rationale ? `<span class="form-error">${this.escapeHtml(err.rationale)}</span>` : ''}
            </div>

            <div class="form-group">
              <label class="form-label" for="prj-objectives">วัตถุประสงค์</label>
              <textarea id="prj-objectives" name="objectives" class="form-control" placeholder="ระบุวัตถุประสงค์เป็นข้อๆ">${this.escapeHtml(draft.objectives || '')}</textarea>
            </div>

            <div class="form-group">
              <label class="form-label" for="prj-desc">รายละเอียดโครงงาน</label>
              <textarea id="prj-desc" name="description" class="form-control" placeholder="รายละเอียดเพิ่มเติม">${this.escapeHtml(draft.description || '')}</textarea>
            </div>

            <div class="form-group">
              <label class="form-label" for="prj-advisor">ครูที่ปรึกษา <span class="required-mark">*</span></label>
              <select id="prj-advisor" name="advisorId" class="form-control ${err.advisorId ? 'is-invalid' : ''}">
                <option value="">-- เลือกครูที่ปรึกษา --</option>
                ${advisors.map(a => `<option value="${a.id}" ${draft.advisorId === a.id ? 'selected' : ''}>${this.escapeHtml(a.name)}</option>`).join('')}
              </select>
              ${err.advisorId ? `<span class="form-error">${this.escapeHtml(err.advisorId)}</span>` : ''}
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-outline" id="btn-cancel-project-form">ยกเลิก</button>
              <button type="submit" class="btn btn-primary">ตรวจสอบและแสดงผล (โหมดจำลอง)</button>
            </div>
          </form>
        </div>
      </section>
    `;
  },

  /* 4.6 หน้ารายละเอียดโครงงาน + แท็บย่อย 5 แท็บ */
  renderProjectDetail(store) {
    const project = store.data.projects.find(p => p.id === store.state.selectedProjectId);
    if (!project || !store.canViewProject(project)) {
      return `
        <div class="alert alert-danger" role="alert">
          <strong>ไม่มีสิทธิ์เข้าถึง:</strong> ไม่พบโครงงาน หรือบัญชีของคุณไม่มีสิทธิ์ดูข้อมูลโครงงานนี้
        </div>
      `;
    }

    const advisor = store.getUserById(project.advisorId);
    const tab = store.state.projectTab;

    return `
      <section aria-labelledby="prj-detail-title">
        <div class="card mb-4">
          <div class="card-header">
            <div>
              <h2 id="prj-detail-title" class="page-title">${this.escapeHtml(project.title)}</h2>
              <p class="text-xs text-muted mt-2">กลุ่ม: ${this.escapeHtml(project.groupName)} | ครูที่ปรึกษา: ${this.escapeHtml(advisor ? advisor.name : '-')}</p>
            </div>
            ${this.renderStatusBadge(project.status)}
          </div>
          ${this.renderProgressBar(project.progress)}
        </div>

        <div class="tabs-bar" role="tablist">
          <button type="button" class="tab-btn ${tab === 'overview' ? 'active' : ''}" data-project-tab="overview">ภาพรวม</button>
          <button type="button" class="tab-btn ${tab === 'members' ? 'active' : ''}" data-project-tab="members">สมาชิก</button>
          <button type="button" class="tab-btn ${tab === 'tasks' ? 'active' : ''}" data-project-tab="tasks">แผนงาน</button>
          <button type="button" class="tab-btn ${tab === 'documents' ? 'active' : ''}" data-project-tab="documents">เอกสาร</button>
          <button type="button" class="tab-btn ${tab === 'comments' ? 'active' : ''}" data-project-tab="comments">ความคิดเห็น</button>
        </div>

        ${tab === 'overview' ? this.renderProjectOverviewTab(store, project) : ''}
        ${tab === 'members' ? this.renderProjectMembersTab(store, project) : ''}
        ${tab === 'tasks' ? this.renderProjectTasksTab(store, project) : ''}
        ${tab === 'documents' ? this.renderProjectDocumentsTab(store, project) : ''}
        ${tab === 'comments' ? this.renderProjectCommentsTab(store, project) : ''}
      </section>
    `;
  },

  renderProjectOverviewTab(store, project) {
    return `
      <div class="card form-stack">
        <div>
          <h3 class="card-title mb-2">หลักการและเหตุผล</h3>
          <p class="text-sm text-muted">${this.escapeHtml(project.rationale)}</p>
        </div>
        <div>
          <h3 class="card-title mb-2">วัตถุประสงค์</h3>
          <p class="text-sm text-muted" style="white-space:pre-line;">${this.escapeHtml(project.objectives || '-')}</p>
        </div>
        <div>
          <h3 class="card-title mb-2">รายละเอียด</h3>
          <p class="text-sm text-muted">${this.escapeHtml(project.description || '-')}</p>
        </div>
        ${store.canEditProject(project) ? `
          <div class="form-actions">
            <button type="button" class="btn btn-outline" data-edit-project="${project.id}">แก้ไขข้อมูลโครงงาน</button>
          </div>
        ` : ''}
      </div>
    `;
  },

  /* 4.7 หน้าสมาชิกและหน้าที่ */
  renderProjectMembersTab(store, project) {
    const canEdit = store.canEditProject(project);
    const tasks = store.getTasksByProject(project.id);
    const existingIds = project.members.map(m => m.userId);
    const availableStudents = store.data.users.filter(u => u.role === 'student' && !existingIds.includes(u.id));
    const err = store.state.formErrors || {};

    return `
      <div class="form-stack">
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">สมาชิกในกลุ่ม (${project.members.length} คน)</h3>
          </div>
          <div class="list-stack">
            ${project.members.map(m => {
              const stu = store.getUserById(m.userId);
              const assignedTasks = tasks.filter(t => t.assigneeId === m.userId);
              return `
                <div class="list-item">
                  <div>
                    <div style="font-weight:700;">${this.escapeHtml(stu ? stu.name : 'ไม่ทราบชื่อ')}</div>
                    <div class="text-xs text-muted">หน้าที่: ${this.escapeHtml(m.roleInGroup)}</div>
                    <div class="text-xs text-light">งานที่รับผิดชอบ: ${assignedTasks.length} รายการ</div>
                  </div>
                  ${canEdit ? `<button type="button" class="btn btn-outline btn-sm" data-edit-member-role="${m.userId}">แก้ไขหน้าที่</button>` : ''}
                </div>
              `;
            }).join('')}
          </div>
        </div>

        ${canEdit ? `
          <div class="card">
            <h3 class="card-title mb-3">+ เพิ่มสมาชิกในกลุ่ม</h3>
            ${availableStudents.length === 0 ? `<p class="text-sm text-muted">นักเรียนในระบบจำลองอยู่ในกลุ่มนี้ครบแล้ว</p>` : `
              <form id="add-member-form" class="form-stack" novalidate>
                <div class="form-group">
                  <label class="form-label" for="member-user-id">เลือกนักเรียน <span class="required-mark">*</span></label>
                  <select id="member-user-id" name="userId" class="form-control ${err.userId ? 'is-invalid' : ''}">
                    <option value="">-- เลือกนักเรียน --</option>
                    ${availableStudents.map(s => `<option value="${s.id}">${this.escapeHtml(s.name)} (${this.escapeHtml(s.room)})</option>`).join('')}
                  </select>
                  ${err.userId ? `<span class="form-error">${this.escapeHtml(err.userId)}</span>` : ''}
                </div>
                <div class="form-group">
                  <label class="form-label" for="member-role">หน้าที่ในกลุ่ม <span class="required-mark">*</span></label>
                  <input id="member-role" name="roleInGroup" class="form-control ${err.roleInGroup ? 'is-invalid' : ''}" placeholder="เช่น จัดทำเอกสาร / ทดสอบระบบ">
                  ${err.roleInGroup ? `<span class="form-error">${this.escapeHtml(err.roleInGroup)}</span>` : ''}
                </div>
                <div class="form-actions">
                  <button type="submit" class="btn btn-primary btn-sm">เพิ่มสมาชิก (โหมดจำลอง)</button>
                </div>
              </form>
            `}
          </div>
        ` : ''}
      </div>
    `;
  },

  /* 4.8 หน้าแผนงานและรายการงาน */
  renderProjectTasksTab(store, project) {
    const canEdit = store.canEditProject(project);
    const allTasks = store.getTasksByProject(project.id);
    const f = store.state.filters;

    const tasks = allTasks.filter(t => {
      const matchStatus = f.taskStatus === 'ทั้งหมด' || t.status === f.taskStatus;
      const matchAssignee = f.taskAssignee === 'ทั้งหมด' || t.assigneeId === f.taskAssignee;
      return matchStatus && matchAssignee;
    });

    return `
      <div>
        <div class="page-head">
          <h3 class="card-title">แผนงานและรายการงาน</h3>
          ${canEdit ? `<button type="button" class="btn btn-primary btn-sm" data-open-task="${project.id}:new">+ เพิ่มงาน</button>` : ''}
        </div>

        <div class="filter-row mb-3">
          <select id="filter-task-status" class="form-control" aria-label="กรองสถานะงาน">
            <option value="ทั้งหมด" ${f.taskStatus === 'ทั้งหมด' ? 'selected' : ''}>สถานะงาน: ทั้งหมด</option>
            <option value="ยังไม่เริ่ม" ${f.taskStatus === 'ยังไม่เริ่ม' ? 'selected' : ''}>ยังไม่เริ่ม</option>
            <option value="กำลังดำเนินการ" ${f.taskStatus === 'กำลังดำเนินการ' ? 'selected' : ''}>กำลังดำเนินการ</option>
            <option value="เสร็จสิ้น" ${f.taskStatus === 'เสร็จสิ้น' ? 'selected' : ''}>เสร็จสิ้น</option>
          </select>
          <select id="filter-task-assignee" class="form-control" aria-label="กรองผู้รับผิดชอบ">
            <option value="ทั้งหมด" ${f.taskAssignee === 'ทั้งหมด' ? 'selected' : ''}>ผู้รับผิดชอบ: ทั้งหมด</option>
            ${project.members.map(m => {
              const u = store.getUserById(m.userId);
              return `<option value="${m.userId}" ${f.taskAssignee === m.userId ? 'selected' : ''}>${this.escapeHtml(u ? u.name : m.userId)}</option>`;
            }).join('')}
          </select>
        </div>

        ${tasks.length === 0 ? `
          <div class="empty-state">
            <p class="text-muted">ยังไม่มีรายการงานในเงื่อนไขที่เลือก</p>
          </div>
        ` : `
          <div class="list-stack">
            ${tasks.map(t => {
              const assignee = store.getUserById(t.assigneeId);
              return `
                <article class="card">
                  <div class="card-header">
                    <div>
                      <h4 class="card-title">${this.escapeHtml(t.title)}</h4>
                      <div class="text-xs text-muted mt-2">ผู้รับผิดชอบ: ${this.escapeHtml(assignee ? assignee.name : 'ไม่ระบุ')}</div>
                      <div class="text-xs text-muted">เริ่ม: ${this.escapeHtml(t.startDate || '-')} | กำหนดส่ง: ${this.escapeHtml(t.dueDate)}</div>
                    </div>
                    ${this.renderStatusBadge(t.status)}
                  </div>
                  ${this.renderProgressBar(t.progress)}
                  <div class="mt-3">
                    <button type="button" class="btn btn-soft btn-sm" data-open-task="${project.id}:${t.id}">
                      ${canEdit ? 'ดู / อัปเดตงาน' : 'ดูรายละเอียดงาน'}
                    </button>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;
  },

  /* 4.9 หน้าสร้างงาน / อัปเดตความคืบหน้า */
  renderTaskForm(store) {
    const project = store.data.projects.find(p => p.id === store.state.selectedProjectId);
    if (!project || !store.canViewProject(project)) {
      return `<div class="alert alert-danger">ไม่พบโครงงานหรือไม่มีสิทธิ์เข้าถึง</div>`;
    }

    const canEdit = store.canEditProject(project);
    const isNew = store.state.selectedTaskId === 'new';
    const existing = !isNew ? store.data.tasks.find(t => t.id === store.state.selectedTaskId) : null;
    const err = store.state.formErrors || {};
    const draft = store.state.formDraft || existing || {
      title: '', description: '', assigneeId: '', startDate: store.data.currentDate, dueDate: '', status: 'ยังไม่เริ่ม', progress: 0, note: ''
    };
    const disabledAttr = canEdit ? '' : 'disabled';

    return `
      <section aria-labelledby="task-form-title">
        <div class="page-head">
          <h2 id="task-form-title" class="page-title">${isNew ? 'เพิ่มงานใหม่' : 'รายละเอียดงานและความคืบหน้า'}</h2>
        </div>

        <div class="card">
          <form id="task-form" class="form-stack" novalidate>
            <div class="form-group">
              <label class="form-label" for="tsk-title">ชื่องาน <span class="required-mark">*</span></label>
              <input id="tsk-title" name="title" class="form-control ${err.title ? 'is-invalid' : ''}" value="${this.escapeHtml(draft.title)}" ${disabledAttr}>
              ${err.title ? `<span class="form-error">${this.escapeHtml(err.title)}</span>` : ''}
            </div>

            <div class="form-group">
              <label class="form-label" for="tsk-desc">รายละเอียด</label>
              <textarea id="tsk-desc" name="description" class="form-control" ${disabledAttr}>${this.escapeHtml(draft.description || '')}</textarea>
            </div>

            <div class="form-group">
              <label class="form-label" for="tsk-assignee">ผู้รับผิดชอบ</label>
              <select id="tsk-assignee" name="assigneeId" class="form-control" ${disabledAttr}>
                <option value="">-- เลือกสมาชิก --</option>
                ${project.members.map(m => {
                  const u = store.getUserById(m.userId);
                  return `<option value="${m.userId}" ${draft.assigneeId === m.userId ? 'selected' : ''}>${this.escapeHtml(u ? u.name : m.userId)}</option>`;
                }).join('')}
              </select>
            </div>

            <div class="grid-2col">
              <div class="form-group">
                <label class="form-label" for="tsk-start">วันเริ่มต้น</label>
                <input id="tsk-start" name="startDate" type="date" class="form-control" value="${this.escapeHtml(draft.startDate || '')}" ${disabledAttr}>
              </div>
              <div class="form-group">
                <label class="form-label" for="tsk-due">วันกำหนดส่ง <span class="required-mark">*</span></label>
                <input id="tsk-due" name="dueDate" type="date" class="form-control ${err.dueDate ? 'is-invalid' : ''}" value="${this.escapeHtml(draft.dueDate || '')}" ${disabledAttr}>
                ${err.dueDate ? `<span class="form-error">${this.escapeHtml(err.dueDate)}</span>` : ''}
              </div>
            </div>

            <div class="form-group">
              <span class="form-label">สถานะ (ตาม FR-05)</span>
              <div class="radio-group">
                ${['ยังไม่เริ่ม', 'กำลังดำเนินการ', 'เสร็จสิ้น'].map(st => `
                  <label class="radio-option">
                    <input type="radio" name="status" value="${st}" ${draft.status === st ? 'checked' : ''} ${disabledAttr}>
                    <span>${st}</span>
                  </label>
                `).join('')}
              </div>
            </div>

            <div class="form-group">
              <label class="form-label" for="tsk-progress">ความคืบหน้า (%)</label>
              <input id="tsk-progress" name="progress" type="number" min="0" max="100" class="form-control ${err.progress ? 'is-invalid' : ''}" value="${Number(draft.progress || 0)}" ${disabledAttr}>
              ${err.progress ? `<span class="form-error">${this.escapeHtml(err.progress)}</span>` : ''}
            </div>

            <div class="form-group">
              <label class="form-label" for="tsk-note">หมายเหตุความคืบหน้า</label>
              <textarea id="tsk-note" name="note" class="form-control" ${disabledAttr}>${this.escapeHtml(draft.note || '')}</textarea>
            </div>

            <div class="form-actions">
              <button type="button" class="btn btn-outline" id="btn-cancel-task-form">${canEdit ? 'ยกเลิก' : 'กลับ'}</button>
              ${canEdit ? `<button type="submit" class="btn btn-primary">ตรวจสอบและอัปเดต (โหมดจำลอง)</button>` : ''}
            </div>
          </form>
        </div>
      </section>
    `;
  },

  /* 4.10 หน้าเอกสารและประวัติการส่ง */
  renderProjectDocumentsTab(store, project) {
    const canUpload = store.canEditProject(project);
    const docs = store.data.documents.filter(d => d.projectId === project.id);
    const cfg = store.data.systemConfig;
    const err = store.state.formErrors || {};

    return `
      <div class="form-stack">
        ${canUpload ? `
          <div class="card">
            <h3 class="card-title mb-2">+ อัปโหลดเอกสารโครงงาน (จำลอง)</h3>
            <p class="text-xs text-muted mb-3">รองรับไฟล์ ${cfg.allowedExtensions.join(', ')} ขนาดไม่เกิน ${cfg.maxFileSizeMB} MB</p>
            <form id="upload-doc-form" class="form-stack" novalidate>
              <div class="form-group">
                <label class="form-label" for="doc-file-input">เลือกไฟล์ <span class="required-mark">*</span></label>
                <input id="doc-file-input" name="docFile" type="file" class="form-control ${err.file ? 'is-invalid' : ''}" accept="${cfg.allowedExtensions.join(',')}">
                ${err.file ? `<span class="form-error">${this.escapeHtml(err.file)}</span>` : ''}
              </div>
              <div class="form-group">
                <label class="form-label" for="doc-note">หมายเหตุการส่ง</label>
                <input id="doc-note" name="note" class="form-control" placeholder="เช่น ปรับแก้ตามข้อเสนอแนะบทที่ 1">
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary btn-sm">ตรวจสอบและจำลองการส่งไฟล์</button>
              </div>
            </form>
          </div>
        ` : ''}

        ${docs.length === 0 ? `
          <div class="empty-state"><p class="text-muted">ยังไม่มีเอกสารที่อัปโหลดในโครงงานนี้</p></div>
        ` : `
          <div class="list-stack">
            ${docs.map(d => `
              <article class="card">
                <div class="card-header">
                  <div>
                    <h4 class="card-title">${this.escapeHtml(d.fileName)}</h4>
                    <div class="text-xs text-muted mt-2">วันที่ส่ง: ${this.escapeHtml(d.uploadedAt)} | โดย: ${this.escapeHtml(d.uploadedBy)}</div>
                    <div class="text-xs text-muted">ขนาด: ${this.escapeHtml(d.fileSize)}</div>
                  </div>
                  <span class="badge badge-info">${this.escapeHtml(d.version)}</span>
                </div>
                <div class="form-actions" style="justify-content:flex-start;">
                  <button type="button" class="btn btn-outline btn-sm" data-preview-doc="${d.id}">เปิดดูข้อมูลไฟล์</button>
                  <button type="button" class="btn btn-soft btn-sm" data-doc-history="${d.id}">ดูประวัติ (${d.history.length})</button>
                </div>
              </article>
            `).join('')}
          </div>
        `}
      </div>
    `;
  },

  /* 4.11 หน้าความคิดเห็นและข้อเสนอแนะ */
  renderProjectCommentsTab(store, project) {
    const comments = store.data.comments.filter(c => c.projectId === project.id);
    const canComment = store.canCommentProject(project);
    const err = store.state.formErrors || {};

    return `
      <div class="form-stack">
        <div class="list-stack">
          ${comments.length === 0 ? `<div class="empty-state"><p class="text-muted">ยังไม่มีความคิดเห็นหรือข้อเสนอแนะ</p></div>` : comments.map(c => {
            const author = store.getUserById(c.authorId);
            return `
              <article class="card">
                <div class="card-header">
                  <div>
                    <div style="font-weight:700;" class="text-sm">${this.escapeHtml(author ? author.name : 'ผู้ใช้')}</div>
                    <div class="text-xs text-muted">${this.escapeHtml(c.authorRole)} | อ้างอิง: ${this.escapeHtml(c.targetLabel)}</div>
                  </div>
                  ${c.isNew ? `<span class="badge badge-info">ใหม่</span>` : ''}
                </div>
                <p class="text-sm">${this.escapeHtml(c.message)}</p>
                <div class="text-xs text-light mt-2">${this.escapeHtml(c.createdAt)}</div>
              </article>
            `;
          }).join('')}
        </div>

        ${canComment ? `
          <div class="card">
            <h3 class="card-title mb-3">ส่งความคิดเห็น / คำชี้แจง</h3>
            <form id="comment-form" class="form-stack" novalidate>
              <div class="form-group">
                <label class="form-label" for="cmt-target">หัวข้อ/เอกสารที่อ้างอิง</label>
                <input id="cmt-target" name="targetLabel" class="form-control" value="ภาพรวมโครงงาน">
              </div>
              <div class="form-group">
                <label class="form-label" for="cmt-msg">ข้อความ <span class="required-mark">*</span></label>
                <textarea id="cmt-msg" name="message" class="form-control ${err.message ? 'is-invalid' : ''}" placeholder="เขียนข้อเสนอแนะหรือคำชี้แจง..."></textarea>
                ${err.message ? `<span class="form-error">${this.escapeHtml(err.message)}</span>` : ''}
              </div>
              <div class="form-actions">
                <button type="submit" class="btn btn-primary btn-sm">ส่งความคิดเห็น (โหมดจำลอง)</button>
              </div>
            </form>
          </div>
        ` : ''}
      </div>
    `;
  },

  /* 4.12 หน้าศูนย์แจ้งเตือน */
  renderNotifications(store) {
    const all = store.getNotificationsForCurrentUser();
    const filter = store.state.filters.notifyFilter;
    const list = filter === 'ยังไม่อ่าน' ? all.filter(n => !n.read) : all;

    return `
      <section aria-labelledby="notify-title">
        <div class="page-head">
          <h2 id="notify-title" class="page-title">ศูนย์แจ้งเตือน</h2>
        </div>

        <div class="tabs-bar" style="max-width:280px;">
          <button type="button" class="tab-btn ${filter === 'ทั้งหมด' ? 'active' : ''}" data-notify-filter="ทั้งหมด">ทั้งหมด (${all.length})</button>
          <button type="button" class="tab-btn ${filter === 'ยังไม่อ่าน' ? 'active' : ''}" data-notify-filter="ยังไม่อ่าน">ยังไม่อ่าน (${all.filter(n => !n.read).length})</button>
        </div>

        ${list.length === 0 ? `
          <div class="empty-state"><p class="text-muted">ไม่มีการแจ้งเตือนในหมวดนี้</p></div>
        ` : `
          <div class="list-stack">
            ${list.map(n => `
              <article class="list-item ${n.read ? '' : 'unread'}">
                <div style="flex:1; min-width:220px;">
                  <div class="mb-2">${this.renderStatusBadge(n.type)} <span class="text-xs text-light">${this.escapeHtml(n.date)}</span></div>
                  <div style="font-weight:700;" class="text-sm">${this.escapeHtml(n.title)}</div>
                  <div class="text-xs text-muted">${this.escapeHtml(n.detail)}</div>
                </div>
                <button type="button" class="btn btn-soft btn-sm" data-open-notify="${n.id}">เปิดดู</button>
              </article>
            `).join('')}
          </div>
        `}
      </section>
    `;
  },

  /* โปรไฟล์ / บัญชีผู้ใช้ */
  renderProfile(store) {
    const user = store.state.currentUser;
    return `
      <section aria-labelledby="profile-title">
        <div class="page-head">
          <h2 id="profile-title" class="page-title">ข้อมูลบัญชีผู้ใช้</h2>
        </div>

        <div class="card form-stack">
          <div><strong>ชื่อ-นามสกุล:</strong> ${this.escapeHtml(user.name)}</div>
          <div><strong>รหัสประจำตัว:</strong> ${this.escapeHtml(user.code)}</div>
          <div><strong>อีเมล:</strong> ${this.escapeHtml(user.email)}</div>
          <div><strong>บทบาท:</strong> ${this.renderStatusBadge(user.roleLabel)}</div>
          <div><strong>สังกัด / ห้อง:</strong> ${this.escapeHtml(user.room)}</div>
          <div class="alert alert-warning mt-2">
            <strong>หมายเหตุต้นแบบ:</strong> บัญชีนี้เป็นข้อมูลจำลองใน Frontend สำหรับทดสอบสิทธิ์และการแสดงผลตามบทบาทเท่านั้น
          </div>
          <div class="form-actions">
            <button type="button" id="btn-profile-logout" class="btn btn-danger-outline">ออกจากระบบ</button>
          </div>
        </div>
      </section>
    `;
  }
};
