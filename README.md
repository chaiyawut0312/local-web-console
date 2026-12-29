# Local Web Console

**ระบบจัดการไฟล์และให้บริการเว็บไซต์ภายในเครื่องผ่าน Web Browser**

Local Web Console เป็นเครื่องมือสำหรับจัดการไฟล์เว็บไซต์และเปิดให้บริการเว็บไซต์ผ่าน Web Browser พัฒนาด้วย Node.js และ Express ช่วยให้สามารถสร้าง อัปโหลด แก้ไข จัดระเบียบ และเผยแพร่ไฟล์เว็บไซต์ได้จากหน้า Console โดยไม่จำเป็นต้องจัดการไฟล์ผ่าน Terminal โดยตรง

---

## ✨ Features

### 📁 File Management
- แสดงรายการไฟล์และโฟลเดอร์ผ่าน File Explorer
- แสดงโครงสร้างไฟล์แบบ Tree View พร้อมยุบและขยายโฟลเดอร์
- ค้นหาไฟล์และโฟลเดอร์ผ่าน Go to file
- สร้างไฟล์และโฟลเดอร์ใหม่
- อัปโหลดไฟล์และโฟลเดอร์พร้อมรักษาโครงสร้างโฟลเดอร์ย่อย
- เปลี่ยนชื่อไฟล์และโฟลเดอร์
- ย้ายไฟล์และโฟลเดอร์
- ลบไฟล์และโฟลเดอร์

### 📝 Online File Editor
- เปิดอ่านไฟล์ข้อความผ่าน Browser
- แก้ไขไฟล์ UTF-8 ได้โดยตรงจาก Console
- รองรับการแก้ไข HTML, CSS และ JavaScript
- ใช้ CodeMirror เป็น Code Editor
- บันทึกไฟล์ด้วยปุ่ม Save
- รองรับคีย์ลัด `Ctrl + S` และ `Cmd + S`

### 🌐 Website Hosting
- ให้บริการเว็บไซต์จากโฟลเดอร์ `web/`
- เปิดไฟล์ HTML ผ่าน URL ของเว็บไซต์
- กำหนด URL Path ของเว็บไซต์ได้
- กำหนดหมายเลข Port ของ Server ได้ผ่าน Environment Variables
- เปิดหรือปิดการเผยแพร่ไฟล์ผ่านสถานะ Active / Inactive

### 🔄 File Publishing Control
- ไฟล์ใหม่มีสถานะ Active เป็นค่าเริ่มต้น
- ไฟล์ Active สามารถเข้าถึงผ่าน URL ของเว็บไซต์ได้
- ไฟล์ Inactive จะตอบกลับ HTTP 404 เมื่อเข้าถึงผ่าน URL เว็บไซต์
- ไฟล์ Inactive ยังคงอยู่ในระบบและสามารถจัดการผ่าน Console ได้
- สามารถเปลี่ยนสถานะกลับเป็น Active เพื่อเผยแพร่ไฟล์อีกครั้ง

### 📋 Activity Log
- บันทึกประวัติการเปลี่ยนแปลงไฟล์และโฟลเดอร์
- บันทึกการสร้าง แก้ไข อัปโหลด เปลี่ยนชื่อ ย้าย และลบ
- บันทึกการเปลี่ยนสถานะ Active / Inactive
- บันทึกทั้งรายการที่ดำเนินการสำเร็จและไม่สำเร็จ
- จัดเก็บประวัติในรูปแบบ JSON Lines

---

## 🛠️ Technology Stack

| Technology | Description |
|---|---|
| Node.js | JavaScript Runtime |
| Express.js | Web Server Framework |
| Multer | File Upload Handling |
| dotenv | Environment Configuration |
| CodeMirror | Online Code Editor |
| HTML / CSS / JavaScript | Frontend Development |
| Font Awesome 4.7 | Icon Library |

---

## 📋 Requirements

ก่อนติดตั้งโปรเจกต์ ต้องมีโปรแกรมดังต่อไปนี้

