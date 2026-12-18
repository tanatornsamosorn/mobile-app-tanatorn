# เอกสารออกแบบฐานข้อมูล: ระบบติดตามโครงงานนักเรียน

**ชื่อระบบ:** ระบบติดตามโครงงานนักเรียน (Student Project Tracking System)  
**ระบบจัดการฐานข้อมูล:** MySQL / MariaDB (รองรับ XAMPP)  
**Character Set / Collation:** `utf8mb4` / `utf8mb4_unicode_ci`  
**Storage Engine:** `InnoDB`  
**ไฟล์คำสั่ง SQL:** [schema.sql](file:///c:/xampp/htdocs/tanatorn%20-%20mba/schema.sql)  
**เอกสารอ้างอิง:** [Requirements.md](file:///c:/xampp/htdocs/tanatorn%20-%20mba/docs/ธนธรณ์%20สโมสร%20Requirements.md), [Design.md](file:///c:/xampp/htdocs/tanatorn%20-%20mba/docs/ธนธรณ์%20สโมสร%20Design.md)

---

## 1. สมมติฐานและขอบเขตการออกแบบ (Assumptions & Scope)

การออกแบบฐานข้อมูลนี้ยึดตามขอบเขตของโปรเจกต์ขนาดเล็กในระดับสถานศึกษา โดยไม่สร้างตารางหรือฟีเจอร์เกินกว่าที่ระบุใน Requirements ฉบับ 1.0 และกำหนดสมมติฐานดังนี้:

1. **ครูที่ปรึกษาหลัก 1 คนต่อโครงงาน:** ใน `Requirements.md` ระบุว่า "แต่ละโครงงานมีครูที่ปรึกษาอย่างน้อยหนึ่งคน" สำหรับรุ่นเริ่มต้นจึงกำหนดให้ 1 โครงงานมีครูที่ปรึกษาหลัก 1 คน (`advisor_id` ในตาราง `projects`) เพื่อลดความซับซ้อนของการ Join และสิทธิ์การเข้าถึง (สอดคล้องกับต้นแบบ `mock-data.js` และ `project-handler.php`) หากในอนาคตต้องการครูที่ปรึกษาร่วมหลายคน สามารถขยายเป็นตาราง `project_advisors` ได้
2. **การบันทึกความคืบหน้าของงาน:** เก็บสถานะ (`status`), เปอร์เซ็นต์ความคืบหน้า (`progress`) และหมายเหตุล่าสุด (`progress_note`) ไว้ในตาราง `tasks` โดยตรง เพื่อไม่ให้เกิดตาราง `task_logs` ที่ซับซ้อนเกินความจำเป็นสำหรับระบบขนาดเล็ก
3. **การเก็บไฟล์เอกสาร:** ไฟล์จริงจะถูกจัดเก็บไว้บนพื้นที่ไฟล์ของเซิร์ฟเวอร์ (เช่น `uploads/projects/{project_id}/`) ส่วนฐานข้อมูลเก็บเพียงชื่อไฟล์ พาธ ขนาดไฟล์ และประวัติฉบับ (`document_versions`) เพื่อแยกฉบับงานได้ชัดเจนตาม FR-06
4. **การแจ้งเตือนภายในระบบ:** เป็นการแจ้งเตือนบนหน้าเว็บเท่านั้น (In-app Notifications) ไม่มีการส่งอีเมลหรือ SMS ตามขอบเขตข้อ 6.1
5. **ไม่รวมการตัดเกรดและการยืมอุปกรณ์:** ไม่มีตารางสำหรับคะแนนประเมินผลหรือการยืม-คืนอุปกรณ์ตามขอบเขตที่กำหนด

---

## 2. การวิเคราะห์ข้อมูลที่ระบบจำเป็นต้องจัดเก็บ

จากการวิเคราะห์ Functional Requirements (FR-01 ถึง FR-10) และข้อมูลต้นแบบ ระบบจำเป็นต้องจัดเก็บข้อมูลหลัก 9 กลุ่ม ดังนี้:

1. **ข้อมูลผู้ใช้งานและสิทธิ์:** รหัสประจำตัว ชื่อ-นามสกุล อีเมล รหัสผ่านที่เข้ารหัส บทบาท (`student`, `advisor`, `admin`) ห้องเรียน/หน่วยงาน และสถานะบัญชี
2. **ข้อมูลโครงงาน:** ชื่อโครงงาน ชื่อกลุ่ม หลักการและเหตุผล วัตถุประสงค์ รายละเอียด ครูที่ปรึกษา ผู้สร้าง สถานะ ความคืบหน้ารวม และปีการศึกษา
3. **ข้อมูลสมาชิกโครงงาน:** ความเชื่อมโยงระหว่างโครงงานกับนักเรียน พร้อมระบุหน้าที่รับผิดชอบภายในกลุ่ม
4. **ข้อมูลแผนงานและความคืบหน้า:** รายการงานในโครงงาน รายละเอียด ผู้รับผิดชอบ วันเริ่มต้น วันกำหนดส่ง สถานะ เปอร์เซ็นต์ (0–100) และหมายเหตุล่าสุด
5. **ข้อมูลเอกสาร:** หัวข้อเอกสารหลักของโครงงาน และหมายเลขฉบับล่าสุด
6. **ข้อมูลประวัติการส่งไฟล์เอกสาร:** ประวัติไฟล์แต่ละฉบับ ชื่อไฟล์ พาธ ขนาดไฟล์ ผู้อัปโหลด หมายเหตุ และวันเวลาที่ส่ง
7. **ข้อมูลความคิดเห็นและข้อเสนอแนะ:** ข้อความจากครูที่ปรึกษาหรือนักเรียน โดยเชื่อมโยงกับโครงงาน และสามารถอ้างอิงเฉพาะงานหรือเอกสารได้
8. **ข้อมูลการแจ้งเตือน:** ผู้รับการแจ้งเตือน ประเภท (`due_soon`, `overdue`, `new_comment`) หัวข้อ รายละเอียด โครงงาน/งานที่เกี่ยวข้อง และสถานะการอ่าน
9. **ข้อมูลตั้งค่าพื้นฐานระบบ:** ปีการศึกษา นามสกุลไฟล์ที่อนุญาต ขนาดไฟล์สูงสุด และจำนวนวันแจ้งเตือนล่วงหน้า

---

## 3. ระบุ Entity, Attribute, Data Type และ Key

### 3.1 ตาราง `users` (ผู้ใช้งานระบบ)
ใช้จัดเก็บบัญชีนักเรียน ครูที่ปรึกษา และผู้ดูแลระบบ (รองรับ FR-01)

| Attribute | Data Type | Constraint / Key | คำอธิบาย |
|---|---|---|---|
| `id` | `INT UNSIGNED` | **PK**, `AUTO_INCREMENT` | รหัสอ้างอิงผู้ใช้ |
| `user_code` | `VARCHAR(20)` | `NOT NULL`, `UNIQUE` | รหัสประจำตัวนักเรียน/ครู/ผู้ดูแล |
| `full_name` | `VARCHAR(150)` | `NOT NULL` | ชื่อ-นามสกุล |
| `email` | `VARCHAR(150)` | `NOT NULL`, `UNIQUE` | อีเมลสำหรับเข้าสู่ระบบ |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | รหัสผ่านที่เข้ารหัสด้วย `password_hash()` |
| `role` | `ENUM('student','advisor','admin')` | `NOT NULL`, `DEFAULT 'student'` | บทบาทผู้ใช้งาน |
| `department_or_room` | `VARCHAR(100)` | `NULL` | ห้องเรียน หรือกลุ่มสาระฯ/หน่วยงาน |
| `status` | `ENUM('active','inactive')` | `NOT NULL`, `DEFAULT 'active'` | สถานะการใช้งานบัญชี |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | วันที่สร้างบัญชี |
| `updated_at` | `TIMESTAMP` | `NOT NULL`, `ON UPDATE CURRENT_TIMESTAMP` | วันที่แก้ไขล่าสุด |

### 3.2 ตาราง `projects` (โครงงาน)
ใช้จัดเก็บรายละเอียดโครงงานและครูที่ปรึกษาผู้รับผิดชอบ (รองรับ FR-02, FR-09, FR-10)

| Attribute | Data Type | Constraint / Key | คำอธิบาย |
|---|---|---|---|
| `id` | `INT UNSIGNED` | **PK**, `AUTO_INCREMENT` | รหัสอ้างอิงโครงงาน |
| `title` | `VARCHAR(255)` | `NOT NULL`, `INDEX` | ชื่อโครงงาน |
| `group_name` | `VARCHAR(150)` | `NOT NULL` | ชื่อกลุ่มนักเรียน |
| `rationale` | `TEXT` | `NOT NULL` | หลักการและเหตุผล |
| `objectives` | `TEXT` | `NULL` | วัตถุประสงค์ |
| `description` | `TEXT` | `NULL` | รายละเอียดโครงงาน |
| `advisor_id` | `INT UNSIGNED` | **FK** -> `users(id)`, `NOT NULL` | ครูที่ปรึกษาที่รับผิดชอบ |
| `created_by` | `INT UNSIGNED` | **FK** -> `users(id)`, `NULL` | ผู้สร้างโครงงาน |
| `status` | `ENUM('not_started','in_progress','completed')` | `NOT NULL`, `DEFAULT 'not_started'` | สถานะโครงงาน |
| `progress` | `TINYINT UNSIGNED` | `NOT NULL`, `DEFAULT 0`, `CHECK (0..100)` | ความคืบหน้ารวม (%) |
| `academic_year` | `VARCHAR(10)` | `NOT NULL`, `DEFAULT '2569'` | ปีการศึกษา |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | วันที่สร้างโครงงาน |
| `updated_at` | `TIMESTAMP` | `NOT NULL`, `ON UPDATE CURRENT_TIMESTAMP` | วันที่แก้ไขล่าสุด |

### 3.3 ตาราง `project_members` (สมาชิกและหน้าที่ในโครงงาน)
ตารางเชื่อมความสัมพันธ์แบบ Many-to-Many (M:N) ระหว่าง `projects` และ `users` (รองรับ FR-03)

| Attribute | Data Type | Constraint / Key | คำอธิบาย |
|---|---|---|---|
| `id` | `INT UNSIGNED` | **PK**, `AUTO_INCREMENT` | รหัสอ้างอิงสมาชิก |
| `project_id` | `INT UNSIGNED` | **FK** -> `projects(id)`, `NOT NULL` | รหัสโครงงาน |
| `user_id` | `INT UNSIGNED` | **FK** -> `users(id)`, `NOT NULL` | รหัสนักเรียนที่เป็นสมาชิก |
| `role_in_group` | `VARCHAR(120)` | `NOT NULL`, `DEFAULT 'สมาชิกกลุ่ม'` | หน้าที่รับผิดชอบภายในกลุ่ม |
| `joined_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | วันที่เข้าร่วมโครงงาน |
| *(Composite Unique)* | — | `UNIQUE (project_id, user_id)` | ป้องกันการเพิ่มสมาชิกซ้ำในโครงงานเดียว |

### 3.4 ตาราง `tasks` (รายการงานและความคืบหน้า)
ใช้จัดเก็บแผนงาน ผู้รับผิดชอบ วันกำหนดส่ง และความคืบหน้าของแต่ละงาน (รองรับ FR-04, FR-05, FR-08, FR-09)

| Attribute | Data Type | Constraint / Key | คำอธิบาย |
|---|---|---|---|
| `id` | `INT UNSIGNED` | **PK**, `AUTO_INCREMENT` | รหัสอ้างอิงงาน |
| `project_id` | `INT UNSIGNED` | **FK** -> `projects(id)`, `NOT NULL` | รหัสโครงงาน |
| `title` | `VARCHAR(255)` | `NOT NULL` | ชื่องาน |
| `description` | `TEXT` | `NULL` | รายละเอียดงาน |
| `assignee_id` | `INT UNSIGNED` | **FK** -> `users(id)`, `NULL` | ผู้รับผิดชอบงาน |
| `start_date` | `DATE` | `NULL` | วันเริ่มต้นงาน |
| `due_date` | `DATE` | `NOT NULL`, `INDEX` | วันกำหนดส่ง (`due_date >= start_date`) |
| `status` | `ENUM('not_started','in_progress','completed')` | `NOT NULL`, `DEFAULT 'not_started'` | สถานะงาน |
| `progress` | `TINYINT UNSIGNED` | `NOT NULL`, `DEFAULT 0`, `CHECK (0..100)` | เปอร์เซ็นต์ความคืบหน้า |
| `progress_note` | `TEXT` | `NULL` | หมายเหตุความคืบหน้าล่าสุด |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | วันที่สร้างงาน |
| `updated_at` | `TIMESTAMP` | `NOT NULL`, `ON UPDATE CURRENT_TIMESTAMP` | วันที่อัปเดตล่าสุด |

### 3.5 ตาราง `documents` (หัวข้อเอกสารโครงงาน)
ใช้จัดเก็บรายการเอกสารหลักของโครงงานเพื่อจัดกลุ่มประวัติการส่งฉบับงาน (รองรับ FR-06)

| Attribute | Data Type | Constraint / Key | คำอธิบาย |
|---|---|---|---|
| `id` | `INT UNSIGNED` | **PK**, `AUTO_INCREMENT` | รหัสอ้างอิงเอกสาร |
| `project_id` | `INT UNSIGNED` | **FK** -> `projects(id)`, `NOT NULL` | รหัสโครงงาน |
| `title` | `VARCHAR(255)` | `NOT NULL` | ชื่อเอกสาร (เช่น รายงานบทที่ 1) |
| `current_version` | `SMALLINT UNSIGNED` | `NOT NULL`, `DEFAULT 1` | เลขฉบับล่าสุด |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | วันที่สร้างรายการ |
| `updated_at` | `TIMESTAMP` | `NOT NULL`, `ON UPDATE CURRENT_TIMESTAMP` | วันที่อัปเดตฉบับล่าสุด |

### 3.6 ตาราง `document_versions` (ประวัติการส่งไฟล์เอกสาร)
ใช้จัดเก็บไฟล์แต่ละฉบับที่อัปโหลดเข้ามาภายใต้หัวข้อเอกสาร (รองรับ FR-06)

| Attribute | Data Type | Constraint / Key | คำอธิบาย |
|---|---|---|---|
| `id` | `INT UNSIGNED` | **PK**, `AUTO_INCREMENT` | รหัสอ้างอิงฉบับเอกสาร |
| `document_id` | `INT UNSIGNED` | **FK** -> `documents(id)`, `NOT NULL` | รหัสเอกสารหลัก |
| `version_no` | `SMALLINT UNSIGNED` | `NOT NULL` | หมายเลขฉบับ (`1, 2, 3, ...`) |
| `file_name` | `VARCHAR(255)` | `NOT NULL` | ชื่อไฟล์ต้นฉบับ |
| `file_path` | `VARCHAR(500)` | `NOT NULL` | พาธที่เก็บไฟล์บนเซิร์ฟเวอร์ |
| `file_size_bytes` | `INT UNSIGNED` | `NOT NULL` | ขนาดไฟล์ (Bytes) |
| `uploaded_by` | `INT UNSIGNED` | **FK** -> `users(id)`, `NOT NULL` | ผู้อัปโหลดไฟล์ |
| `version_note` | `VARCHAR(255)` | `NULL` | หมายเหตุการส่ง/แก้ไขในฉบับนี้ |
| `uploaded_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | วันเวลาที่ส่งไฟล์ |
| *(Composite Unique)* | — | `UNIQUE (document_id, version_no)` | ป้องกันเลขฉบับซ้ำในเอกสารเดียวกัน |

### 3.7 ตาราง `comments` (ความคิดเห็นและข้อเสนอแนะ)
ใช้จัดเก็บข้อเสนอแนะของครูที่ปรึกษาและการตอบกลับของนักเรียน (รองรับ FR-07)

| Attribute | Data Type | Constraint / Key | คำอธิบาย |
|---|---|---|---|
| `id` | `INT UNSIGNED` | **PK**, `AUTO_INCREMENT` | รหัสอ้างอิงความคิดเห็น |
| `project_id` | `INT UNSIGNED` | **FK** -> `projects(id)`, `NOT NULL` | รหัสโครงงาน |
| `task_id` | `INT UNSIGNED` | **FK** -> `tasks(id)`, `NULL` | อ้างอิงงาน (ถ้ามี) |
| `document_id` | `INT UNSIGNED` | **FK** -> `documents(id)`, `NULL` | อ้างอิงเอกสาร (ถ้ามี) |
| `author_id` | `INT UNSIGNED` | **FK** -> `users(id)`, `NOT NULL` | ผู้แสดงความคิดเห็น |
| `message` | `TEXT` | `NOT NULL` | ข้อความความคิดเห็น |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | วันเวลาที่แสดงความคิดเห็น |

### 3.8 ตาราง `notifications` (การแจ้งเตือนภายในระบบ)
ใช้จัดเก็บการแจ้งเตือนงานใกล้ครบกำหนด งานเลยกำหนด และข้อเสนอแนะใหม่ (รองรับ FR-08)

| Attribute | Data Type | Constraint / Key | คำอธิบาย |
|---|---|---|---|
| `id` | `INT UNSIGNED` | **PK**, `AUTO_INCREMENT` | รหัสอ้างอิงการแจ้งเตือน |
| `user_id` | `INT UNSIGNED` | **FK** -> `users(id)`, `NOT NULL` | ผู้รับการแจ้งเตือน |
| `type` | `ENUM('due_soon','overdue','new_comment')` | `NOT NULL` | ประเภทการแจ้งเตือน |
| `title` | `VARCHAR(200)` | `NOT NULL` | หัวข้อแจ้งเตือน |
| `detail` | `VARCHAR(500)` | `NOT NULL` | รายละเอียดแจ้งเตือน |
| `project_id` | `INT UNSIGNED` | **FK** -> `projects(id)`, `NULL` | โครงงานที่เกี่ยวข้อง |
| `task_id` | `INT UNSIGNED` | **FK** -> `tasks(id)`, `NULL` | งานที่เกี่ยวข้อง |
| `is_read` | `TINYINT(1)` | `NOT NULL`, `DEFAULT 0` | สถานะการอ่าน (`0`=ยังไม่อ่าน, `1`=อ่านแล้ว) |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | วันเวลาที่สร้างการแจ้งเตือน |

### 3.9 ตาราง `system_settings` (ค่าตั้งพื้นฐานระบบ)
ใช้เก็บค่าพารามิเตอร์ที่ผู้ดูแลระบบกำหนด (รองรับข้อสมมติ 6.2 และผู้ดูแลระบบ)

| Attribute | Data Type | Constraint / Key | คำอธิบาย |
|---|---|---|---|
| `setting_key` | `VARCHAR(50)` | **PK** | ชื่อคีย์การตั้งค่า |
| `setting_value` | `VARCHAR(255)` | `NOT NULL` | ค่าที่กำหนด |
| `description` | `VARCHAR(255)` | `NULL` | คำอธิบายการตั้งค่า |
| `updated_at` | `TIMESTAMP` | `NOT NULL`, `ON UPDATE CURRENT_TIMESTAMP` | วันที่แก้ไขล่าสุด |

---

## 4. ER Diagram

```mermaid
erDiagram
    USERS ||--o{ PROJECTS : "advises (advisor_id)"
    USERS ||--o{ PROJECTS : "creates (created_by)"
    USERS ||--o{ PROJECT_MEMBERS : "joins"
    PROJECTS ||--o{ PROJECT_MEMBERS : "has"
    PROJECTS ||--o{ TASKS : "contains"
    USERS ||--o{ TASKS : "assigned to"
    PROJECTS ||--o{ DOCUMENTS : "has"
    DOCUMENTS ||--o{ DOCUMENT_VERSIONS : "tracks versions"
    USERS ||--o{ DOCUMENT_VERSIONS : "uploads"
    PROJECTS ||--o{ COMMENTS : "receives"
    TASKS ||--o{ COMMENTS : "optional target"
    DOCUMENTS ||--o{ COMMENTS : "optional target"
    USERS ||--o{ COMMENTS : "writes"
    USERS ||--o{ NOTIFICATIONS : "receives"
    PROJECTS ||--o{ NOTIFICATIONS : "relates to"
    TASKS ||--o{ NOTIFICATIONS : "relates to"

    USERS {
        int id PK
        varchar user_code UK
        varchar full_name
        varchar email UK
        varchar password_hash
        enum role
        varchar department_or_room
        enum status
    }

    PROJECTS {
        int id PK
        varchar title
        varchar group_name
        text rationale
        text objectives
        text description
        int advisor_id FK
        int created_by FK
        enum status
        tinyint progress
        varchar academic_year
    }

    PROJECT_MEMBERS {
        int id PK
        int project_id FK
        int user_id FK
        varchar role_in_group
    }

    TASKS {
        int id PK
        int project_id FK
        varchar title
        text description
        int assignee_id FK
        date start_date
        date due_date
        enum status
        tinyint progress
        text progress_note
    }

    DOCUMENTS {
        int id PK
        int project_id FK
        varchar title
        smallint current_version
    }

    DOCUMENT_VERSIONS {
        int id PK
        int document_id FK
        smallint version_no
        varchar file_name
        varchar file_path
        int file_size_bytes
        int uploaded_by FK
        varchar version_note
        timestamp uploaded_at
    }

    COMMENTS {
        int id PK
        int project_id FK
        int task_id FK
        int document_id FK
        int author_id FK
        text message
        timestamp created_at
    }

    NOTIFICATIONS {
        int id PK
        int user_id FK
        enum type
        varchar title
        varchar detail
        int project_id FK
        int task_id FK
        tinyint is_read
    }

    SYSTEM_SETTINGS {
        varchar setting_key PK
        varchar setting_value
        varchar description
    }
```

---

## 5. เหตุผลของการออกแบบ (Design Rationale)

1. **ใช้ `INT UNSIGNED AUTO_INCREMENT` เป็น Primary Key:** แทนการใช้รหัสข้อความ (`stu-1`, `prj-1`) เพราะช่วยลดขนาดพื้นที่จัดเก็บ เพิ่มความเร็วในการสร้าง Index และการ Join ใน MySQL/MariaDB โดยยังคงเก็บ `user_code` (`660101`, `T-101`) เป็น Unique Business Key เพื่อใช้แสดงผลและค้นหา
2. **ใช้ `utf8mb4` และ `utf8mb4_unicode_ci`:** รองรับอักขระภาษาไทย สระบน-ล่าง วรรณยุกต์ และอักขระพิเศษได้อย่างสมบูรณ์ รวมถึงเรียงลำดับภาษาไทยได้ถูกต้อง
3. **แยก `documents` และ `document_versions` (Normalization 3NF):** ช่วยไม่ให้ชื่อหัวข้อเอกสารซ้ำซ้อนเมื่อนักเรียนส่งไฟล์แก้ไขหลายครั้ง สามารถคิวรีดูเฉพาะรายการเอกสารล่าสุดจาก `documents` ได้ทันที และดูประวัติย้อนหลังทุกฉบับจาก `document_versions`
4. **กำหนด Foreign Key และ `ON DELETE` อย่างเหมาะสม:**
   - ใช้ `ON DELETE CASCADE` สำหรับข้อมูลลูกที่อยู่ภายใต้โครงงาน (`project_members`, `tasks`, `documents`, `document_versions`, `comments`) เพื่อไม่ให้เกิดข้อมูลกำพร้า (Orphan Records) เมื่อลบโครงงาน
   - ใช้ `ON DELETE RESTRICT` กับ `projects.advisor_id` และ `document_versions.uploaded_by` เพื่อป้องกันการลบบัญชีครูที่ปรึกษาหรือผู้อัปโหลดโดยไม่ได้ตั้งใจขณะยังมีโครงงานรับผิดชอบอยู่
   - ใช้ `ON DELETE SET NULL` กับ `tasks.assignee_id` เพื่อให้งานยังคงอยู่แม้สมาชิกคนนั้นออกจากระบบหรือถูกลบ
5. **ใช้ `ENUM` ในฐานข้อมูล:** สำหรับคอลัมน์ที่มีค่าคงที่แน่นอน (`role`, `status`, `type`) ช่วยควบคุมความถูกต้องของข้อมูล (Domain Integrity) และประหยัดพื้นที่ โดยฝั่ง UI สามารถแปลงเป็นป้ายภาษาไทยได้ เช่น `'in_progress'` → `"กำลังดำเนินการ"`
6. **ไม่สร้างตารางแยกสำหรับแดชบอร์ดและรายงาน (FR-09, FR-10):** ข้อมูลสรุปจำนวนโครงงาน ความคืบหน้า งานใกล้ครบกำหนด และการค้นหา สามารถคำนวณจาก `SELECT`, `COUNT()`, `AVG()`, `JOIN` และ `WHERE` บนตารางหลักได้โดยตรง พร้อมสร้าง Index รองรับคอลัมน์ที่ใช้กรองบ่อย (`advisor_id`, `status`, `due_date`, `title`, `is_read`)

---

## 6. การตรวจสอบความสอดคล้องกับ Functional Requirements

| รหัส | ความต้องการหลัก | ตาราง/คอลัมน์ที่รองรับ | หมายเหตุ |
|---|---|---|---|
| **FR-01** | เข้าสู่ระบบและจัดการบัญชีตามบทบาท | `users` (`email`, `password_hash`, `role`, `status`) | รองรับ 3 บทบาท (`student`, `advisor`, `admin`) |
| **FR-02** | จัดการข้อมูลโครงงาน | `projects` (`title`, `group_name`, `rationale`, `objectives`, `description`, `advisor_id`) | เชื่อมครูที่ปรึกษาผ่าน `advisor_id` |
| **FR-03** | จัดการสมาชิกและหน้าที่ | `project_members` (`project_id`, `user_id`, `role_in_group`) | รองรับ M:N และป้องกันสมาชิกซ้ำด้วย `UNIQUE` |
| **FR-04** | วางแผนและกำหนดงาน | `tasks` (`title`, `description`, `assignee_id`, `start_date`, `due_date`) | มี `CHECK` ป้องกัน `due_date < start_date` |
| **FR-05** | บันทึกความคืบหน้า | `tasks` (`status`, `progress`, `progress_note`) และ `projects` (`status`, `progress`) | มี `CHECK (progress BETWEEN 0 AND 100)` |
| **FR-06** | ส่งและจัดเก็บเอกสาร | `documents` และ `document_versions` | แยกฉบับงานด้วย `version_no` พร้อมวันที่ส่งและหมายเหตุ |
| **FR-07** | แสดงความคิดเห็นและให้ข้อเสนอแนะ | `comments` (`project_id`, `task_id`, `document_id`, `author_id`, `message`) | คอมเมนต์ได้ทั้งระดับโครงงาน งาน หรือเอกสาร |
| **FR-08** | แจ้งเตือนกำหนดส่ง | `notifications` (`user_id`, `type`, `project_id`, `task_id`, `is_read`) และ `system_settings` (`notify_days_before`) | รองรับ `due_soon`, `overdue`, `new_comment` |
| **FR-09** | แสดงแดชบอร์ดและรายงาน | Query จาก `projects`, `tasks`, `project_members`, `users` | มี Index รองรับการนับและจัดกลุ่ม |
| **FR-10** | ค้นหาและกรองข้อมูล | Query + Index บน `projects(title, group_name, advisor_id, status)` | ค้นหาตามชื่อ กลุ่ม ครู หรือสถานะได้รวดเร็ว |

---

## 7. ข้อมูลจำลองและการนำเข้าฐานข้อมูล (XAMPP)

ไฟล์ [schema.sql](file:///c:/xampp/htdocs/tanatorn%20-%20mba/schema.sql) ประกอบด้วยคำสั่งสร้างฐานข้อมูล `student_project_tracking` ตารางทั้ง 9 ตาราง และข้อมูลจำลองสำหรับทดสอบที่สอดคล้องกับ [mock-data.js](file:///c:/xampp/htdocs/tanatorn%20-%20mba/js/mock-data.js) ได้แก่:
- **ผู้ใช้งาน 6 บัญชี:** นักเรียน 3 คน, ครูที่ปรึกษา 2 คน, ผู้ดูแลระบบ 1 คน
- **โครงงาน 4 โครงงาน** พร้อมสมาชิกกลุ่ม 6 รายการ
- **รายการงาน 4 งาน** ครอบคลุมสถานะกำลังดำเนินการ เสร็จสิ้น และเลยกำหนด
- **เอกสาร 2 เรื่อง** (รวม 3 ฉบับในประวัติการส่ง)
- **ความคิดเห็น 2 รายการ** และการแจ้งเตือน **4 รายการ**
- **ค่าตั้งระบบ 4 รายการ** (`academic_year`, `allowed_extensions`, `max_file_size_mb`, `notify_days_before`)

### วิธีนำเข้าใน XAMPP (phpMyAdmin)
1. เปิด **XAMPP Control Panel** และกด Start ที่ **Apache** และ **MySQL**
2. เปิดเบราว์เซอร์ไปที่ `http://localhost/phpmyadmin`
3. ไปที่แท็บ **Import (นำเข้า)**
4. เลือกไฟล์ `schema.sql` จากโฟลเดอร์โปรเจกต์ แล้วกด **Import / Go**
5. ระบบจะสร้างฐานข้อมูล `student_project_tracking` พร้อมตารางและข้อมูลจำลองให้พร้อมใช้งานทันที
