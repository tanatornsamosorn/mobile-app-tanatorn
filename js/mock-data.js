/**
 * ข้อมูลจำลองสำหรับต้นแบบ Frontend (ใช้แทน Database ชั่วคราว)
 * หมายเหตุ: การเปลี่ยนแปลงข้อมูลจะอยู่ในหน่วยความจำชั่วคราว (In-memory) เท่านั้น
 */
window.MOCK_DATA = {
  currentDate: '2026-12-03',

  systemConfig: {
    academicYear: '2569',
    allowedExtensions: ['.pdf', '.docx', '.xlsx', '.pptx', '.zip'],
    maxFileSizeMB: 10,
    notifyDaysBefore: 3
  },

  users: [
    {
      id: 'stu-1',
      name: 'นายธนธรณ์ สโมสร',
      email: 'tanatorn@school.ac.th',
      password: 'demo',
      role: 'student',
      roleLabel: 'นักเรียน',
      status: 'ใช้งานอยู่',
      code: '660101',
      room: 'ม.6/1'
    },
    {
      id: 'stu-2',
      name: 'นางสาวพิมพ์ชนก ใจดี',
      email: 'pimchanok@school.ac.th',
      password: 'demo',
      role: 'student',
      roleLabel: 'นักเรียน',
      status: 'ใช้งานอยู่',
      code: '660102',
      room: 'ม.6/1'
    },
    {
      id: 'stu-3',
      name: 'นายกิตติพงศ์ รักเรียน',
      email: 'kittipong@school.ac.th',
      password: 'demo',
      role: 'student',
      roleLabel: 'นักเรียน',
      status: 'ใช้งานอยู่',
      code: '660103',
      room: 'ม.6/2'
    },
    {
      id: 'adv-1',
      name: 'อ.สมชาย วิชาการ',
      email: 'somchai.t@school.ac.th',
      password: 'demo',
      role: 'advisor',
      roleLabel: 'ครูที่ปรึกษา',
      status: 'ใช้งานอยู่',
      code: 'T-101',
      room: 'กลุ่มสาระฯ คอมพิวเตอร์'
    },
    {
      id: 'adv-2',
      name: 'อ.วรรณา พัฒนา',
      email: 'wanna.t@school.ac.th',
      password: 'demo',
      role: 'advisor',
      roleLabel: 'ครูที่ปรึกษา',
      status: 'ใช้งานอยู่',
      code: 'T-102',
      room: 'กลุ่มสาระฯ วิทยาศาสตร์'
    },
    {
      id: 'adm-1',
      name: 'ผู้ดูแลระบบ กลาง',
      email: 'admin@school.ac.th',
      password: 'demo',
      role: 'admin',
      roleLabel: 'ผู้ดูแลระบบ',
      status: 'ใช้งานอยู่',
      code: 'ADM-01',
      room: 'งานทะเบียนและวัดผล'
    }
  ],

  projects: [
    {
      id: 'prj-1',
      title: 'ระบบแจ้งเตือนการรดน้ำต้นไม้อัตโนมัติด้วย IoT',
      groupName: 'กลุ่มนวัตกรรมสีเขียว (ม.6/1)',
      rationale: 'ต้นไม้ในแปลงเกษตรโรงเรียนมักขาดน้ำในช่วงวันหยุดยาว จึงต้องการระบบตรวจวัดความชื้นและแจ้งเตือนอัตโนมัติ',
      objectives: '1. พัฒนาเซนเซอร์วัดความชื้นในดิน\n2. แสดงผลและแจ้งเตือนผ่านเว็บแอปพลิเคชัน',
      description: 'โครงงานบูรณาการวิทยาศาสตร์และเทคโนโลยี ใช้บอร์ดไมโครคอนโทรลเลอร์ร่วมกับเซนเซอร์ความชื้น',
      advisorId: 'adv-1',
      status: 'กำลังดำเนินการ',
      progress: 65,
      members: [
        { userId: 'stu-1', roleInGroup: 'หัวหน้ากลุ่ม / พัฒนาซอฟต์แวร์' },
        { userId: 'stu-2', roleInGroup: 'จัดทำเอกสารและทดสอบระบบ' }
      ]
    },
    {
      id: 'prj-2',
      title: 'สื่อการเรียนรู้คำศัพท์ภาษาอังกฤษแบบ Gamification',
      groupName: 'กลุ่ม EduPlay (ม.6/1)',
      rationale: 'นักเรียนชั้นมัธยมต้นมักเบื่อหน่ายกับการท่องจำคำศัพท์แบบเดิม จึงออกแบบเกมช่วยทบทวนคำศัพท์',
      objectives: '1. ออกแบบบทเรียนคำศัพท์ 5 หมวดหมู่\n2. ประเมินความพึงพอใจของกลุ่มตัวอย่าง',
      description: 'เว็บเกมตอบคำถามสะสมคะแนนสำหรับนักเรียน ม.1-ม.3',
      advisorId: 'adv-2',
      status: 'ยังไม่เริ่ม',
      progress: 0,
      members: [
        { userId: 'stu-1', roleInGroup: 'ออกแบบเนื้อหา' },
        { userId: 'stu-3', roleInGroup: 'พัฒนาเกม' }
      ]
    },
    {
      id: 'prj-3',
      title: 'เครื่องคัดแยกขยะรีไซเคิลเบื้องต้นด้วยภาพถ่าย',
      groupName: 'กลุ่ม EcoVision (ม.6/2)',
      rationale: 'ขยะในโรงอาหารมักถูกทิ้งปะปนกัน ทำให้คัดแยกนำไปรีไซเคิลได้ยาก',
      objectives: '1. รวบรวมภาพขวดพลาสติกและกระป๋อง\n2. ทดสอบความแม่นยำในการจำแนกประเภท',
      description: 'โครงงานต้นแบบจำแนกประเภทขยะด้วยกล้องเว็บแคม',
      advisorId: 'adv-1',
      status: 'กำลังดำเนินการ',
      progress: 45,
      members: [
        { userId: 'stu-3', roleInGroup: 'หัวหน้ากลุ่ม' }
      ]
    },
    {
      id: 'prj-4',
      title: 'คู่มือการจัดการขยะอินทรีย์ในโรงเรียน',
      groupName: 'กลุ่มรักษ์โลก (ม.6/1)',
      rationale: 'ลดปริมาณเศษอาหารเหลือทิ้งในโรงอาหารโดยนำมาทำปุ๋ยหมักชีวภาพ',
      objectives: '1. จัดทำคู่มือปฏิบัติการ\n2. ทดลองผลิตปุ๋ยหมัก 1 รุ่น',
      description: 'โครงงานสิ่งแวดล้อมและพัฒนาชุมชนภายในโรงเรียน',
      advisorId: 'adv-2',
      status: 'เสร็จสิ้น',
      progress: 100,
      members: [
        { userId: 'stu-2', roleInGroup: 'หัวหน้ากลุ่ม' }
      ]
    }
  ],

  tasks: [
    {
      id: 'tsk-1',
      projectId: 'prj-1',
      title: 'ออกแบบโครงสร้างฐานข้อมูลและหน้าจอระบบ',
      description: 'จัดทำ Sitemap, Wireframe และสรุปข้อมูลที่ต้องจัดเก็บ',
      assigneeId: 'stu-1',
      startDate: '2026-11-20',
      dueDate: '2026-12-05',
      status: 'กำลังดำเนินการ',
      progress: 70,
      note: 'ออกแบบ Wireframe เสร็จแล้ว กำลังปรับแก้ตามคำแนะนำครู'
    },
    {
      id: 'tsk-2',
      projectId: 'prj-1',
      title: 'จัดทำรายงานบทที่ 2 เอกสารและงานวิจัยที่เกี่ยวข้อง',
      description: 'รวบรวมทฤษฎีเซนเซอร์ความชื้นและงานวิจัยที่เกี่ยวข้องอย่างน้อย 5 เรื่อง',
      assigneeId: 'stu-2',
      startDate: '2026-11-15',
      dueDate: '2026-12-01',
      status: 'กำลังดำเนินการ',
      progress: 50,
      note: 'รอตรวจสอบบรรณานุกรมเพิ่มเติม'
    },
    {
      id: 'tsk-3',
      projectId: 'prj-1',
      title: 'สรุปข้อเสนอโครงงานฉบับสมบูรณ์',
      description: 'จัดรูปเล่มข้อเสนอโครงงานส่งครูที่ปรึกษาอนุมัติ',
      assigneeId: 'stu-1',
      startDate: '2026-11-01',
      dueDate: '2026-11-14',
      status: 'เสร็จสิ้น',
      progress: 100,
      note: 'ครูที่ปรึกษาอนุมัติหัวข้อแล้ว'
    },
    {
      id: 'tsk-4',
      projectId: 'prj-3',
      title: 'เก็บภาพตัวอย่างขวดพลาสติก 200 ภาพ',
      description: 'ถ่ายภาพขยะในมุมแสงต่าง ๆ เพื่อเตรียมข้อมูลทดสอบ',
      assigneeId: 'stu-3',
      startDate: '2026-11-18',
      dueDate: '2026-11-30',
      status: 'กำลังดำเนินการ',
      progress: 45,
      note: 'เก็บได้แล้ว 90 ภาพ (เลยกำหนดส่ง ต้องเร่งดำเนินการ)'
    }
  ],

  documents: [
    {
      id: 'doc-1',
      projectId: 'prj-1',
      fileName: 'รายงานบทที่ 1.pdf',
      fileSize: '1.8 MB',
      uploadedBy: 'นายธนธรณ์ สโมสร',
      uploadedAt: '2026-11-25 14:20',
      version: 'ฉบับที่ 2',
      history: [
        { version: 'ฉบับที่ 2', fileName: 'รายงานบทที่ 1_v2.pdf', uploadedAt: '2026-11-25 14:20', uploadedBy: 'นายธนธรณ์ สโมสร', note: 'ปรับแก้ขอบเขตโครงงานตามข้อเสนอแนะ' },
        { version: 'ฉบับที่ 1', fileName: 'รายงานบทที่ 1_v1.pdf', uploadedAt: '2026-11-18 10:05', uploadedBy: 'นายธนธรณ์ สโมสร', note: 'ส่งตรวจครั้งแรก' }
      ]
    },
    {
      id: 'doc-2',
      projectId: 'prj-1',
      fileName: 'แผนผังการทำงานระบบ.docx',
      fileSize: '840 KB',
      uploadedBy: 'นางสาวพิมพ์ชนก ใจดี',
      uploadedAt: '2026-11-29 16:45',
      version: 'ฉบับที่ 1',
      history: [
        { version: 'ฉบับที่ 1', fileName: 'แผนผังการทำงานระบบ.docx', uploadedAt: '2026-11-29 16:45', uploadedBy: 'นางสาวพิมพ์ชนก ใจดี', note: 'ส่งร่างแรก' }
      ]
    }
  ],

  comments: [
    {
      id: 'cmt-1',
      projectId: 'prj-1',
      targetLabel: 'เอกสาร: รายงานบทที่ 1.pdf',
      authorId: 'adv-1',
      authorRole: 'ครูที่ปรึกษา',
      message: 'วัตถุประสงค์ข้อ 2 ควรระบุตัวชี้วัดให้ชัดเจนขึ้น เช่น แจ้งเตือนภายในกี่วินาทีเมื่อความชื้นต่ำกว่าเกณฑ์',
      createdAt: '2026-11-26 09:30',
      isNew: true
    },
    {
      id: 'cmt-2',
      projectId: 'prj-1',
      targetLabel: 'เอกสาร: รายงานบทที่ 1.pdf',
      authorId: 'stu-1',
      authorRole: 'นักเรียน',
      message: 'รับทราบครับ กำลังปรับแก้เกณฑ์ความชื้นและระยะเวลาแจ้งเตือนในฉบับถัดไป',
      createdAt: '2026-11-26 13:15',
      isNew: false
    }
  ],

  notifications: [
    {
      id: 'noti-1',
      userId: 'stu-1',
      type: 'ใกล้ครบกำหนด',
      title: 'งานใกล้ครบกำหนดส่ง',
      detail: 'ออกแบบโครงสร้างฐานข้อมูลและหน้าจอระบบ (กำหนดส่ง 2026-12-05)',
      projectId: 'prj-1',
      taskId: 'tsk-1',
      date: '2026-12-03',
      read: false
    },
    {
      id: 'noti-2',
      userId: 'stu-1',
      type: 'เลยกำหนด',
      title: 'งานเลยกำหนดส่ง',
      detail: 'จัดทำรายงานบทที่ 2 เอกสารและงานวิจัยที่เกี่ยวข้อง (กำหนดส่ง 2026-12-01)',
      projectId: 'prj-1',
      taskId: 'tsk-2',
      date: '2026-12-02',
      read: false
    },
    {
      id: 'noti-3',
      userId: 'stu-1',
      type: 'ข้อเสนอแนะใหม่',
      title: 'ข้อเสนอแนะใหม่จากครูที่ปรึกษา',
      detail: 'อ.สมชาย วิชาการ แสดงความคิดเห็นต่อ รายงานบทที่ 1.pdf',
      projectId: 'prj-1',
      taskId: null,
      date: '2026-11-26',
      read: true
    },
    {
      id: 'noti-4',
      userId: 'adv-1',
      type: 'เลยกำหนด',
      title: 'กลุ่มที่มีงานเลยกำหนด',
      detail: 'กลุ่ม EcoVision (ม.6/2): เก็บภาพตัวอย่างขวดพลาสติก 200 ภาพ (กำหนดส่ง 2026-11-30)',
      projectId: 'prj-3',
      taskId: 'tsk-4',
      date: '2026-12-01',
      read: false
    }
  ]
};