- Node.js 18 หรือใหม่กว่า
- npm
- Web Browser รุ่นปัจจุบัน

ตรวจสอบเวอร์ชัน Node.js และ npm:

```bash
node -v
npm -v
```

---

## 🚀 Installation

### 1. Clone Repository

```bash
git clone https://github.com/chaiyawut0312/local-web-console.git
```

### 2. เข้าไปยังโฟลเดอร์โปรเจกต์

```bash
cd local-web-console
```

### 3. ติดตั้ง Dependencies

```bash
npm install
```

### 4. สร้างไฟล์ Environment Configuration

**Windows PowerShell**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux**

```bash
cp .env.example .env
```

### 5. เริ่มต้น Server

```bash
npm start
```

เมื่อ Server เริ่มทำงานแล้ว สามารถเปิดใช้งานผ่าน Browser ได้ทันที

---

## 🌍 Access URLs

ค่าเริ่มต้นของระบบใช้ Port `3000`

| Service | URL |
|---|---|
| Management Console | http://localhost:3000/console |
| Website | http://localhost:3000/web |

**Management Console**

ใช้สำหรับจัดการไฟล์เว็บไซต์ สร้างไฟล์ อัปโหลด แก้ไข และควบคุมการเผยแพร่

**Website**

ใช้สำหรับเข้าชมเว็บไซต์ที่อยู่ภายในโฟลเดอร์ `web/`

---

## ⚙️ Configuration

สามารถกำหนดค่าการทำงานของระบบได้จากไฟล์ `.env`

```env
PORT=3000
WEB_PATH=/web
```

### Environment Variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Port สำหรับ Web Server |
| `WEB_PATH` | `/web` | URL Path สำหรับเว็บไซต์ |

### Custom Website Path

สามารถเปลี่ยน URL Path ของเว็บไซต์ได้ตามต้องการ

ตัวอย่าง:

```env
PORT=3000
WEB_PATH=/mysite
```

หลังจาก Restart Server เว็บไซต์จะสามารถเข้าถึงได้ที่:

```text
http://localhost:3000/mysite
```

**ข้อกำหนดของ WEB_PATH**

- รองรับตัวอักษรภาษาอังกฤษ ตัวเลข เครื่องหมาย `-` และ `_`
- รองรับ URL Path หลายระดับ
- ไม่สามารถใช้ Path ที่ขึ้นต้นด้วย `/console` หรือ `/api`
- ไฟล์เว็บไซต์ยังคงจัดเก็บอยู่ในโฟลเดอร์ `web/`

หมายเหตุ: ต้อง Restart Server หลังจากแก้ไขไฟล์ `.env`

---

## 📖 Usage Guide

### 1. File Explorer

เปิด Management Console เพื่อใช้งาน File Explorer

สามารถดำเนินการได้ดังนี้:

- เลือกโฟลเดอร์เพื่อดูไฟล์ภายใน
- ยุบหรือขยายโครงสร้างโฟลเดอร์
- ค้นหาไฟล์ผ่าน Go to file
- ใช้ Add file เพื่อสร้างไฟล์หรือโฟลเดอร์
- อัปโหลดไฟล์หรือโฟลเดอร์จากเครื่อง
- ใช้เมนูข้างรายการไฟล์เพื่อจัดการไฟล์

### 2. Edit Files

1. เลือกไฟล์ข้อความที่ต้องการแก้ไข
2. ระบบจะแสดงเนื้อหาของไฟล์
3. เลือก Edit เพื่อเข้าสู่โหมดแก้ไข
4. แก้ไขเนื้อหาผ่าน Code Editor
5. กด Save เพื่อบันทึก

สามารถใช้คีย์ลัด `Ctrl + S` หรือ `Cmd + S` เพื่อบันทึกได้เช่นกัน

### 3. Publish / Unpublish Files

ระบบใช้สถานะ Active และ Inactive ในการควบคุมการเผยแพร่ไฟล์

