/**
 * จัดการ State ในหน่วยความจำ (In-memory Store) และสิทธิ์ตามบทบาท (RBAC)
 * ไม่มีการเชื่อมต่อ Database จริง
 */
window.AppStore = {
  state: {
    currentUser: null,
    route: 'login',
    history: [],
    selectedProjectId: null,
    projectTab: 'overview',
    selectedTaskId: null,
    editingProjectId: null,
    filters: {
      projectSearch: '',
      projectStatus: 'ทั้งหมด',
      projectAdvisor: 'ทั้งหมด',
      taskStatus: 'ทั้งหมด',
      taskAssignee: 'ทั้งหมด',
      notifyFilter: 'ทั้งหมด',
      adminUserSearch: ''
    },
    adminSection: 'users', // users | roles | config | audit
    formErrors: {},
    formDraft: null
  },

  // คัดลอกข้อมูลจำลองมาใช้ในหน่วยความจำ
  data: JSON.parse(JSON.stringify(window.MOCK_DATA)),

  getUserById(id) {
    return this.data.users.find(u => u.id === id) || null;
  },

  getProjectsForCurrentUser() {
    const user = this.state.currentUser;
    if (!user) return [];
    if (user.role === 'student') {
      return this.data.projects.filter(p => p.members.some(m => m.userId === user.id));
    }
    if (user.role === 'advisor') {
      return this.data.projects.filter(p => p.advisorId === user.id);
    }
    return this.data.projects;
  },

  canViewProject(project) {
    const user = this.state.currentUser;
    if (!user || !project) return false;
    if (user.role === 'admin') return true;
    if (user.role === 'advisor') return project.advisorId === user.id;
    if (user.role === 'student') return project.members.some(m => m.userId === user.id);
    return false;
  },

  canEditProject(project) {
    const user = this.state.currentUser;
    if (!user || !project) return false;
    return user.role === 'student' && project.members.some(m => m.userId === user.id);
  },

  canCommentProject(project) {
    const user = this.state.currentUser;
    if (!user || !project) return false;
    if (user.role === 'advisor') return project.advisorId === user.id;
    if (user.role === 'student') return project.members.some(m => m.userId === user.id);
    return false;
  },

  getTasksByProject(projectId) {
    return this.data.tasks.filter(t => t.projectId === projectId);
  },

  getDueSoonTasksForCurrentUser() {
    const myProjects = this.getProjectsForCurrentUser().map(p => p.id);
    const today = this.data.currentDate;
    return this.data.tasks.filter(t => {
      if (!myProjects.includes(t.projectId) || t.status === 'เสร็จสิ้น') return false;
      const diffDays = this.getDayDiff(today, t.dueDate);
      return diffDays <= this.data.systemConfig.notifyDaysBefore;
    });
  },

  getDayDiff(fromDateStr, toDateStr) {
    const from = new Date(fromDateStr + 'T00:00:00');
    const to = new Date(toDateStr + 'T00:00:00');
    return Math.round((to - from) / (1000 * 60 * 60 * 24));
  },

  getNotificationsForCurrentUser() {
    const user = this.state.currentUser;
    if (!user) return [];
    return this.data.notifications.filter(n => n.userId === user.id);
  },

  getUnreadNotifyCount() {
    return this.getNotificationsForCurrentUser().filter(n => !n.read).length;
  },

  recalculateProjectProgress(projectId) {
    const project = this.data.projects.find(p => p.id === projectId);
    const tasks = this.getTasksByProject(projectId);
    if (!project || tasks.length === 0) return;
    const avg = Math.round(tasks.reduce((sum, t) => sum + Number(t.progress || 0), 0) / tasks.length);
    project.progress = avg;
    if (avg === 100) {
      project.status = 'เสร็จสิ้น';
    } else if (avg > 0) {
      project.status = 'กำลังดำเนินการ';
    } else {
      project.status = 'ยังไม่เริ่ม';
    }
  }
};
