/**
 * ฟังก์ชันตรวจสอบความถูกต้องของฟอร์ม (Form Validation)
 * ตามข้อกำหนด Design.md ข้อ 5.3 และ NFR-04
 */
window.Validators = {
  validateLogin(email, password) {
    const errors = {};
    if (!email || !email.trim()) {
      errors.email = 'กรุณากรอกอีเมลหรือชื่อบัญชีผู้ใช้';
    }
    if (!password || !password.trim()) {
      errors.password = 'กรุณากรอกรหัสผ่าน';
    }
    return errors;
  },

  validateProject(data) {
    const errors = {};
    if (!data.title || data.title.trim().length < 3) {
      errors.title = 'กรุณาระบุชื่อโครงงาน (อย่างน้อย 3 ตัวอักษร)';
    }
    if (!data.rationale || data.rationale.trim().length < 5) {
      errors.rationale = 'กรุณาระบุหลักการและเหตุผล';
    }
    if (!data.advisorId) {
      errors.advisorId = 'กรุณาเลือกครูที่ปรึกษา';
    }
    return errors;
  },

  validateTask(data) {
    const errors = {};
    if (!data.title || data.title.trim().length < 2) {
      errors.title = 'กรุณาระบุชื่องาน';
    }
    if (!data.dueDate) {
      errors.dueDate = 'กรุณาเลือกวันกำหนดส่ง';
    }
    if (data.startDate && data.dueDate && data.dueDate < data.startDate) {
      errors.dueDate = 'วันกำหนดส่งต้องไม่ก่อนวันเริ่มต้น';
    }
    const pct = Number(data.progress);
    if (Number.isNaN(pct) || pct < 0 || pct > 100) {
      errors.progress = 'ความคืบหน้าต้องอยู่ระหว่าง 0 ถึง 100%';
    }
    return errors;
  },

  validateFileUpload(file, config) {
    const errors = {};
    if (!file) {
      errors.file = 'กรุณาเลือกไฟล์ที่ต้องการอัปโหลด';
      return errors;
    }
    const lowerName = file.name.toLowerCase();
    const isAllowed = config.allowedExtensions.some(ext => lowerName.endsWith(ext));
    if (!isAllowed) {
      errors.file = `รองรับเฉพาะไฟล์ ${config.allowedExtensions.join(', ')} เท่านั้น`;
      return errors;
    }
    const maxBytes = config.maxFileSizeMB * 1024 * 1024;
    if (file.size > maxBytes) {
      errors.file = `ขนาดไฟล์ต้องไม่เกิน ${config.maxFileSizeMB} MB`;
    }
    return errors;
  },

  validateComment(message) {
    const errors = {};
    if (!message || !message.trim()) {
      errors.message = 'กรุณากรอกข้อความความคิดเห็นก่อนส่ง';
    }
    return errors;
  },

  validateMemberAdd(userId, roleInGroup) {
    const errors = {};
    if (!userId) {
      errors.userId = 'กรุณาเลือกนักเรียนที่ต้องการเพิ่ม';
    }
    if (!roleInGroup || !roleInGroup.trim()) {
      errors.roleInGroup = 'กรุณาระบุหน้าที่ในกลุ่ม';
    }
    return errors;
  }
};