| Status | Description |
|---|---|
| Active | สามารถเข้าถึงไฟล์ผ่าน URL ของเว็บไซต์ได้ |
| Inactive | ไม่สามารถเข้าถึงไฟล์ผ่าน URL เว็บไซต์ โดยจะตอบกลับ HTTP 404 |

การเปลี่ยนสถานะเป็น Inactive จะไม่ลบไฟล์ออกจากระบบ สามารถเปิดใช้งานและแก้ไขผ่าน Console ได้ตามปกติ

### 4. Activity Log

Activity Log ใช้สำหรับตรวจสอบประวัติการเปลี่ยนแปลงไฟล์และโฟลเดอร์

รายการที่บันทึก ได้แก่:

- Create File / Folder
- Upload File / Folder
- Edit File
- Rename Item
- Move Item
- Delete Item
- Change File Status

**หมายเหตุ:** การเปิด Console การค้นหา การอ่านไฟล์ การเรียกดู Activity Log และการเข้าชมเว็บไซต์ จะไม่ถูกบันทึกเป็น Activity Log

---

## 📂 Project Structure

```text
local-web-console/
│
├── console/                  # Management Console Interface
│
├── web/                      # Website Root Directory
│   ├── index.html            # Welcome Page
│   └── login.html             # Standalone Login UI Preview
│
├── storage/                  # Runtime Data
│   ├── file-states.json      # File Publishing States
│   └── logs/
│       └── console-activity.jsonl
│                               # Activity History
│
├── server.js                 # Express Server & File Management API
│
├── .env                      # Local Environment Configuration
├── .env.example              # Environment Configuration Template
│
├── package.json              # Dependencies & Scripts
├── package-lock.json         # Dependency Lock File
│
└── README.md                 # Project Documentation
```

หมายเหตุ: ไฟล์และโฟลเดอร์ภายใน `storage/` เป็นข้อมูล Runtime ที่ระบบสร้างและใช้งานตามการทำงานจริง

---

## 📌 Limitations & Notes

- รองรับการอัปโหลดไฟล์ขนาดไม่เกิน **20 MB ต่อไฟล์**
- การอัปโหลดโฟลเดอร์จะรักษาโครงสร้างโฟลเดอร์ย่อย แต่ไม่รวมโฟลเดอร์ว่าง
- การอัปโหลดไฟล์ที่มีชื่อซ้ำจะไม่เขียนทับไฟล์เดิม
- Online Editor รองรับไฟล์ข้อความ UTF-8 ขนาดไม่เกิน **2 MB**
- Server ทำงานและรับการเชื่อมต่อบนเครื่อง Local
- หน้า `login.html` เป็นเพียง UI Preview แบบ Standalone ไม่ได้เชื่อมต่อกับระบบ Console หรือระบบ Authentication
- ข้อมูลสถานะไฟล์และประวัติการใช้งานจัดเก็บใน `storage/`
- ควรสำรองข้อมูล `storage/` หากต้องการเก็บประวัติและสถานะไฟล์เดิม

### Security Considerations

โปรเจกต์นี้ออกแบบมาสำหรับการใช้งานภายในเครื่องเป็นหลัก

- ไม่ควรเปิดเผย Management Console สู่เครือข่ายสาธารณะโดยไม่มีระบบ Authentication และมาตรการรักษาความปลอดภัยเพิ่มเติม
- ควรจำกัดการเข้าถึงเครื่องที่ติดตั้ง Server
- ควรสำรองข้อมูลเว็บไซต์และ Runtime Data อย่างสม่ำเสมอ

---

## 🔧 Available Commands

| Command | Description |
|---|---|
| `npm install` | ติดตั้ง Dependencies |
| `npm start` | เริ่มต้น Local Web Server |

---

## 📄 License

โปรดตรวจสอบเงื่อนไขการใช้งานและ License ของ Repository ก่อนนำไปเผยแพร่หรือใช้งานต่อ

---

## 👨‍💻 Author

**chaiyawut0312**

GitHub: https://github.com/chaiyawut0312

**Project:** Local Web Console

Repository: https://github.com/chaiyawut0312/local-web-console

---

<p align="center">
  Built with Node.js & Express
</p>
