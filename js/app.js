/**
 * ตัวควบคุมหลักของแอปพลิเคชัน (Router, Navigation, Event Handlers, Modal & Toast)
 */
(function () {
  const store = window.AppStore;
  const views = window.AppViews;
  const val = window.Validators;

  const dom = {
    header: document.getElementById('app-header'),
    headerTitle: document.getElementById('header-title'),
    headerSubtitle: document.getElementById('header-subtitle'),
    headerNotifyCount: document.getElementById('header-notify-count'),
    headerUserAvatar: document.getElementById('header-user-avatar'),
    headerUserName: document.getElementById('header-user-name'),
    btnBack: document.getElementById('btn-back'),
    btnHeaderNotify: document.getElementById('btn-header-notify'),
    btnHeaderProfile: document.getElementById('btn-header-profile'),
    sidebar: document.getElementById('desktop-sidebar'),
    sidebarRoleLabel: document.getElementById('sidebar-role-label'),
    sidebarNav: document.getElementById('sidebar-nav'),
    btnSidebarLogout: document.getElementById('btn-sidebar-logout'),
    bottomNav: document.getElementById('bottom-nav'),
    main: document.getElementById('main-content'),
    modal: document.getElementById('app-modal'),
    modalTitle: document.getElementById('modal-title'),
    modalBody: document.getElementById('modal-body'),
    modalFooter: document.getElementById('modal-footer'),
    modalClose: document.getElementById('modal-close'),
    toastContainer: document.getElementById('toast-container')
  };

  function showToast(message, type = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    dom.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.remove();
    }, 4200);
  }

  function showModal(title, bodyHtml, footerHtml = '') {
    dom.modalTitle.textContent = title;
    dom.modalBody.innerHTML = bodyHtml;
    dom.modalFooter.innerHTML = footerHtml || '<button type="button" class="btn btn-primary btn-sm" id="modal-ok-btn">ปิด</button>';
    dom.modal.classList.remove('hidden');
  }

  function closeModal() {
    dom.modal.classList.add('hidden');
  }

  function navigate(route, pushHistory = true) {
    if (pushHistory && store.state.route !== route && store.state.route !== 'login') {
      store.state.history.push(store.state.route);
    }
    store.state.route = route;
    store.state.formErrors = {};
    store.state.formDraft = null;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function goBack() {
    const prev = store.state.history.pop();
    if (prev) {
      navigate(prev, false);
    } else {
      navigate('dashboard', false);
    }
  }

  function getNavItemsForRole(role) {
    if (role === 'admin') {
      return [
        { id: 'dashboard', label: 'หน้าหลัก', icon: '&#127968;' },
        { id: 'admin-users', label: 'ผู้ใช้', icon: '&#128101;' },
        { id: 'profile', label: 'บัญชี', icon: '&#128100;' }
      ];
    }
    if (role === 'advisor') {
      return [
        { id: 'dashboard', label: 'หน้าหลัก', icon: '&#127968;' },
        { id: 'projects', label: 'โครงงาน', icon: '&#128193;' },
        { id: 'reports', label: 'รายงาน', icon: '&#128202;' },
        { id: 'notifications', label: 'แจ้งเตือน', icon: '&#128276;' },
        { id: 'profile', label: 'บัญชี', icon: '&#128100;' }
      ];
    }
    return [
      { id: 'dashboard', label: 'หน้าหลัก', icon: '&#127968;' },
      { id: 'projects', label: 'โครงงาน', icon: '&#128193;' },
      { id: 'notifications', label: 'แจ้งเตือน', icon: '&#128276;' },
      { id: 'profile', label: 'บัญชี', icon: '&#128100;' }
    ];
  }

  function renderNavigation() {
    const user = store.state.currentUser;
    if (!user) {
      dom.header.classList.add('hidden');
      dom.sidebar.classList.add('hidden');
      dom.bottomNav.classList.add('hidden');
      dom.main.classList.add('no-bottom-nav');
      return;
    }

    dom.header.classList.remove('hidden');
    dom.sidebar.classList.remove('hidden');
    dom.bottomNav.classList.remove('hidden');
    dom.main.classList.remove('no-bottom-nav');

    const titleMap = {
      'dashboard': user.role === 'advisor' ? 'แดชบอร์ดครู' : user.role === 'admin' ? 'ผู้ดูแลระบบ' : 'แดชบอร์ดนักเรียน',
      'projects': user.role === 'advisor' ? 'โครงงานที่รับผิดชอบ' : 'โครงงานของฉัน',
      'project-form': store.state.editingProjectId ? 'แก้ไขโครงงาน' : 'สร้างโครงงาน',
      'project-detail': 'รายละเอียดโครงงาน',
      'task-form': 'รายละเอียดงาน',
      'reports': 'รายงานสรุป',
      'notifications': 'แจ้งเตือน',
      'admin-users': 'จัดการผู้ใช้',
      'profile': 'บัญชีผู้ใช้'
    };

    dom.headerTitle.textContent = titleMap[store.state.route] || 'ระบบติดตามโครงงาน';
    dom.headerSubtitle.textContent = `${user.name} (${user.roleLabel})`;
    dom.headerUserName.textContent = user.name;
    dom.headerUserAvatar.textContent = user.name.charAt(0);
    dom.sidebarRoleLabel.textContent = user.roleLabel;

    const unread = store.getUnreadNotifyCount();
    if (unread > 0) {
      dom.headerNotifyCount.textContent = unread;
      dom.headerNotifyCount.classList.remove('hidden');
    } else {
      dom.headerNotifyCount.classList.add('hidden');
    }

    const subRoutes = ['project-form', 'project-detail', 'task-form'];
    dom.btnBack.classList.toggle('hidden', !subRoutes.includes(store.state.route));

    const navItems = getNavItemsForRole(user.role);
    const activeNav = subRoutes.includes(store.state.route) ? 'projects' : store.state.route;

    dom.bottomNav.innerHTML = navItems.map(item => `
      <button type="button" class="bottom-nav-item ${activeNav === item.id ? 'active' : ''}" data-nav="${item.id}">
        <span class="nav-icon" aria-hidden="true">${item.icon}</span>
        <span>${item.label}</span>
      </button>
    `).join('');

    dom.sidebarNav.innerHTML = navItems.map(item => `
      <button type="button" class="sidebar-nav-item ${activeNav === item.id ? 'active' : ''}" data-nav="${item.id}">
        <span aria-hidden="true">${item.icon}</span>
        <span>${item.label}</span>
      </button>
    `).join('');
  }

  function renderRoute() {
    const user = store.state.currentUser;
    if (!user) {
      dom.main.innerHTML = views.renderLogin(store);
      return;
    }

    switch (store.state.route) {
      case 'dashboard':
        if (user.role === 'advisor') dom.main.innerHTML = views.renderAdvisorDashboard(store);
        else if (user.role === 'admin') dom.main.innerHTML = views.renderAdminDashboard(store);
        else dom.main.innerHTML = views.renderStudentDashboard(store);
        break;
      case 'admin-users':
        if (user.role !== 'admin') {
          dom.main.innerHTML = '<div class="alert alert-danger">ไม่มีสิทธิ์เข้าถึงส่วนผู้ดูแลระบบ</div>';
        } else {
          store.state.adminSection = 'users';
          dom.main.innerHTML = views.renderAdminDashboard(store);
        }
        break;
      case 'projects':
        dom.main.innerHTML = views.renderProjectsList(store);
        break;
      case 'project-form':
        if (user.role !== 'student') {
          dom.main.innerHTML = '<div class="alert alert-danger">เฉพาะนักเรียนเท่านั้นที่สามารถสร้างหรือแก้ไขโครงงาน</div>';
        } else {
          dom.main.innerHTML = views.renderProjectForm(store);
        }
        break;
      case 'project-detail':
        dom.main.innerHTML = views.renderProjectDetail(store);
        break;
      case 'task-form':
        dom.main.innerHTML = views.renderTaskForm(store);
        break;
      case 'reports':
        if (user.role === 'student') {
          dom.main.innerHTML = '<div class="alert alert-danger">ไม่มีสิทธิ์เข้าถึงหน้ารายงาน</div>';
        } else {
          dom.main.innerHTML = views.renderAdvisorReports(store);
        }
        break;
      case 'notifications':
        dom.main.innerHTML = views.renderNotifications(store);
        break;
      case 'profile':
        dom.main.innerHTML = views.renderProfile(store);
        break;
      default:
        dom.main.innerHTML = views.renderStudentDashboard(store);
    }
  }

  function render() {
    renderNavigation();
    renderRoute();
  }

  function performLogin(email, password) {
    const errors = val.validateLogin(email, password);
    if (Object.keys(errors).length > 0) {
      store.state.formErrors = errors;
      store.state.formDraft = { email, password };
      render();
      return;
    }

    const found = store.data.users.find(
      u => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password
    );

    if (!found) {
      store.state.formErrors = { general: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง (สำหรับโหมดทดลองใช้รหัสผ่าน: demo)' };
      store.state.formDraft = { email, password };
      render();
      return;
    }

    if (found.status !== 'ใช้งานอยู่') {
      store.state.formErrors = { general: 'บัญชีนี้ถูกระงับการใช้งานชั่วคราว กรุณาติดต่อผู้ดูแลระบบ' };
      render();
      return;
    }

    store.state.currentUser = found;
    store.state.history = [];
    store.state.formErrors = {};
    store.state.formDraft = null;
    navigate('dashboard', false);
    showToast(`เข้าสู่ระบบจำลองในบทบาท "${found.roleLabel}"`);
  }

  function logout() {
    store.state.currentUser = null;
    store.state.history = [];
    store.state.selectedProjectId = null;
    navigate('login', false);
  }

  /* Event Delegation: Click */
  document.addEventListener('click', (e) => {
    const target = e.target.closest('button');
    if (!target) return;

    if (target.id === 'modal-close' || target.id === 'modal-ok-btn') {
      closeModal();
      return;
    }

    if (target.dataset.demoLogin) {
      performLogin(target.dataset.demoLogin, 'demo');
      return;
    }

    if (target.dataset.nav) {
      const route = target.dataset.nav;
      if (route === 'project-form') store.state.editingProjectId = null;
      navigate(route);
      return;
    }

    if (target.dataset.openProject) {
      store.state.selectedProjectId = target.dataset.openProject;
      store.state.projectTab = 'overview';
      navigate('project-detail');
      return;
    }

    if (target.dataset.editProject) {
      store.state.editingProjectId = target.dataset.editProject;
      navigate('project-form');
      return;
    }

    if (target.dataset.projectTab) {
      store.state.projectTab = target.dataset.projectTab;
      store.state.formErrors = {};
      render();
      return;
    }

    if (target.dataset.openTask) {
      const [projectId, taskId] = target.dataset.openTask.split(':');
      store.state.selectedProjectId = projectId;
      store.state.selectedTaskId = taskId;
      navigate('task-form');
      return;
    }

    if (target.dataset.notifyFilter) {
      store.state.filters.notifyFilter = target.dataset.notifyFilter;
      render();
      return;
    }

    if (target.dataset.openNotify) {
      const n = store.data.notifications.find(item => item.id === target.dataset.openNotify);
      if (n) {
        n.read = true;
        store.state.selectedProjectId = n.projectId;
        if (n.taskId) {
          store.state.selectedTaskId = n.taskId;
          navigate('task-form');
        } else {
          store.state.projectTab = n.type === 'ข้อเสนอแนะใหม่' ? 'comments' : 'overview';
          navigate('project-detail');
        }
      }
      return;
    }

    if (target.dataset.adminSec) {
      store.state.adminSection = target.dataset.adminSec;
      render();
      return;
    }

    if (target.dataset.toggleUserStatus) {
      const u = store.getUserById(target.dataset.toggleUserStatus);
      if (u) {
        u.status = u.status === 'ใช้งานอยู่' ? 'ระงับชั่วคราว' : 'ใช้งานอยู่';
        render();
        showToast(`เปลี่ยนสถานะบัญชี "${u.name}" เป็น "${u.status}" (โหมดจำลอง — ไม่ได้บันทึก DB จริง)`);
      }
      return;
    }

    if (target.dataset.previewDoc) {
      const doc = store.data.documents.find(d => d.id === target.dataset.previewDoc);
      if (doc) {
        showModal(
          'รายละเอียดเอกสาร (โหมดจำลอง)',
          `<p class="text-sm mb-2"><strong>ชื่อไฟล์:</strong> ${views.escapeHtml(doc.fileName)}</p>
           <p class="text-sm mb-2"><strong>ฉบับปัจจุบัน:</strong> ${views.escapeHtml(doc.version)}</p>
           <p class="text-sm mb-2"><strong>ขนาด:</strong> ${views.escapeHtml(doc.fileSize)}</p>
           <p class="text-sm mb-3"><strong>ผู้ส่ง:</strong> ${views.escapeHtml(doc.uploadedBy)}</p>
           <div class="alert alert-warning">การเปิดดาวน์โหลดไฟล์จริงต้องเชื่อมต่อพื้นที่จัดเก็บบน Backend</div>`
        );
      }
      return;
    }

    if (target.dataset.docHistory) {
      const doc = store.data.documents.find(d => d.id === target.dataset.docHistory);
      if (doc) {
        const html = doc.history.map(h => `
          <div class="list-item mb-2">
            <div>
              <div><strong>${views.escapeHtml(h.version)}</strong> - ${views.escapeHtml(h.fileName)}</div>
              <div class="text-xs text-muted">วันที่: ${views.escapeHtml(h.uploadedAt)} | โดย: ${views.escapeHtml(h.uploadedBy)}</div>
              <div class="text-xs">${views.escapeHtml(h.note || '-')}</div>
            </div>
          </div>
        `).join('');
        showModal(`ประวัติการส่ง: ${doc.fileName}`, html);
      }
      return;
    }

    if (target.dataset.editMemberRole) {
      const project = store.data.projects.find(p => p.id === store.state.selectedProjectId);
      const member = project && project.members.find(m => m.userId === target.dataset.editMemberRole);
      const user = member && store.getUserById(member.userId);
      if (member && user) {
        showModal(
          `แก้ไขหน้าที่: ${user.name}`,
          `<form id="modal-member-role-form" class="form-stack">
            <input type="hidden" name="userId" value="${user.id}">
            <div class="form-group">
              <label class="form-label" for="modal-role-input">หน้าที่ในกลุ่ม <span class="required-mark">*</span></label>
              <input id="modal-role-input" name="roleInGroup" class="form-control" value="${views.escapeHtml(member.roleInGroup)}" required>
            </div>
          </form>`,
          `<button type="button" class="btn btn-outline btn-sm" id="modal-ok-btn">ยกเลิก</button>
           <button type="submit" form="modal-member-role-form" class="btn btn-primary btn-sm">อัปเดต (โหมดจำลอง)</button>`
        );
      }
      return;
    }

    if (target.id === 'btn-cancel-project-form' || target.id === 'btn-cancel-task-form') {
      goBack();
      return;
    }

    if (target.id === 'btn-profile-logout' || target.id === 'btn-sidebar-logout') {
      logout();
    }
  });

  /* Header static buttons */
  dom.btnBack.addEventListener('click', goBack);
  dom.btnHeaderNotify.addEventListener('click', () => navigate('notifications'));
  dom.btnHeaderProfile.addEventListener('click', () => navigate('profile'));

  /* Event Delegation: Input & Change for Filters */
  document.addEventListener('input', (e) => {
    if (e.target.id === 'filter-project-search') {
      store.state.filters.projectSearch = e.target.value;
      render();
      const input = document.getElementById('filter-project-search');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    } else if (e.target.id === 'admin-user-search') {
      store.state.filters.adminUserSearch = e.target.value;
      render();
      const input = document.getElementById('admin-user-search');
      if (input) {
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      }
    }
  });

  document.addEventListener('change', (e) => {
    if (e.target.id === 'filter-project-status' || e.target.id === 'report-status-filter') {
      store.state.filters.projectStatus = e.target.value;
      render();
    } else if (e.target.id === 'filter-project-advisor') {
      store.state.filters.projectAdvisor = e.target.value;
      render();
    } else if (e.target.id === 'filter-task-status') {
      store.state.filters.taskStatus = e.target.value;
      render();
    } else if (e.target.id === 'filter-task-assignee') {
      store.state.filters.taskAssignee = e.target.value;
      render();
    }
  });

  /* Event Delegation: Form Submissions */
  document.addEventListener('submit', (e) => {
    e.preventDefault();
    const form = e.target;

    if (form.id === 'login-form') {
      const fd = new FormData(form);
      performLogin(fd.get('email'), fd.get('password'));
      return;
    }

    if (form.id === 'project-form') {
      const fd = new FormData(form);
      const payload = {
        title: fd.get('title').trim(),
        groupName: fd.get('groupName').trim() || 'กลุ่มโครงงานใหม่',
        rationale: fd.get('rationale').trim(),
        objectives: fd.get('objectives').trim(),
        description: fd.get('description').trim(),
        advisorId: fd.get('advisorId')
      };
      const errors = val.validateProject(payload);
      if (Object.keys(errors).length > 0) {
        store.state.formErrors = errors;
        store.state.formDraft = payload;
        render();
        return;
      }

      if (store.state.editingProjectId) {
        const existing = store.data.projects.find(p => p.id === store.state.editingProjectId);
        if (existing) Object.assign(existing, payload);
        store.state.selectedProjectId = existing.id;
      } else {
        const newId = 'prj-' + Date.now();
        store.data.projects.unshift({
          id: newId,
          ...payload,
          status: 'ยังไม่เริ่ม',
          progress: 0,
          members: [{ userId: store.state.currentUser.id, roleInGroup: 'หัวหน้ากลุ่ม' }]
        });
        store.state.selectedProjectId = newId;
      }
      store.state.editingProjectId = null;
      store.state.projectTab = 'overview';
      navigate('project-detail', false);
      showToast('ผ่านการตรวจสอบข้อมูลแล้ว (โหมดจำลอง Frontend — ยังไม่ได้บันทึกลงฐานข้อมูลจริง)');
      return;
    }

    if (form.id === 'add-member-form') {
      const fd = new FormData(form);
      const userId = fd.get('userId');
      const roleInGroup = fd.get('roleInGroup').trim();
      const errors = val.validateMemberAdd(userId, roleInGroup);
      if (Object.keys(errors).length > 0) {
        store.state.formErrors = errors;
        render();
        return;
      }
      const project = store.data.projects.find(p => p.id === store.state.selectedProjectId);
      if (project) {
        project.members.push({ userId, roleInGroup });
      }
      store.state.formErrors = {};
      render();
      showToast('เพิ่มสมาชิกในหน่วยความจำจำลองแล้ว (ยังไม่ได้บันทึก DB จริง)');
      return;
    }

    if (form.id === 'modal-member-role-form') {
      const fd = new FormData(form);
      const userId = fd.get('userId');
      const roleInGroup = fd.get('roleInGroup').trim();
      if (!roleInGroup) return;
      const project = store.data.projects.find(p => p.id === store.state.selectedProjectId);
      const member = project && project.members.find(m => m.userId === userId);
      if (member) member.roleInGroup = roleInGroup;
      closeModal();
      render();
      showToast('อัปเดตหน้าที่ในโหมดจำลองแล้ว (ยังไม่ได้บันทึก DB จริง)');
      return;
    }

    if (form.id === 'task-form') {
      const fd = new FormData(form);
      const payload = {
        title: fd.get('title').trim(),
        description: fd.get('description').trim(),
        assigneeId: fd.get('assigneeId'),
        startDate: fd.get('startDate'),
        dueDate: fd.get('dueDate'),
        status: fd.get('status') || 'ยังไม่เริ่ม',
        progress: Number(fd.get('progress') || 0),
        note: fd.get('note').trim()
      };
      const errors = val.validateTask(payload);
      if (Object.keys(errors).length > 0) {
        store.state.formErrors = errors;
        store.state.formDraft = payload;
        render();
        return;
      }

      if (store.state.selectedTaskId === 'new') {
        store.data.tasks.push({
          id: 'tsk-' + Date.now(),
          projectId: store.state.selectedProjectId,
          ...payload
        });
      } else {
        const existing = store.data.tasks.find(t => t.id === store.state.selectedTaskId);
        if (existing) Object.assign(existing, payload);
      }

      store.recalculateProjectProgress(store.state.selectedProjectId);
      store.state.projectTab = 'tasks';
      navigate('project-detail', false);
      showToast('ผ่านการตรวจสอบงานแล้ว (โหมดจำลอง Frontend — ยังไม่ได้บันทึกลงฐานข้อมูลจริง)');
      return;
    }

    if (form.id === 'upload-doc-form') {
      const fileInput = form.querySelector('#doc-file-input');
      const file = fileInput && fileInput.files ? fileInput.files[0] : null;
      const errors = val.validateFileUpload(file, store.data.systemConfig);
      if (Object.keys(errors).length > 0) {
        store.state.formErrors = errors;
        render();
        return;
      }
      const note = form.querySelector('#doc-note').value.trim() || 'อัปโหลดฉบับใหม่ (จำลอง)';
      const sizeKB = Math.max(1, Math.round(file.size / 1024));
      const sizeLabel = sizeKB >= 1024 ? (sizeKB / 1024).toFixed(1) + ' MB' : sizeKB + ' KB';

      store.data.documents.unshift({
        id: 'doc-' + Date.now(),
        projectId: store.state.selectedProjectId,
        fileName: file.name,
        fileSize: sizeLabel,
        uploadedBy: store.state.currentUser.name,
        uploadedAt: store.data.currentDate + ' (จำลอง)',
        version: 'ฉบับที่ 1',
        history: [{
          version: 'ฉบับที่ 1',
          fileName: file.name,
          uploadedAt: store.data.currentDate + ' (จำลอง)',
          uploadedBy: store.state.currentUser.name,
          note
        }]
      });
      store.state.formErrors = {};
      render();
      showToast('ผ่านการตรวจสอบไฟล์แล้ว (จำลองการแสดงผล — ไม่ได้อัปโหลดขึ้น Server จริง)');
      return;
    }

    if (form.id === 'comment-form') {
      const fd = new FormData(form);
      const message = fd.get('message').trim();
      const targetLabel = fd.get('targetLabel').trim() || 'ภาพรวมโครงงาน';
      const errors = val.validateComment(message);
      if (Object.keys(errors).length > 0) {
        store.state.formErrors = errors;
        render();
        return;
      }
      store.data.comments.push({
        id: 'cmt-' + Date.now(),
        projectId: store.state.selectedProjectId,
        targetLabel,
        authorId: store.state.currentUser.id,
        authorRole: store.state.currentUser.roleLabel,
        message,
        createdAt: store.data.currentDate + ' (จำลอง)',
        isNew: true
      });
      store.state.formErrors = {};
      render();
      showToast('แสดงความคิดเห็นในโหมดจำลองแล้ว (ยังไม่ได้บันทึกลงฐานข้อมูลจริง)');
      return;
    }

    if (form.id === 'admin-config-form') {
      const fd = new FormData(form);
      store.data.systemConfig.academicYear = fd.get('academicYear').trim() || '2569';
      store.data.systemConfig.maxFileSizeMB = Number(fd.get('maxFileSizeMB')) || 10;
      store.data.systemConfig.notifyDaysBefore = Number(fd.get('notifyDaysBefore')) || 3;
      showToast('อัปเดตค่าในหน่วยความจำจำลองแล้ว (ยังไม่ได้บันทึกลงฐานข้อมูลจริง)');
    }
  });

  // เริ่มต้นแอปพลิเคชัน
  render();
})();
