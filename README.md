# Local Web Console

[English](#english) | [ภาษาไทย](#ภาษาไทย)

### English

A local website hosting and file management console built with Node.js and Express. Browse, upload, edit, organize, and publish website files from a browser.

### Features

- File manager with a collapsible file tree and file search
- Create, upload, rename, move, and delete files and folders
- Upload folders while preserving nested paths
- Edit UTF-8 text files in the browser
- Open HTML files in the website from the file tree
- Set files Active or Inactive. Inactive files return 404 on website URLs and remain manageable in the Console
- View an activity log of file changes
- Configure the website URL path and server port through .env

### Requirements

- Node.js 18 or later
- npm

### Installation

Clone or download the repository, open a terminal in the project directory, and run

```sh
npm install
```

Copy the example environment file to .env.

On Windows PowerShell

```powershell
Copy-Item .env.example .env
```

On macOS or Linux

```sh
cp .env.example .env
```

Start the server.

```sh
npm start
```

Open the Console at http://localhost:3000/console

Open the website at http://localhost:3000/web

### Configuration

Edit .env to change the port or website URL path.

```env
PORT=3000
WEB_PATH=/web
```

For example, setting WEB_PATH=/mysite makes the website available at http://localhost:3000/mysite. Restart the server after changing .env.

WEB_PATH accepts URL segments containing letters, numbers, hyphens, and underscores. It cannot start with /console or /api. Website files remain in the web/ directory.

### Using the Console

#### File manager

Use the sidebar to browse folders or search with Go to file. Select Add file to create a file or folder, or upload files and folders. Use the menu beside a file to rename, move, delete, or change its status.

Select a text file to view it, then choose Edit to make changes. Save with the Save button or Ctrl+S / Cmd+S.

#### Publishing files

Files are Active by default. Set a file to Inactive to make its website URL return 404. The file remains available in the Console. Set it back to Active to publish it again.

#### Activity log

The Activity log records file and folder changes, including failed attempts. Opening the Console, browsing, searching, reading files, and viewing the log do not create entries. Website visits are not logged.

### Project structure

```text
local-web-console/
├── console/                 # Console interface and browser scripts
├── web/                     # Website files
│   ├── index.html           # Welcome page
│   └── login.html           # Standalone UI preview
├── storage/                 # Runtime file states and activity logs
├── server.js                # Express server and file operations
├── .env.example             # Example configuration
├── package.json             # Dependencies and start command
└── package-lock.json        # Dependency lockfile
```

### Notes

- Uploads are limited to 20 MB per file. Folder uploads preserve nested files but do not include empty folders.
- Existing files are not overwritten by uploads.
- The text editor supports UTF-8 files up to 2 MB.
- The server listens on the local machine. The login page is a standalone visual preview and is not connected to the Console.
- Runtime logs and file status data are stored in storage/. Keep them if you need to preserve your local history and labels.

---

## ภาษาไทย

Local Web Console คือระบบให้บริการเว็บไซต์และจัดการไฟล์บนเครื่อง พัฒนาด้วย Node.js และ Express สามารถอัปโหลด แก้ไข จัดระเบียบ และเผยแพร่ไฟล์เว็บไซต์ผ่านเบราว์เซอร์ได้

### ความสามารถ

- จัดการไฟล์ผ่านแถบโฟลเดอร์และค้นหาไฟล์
- สร้าง อัปโหลด เปลี่ยนชื่อ ย้าย และลบไฟล์หรือโฟลเดอร์
- อัปโหลดโฟลเดอร์พร้อมโครงสร้างโฟลเดอร์ย่อย
- แก้ไขไฟล์ข้อความ UTF-8 ในเบราว์เซอร์
- เปิดไฟล์ HTML ในหน้าเว็บไซต์จากแถบไฟล์
- ตั้งสถานะ Active หรือ Inactive โดยไฟล์ Inactive จะตอบกลับ 404 บนเว็บไซต์ แต่ยังจัดการผ่าน Console ได้
- ดูประวัติการเปลี่ยนแปลงใน Activity log
- ตั้งค่าพอร์ตและ URL ของเว็บไซต์ผ่าน .env

### สิ่งที่ต้องมี

- Node.js 18 ขึ้นไป
- npm

### การติดตั้ง

ดาวน์โหลดหรือ Clone โครงการ แล้วเปิด Terminal ในโฟลเดอร์โครงการ

```sh
npm install
```

คัดลอกไฟล์ตัวอย่างเป็น .env

บน Windows PowerShell

```powershell
Copy-Item .env.example .env
```

บน macOS หรือ Linux

```sh
cp .env.example .env
```

เริ่มต้น Server

```sh
npm start
```

- Console อยู่ที่ http://localhost:3000/console
- เว็บไซต์อยู่ที่ http://localhost:3000/web

### การตั้งค่า

แก้ไข .env เพื่อเปลี่ยนพอร์ตและ URL ของเว็บไซต์

```env
PORT=3000
WEB_PATH=/web
```

ตัวอย่าง หากตั้ง WEB_PATH=/mysite เว็บไซต์จะอยู่ที่ http://localhost:3000/mysite ให้รีสตาร์ต Server หลังแก้ไข .env

WEB_PATH รองรับตัวอักษร ตัวเลข ขีดกลาง และขีดล่างในแต่ละส่วนของ URL โดยห้ามขึ้นต้นด้วย /console หรือ /api ไฟล์เว็บไซต์ยังอยู่ในโฟลเดอร์ web/

### การใช้งาน Console

#### จัดการไฟล์

ใช้แถบด้านซ้ายเพื่อเปิดโฟลเดอร์หรือค้นหาผ่าน Go to file เลือก Add file เพื่อสร้างหรืออัปโหลดไฟล์และโฟลเดอร์ ใช้เมนูข้างไฟล์เพื่อเปลี่ยนชื่อ ย้าย ลบ หรือเปลี่ยนสถานะ

คลิกไฟล์ข้อความเพื่อดูเนื้อหา เลือก Edit เพื่อแก้ไข และกด Save หรือ Ctrl+S / Cmd+S เพื่อบันทึก

#### เผยแพร่ไฟล์

ไฟล์ใหม่มีสถานะ Active เป็นค่าเริ่มต้น เมื่อเปลี่ยนเป็น Inactive การเปิด URL ของไฟล์บนเว็บไซต์จะได้ 404 แต่ยังเปิดและแก้ไขไฟล์ผ่าน Console ได้ เปลี่ยนกลับเป็น Active เพื่อเผยแพร่อีกครั้ง

#### Activity log

บันทึกการเปลี่ยนแปลงไฟล์และโฟลเดอร์ รวมถึงรายการที่ทำไม่สำเร็จ การเปิด Console ดูไฟล์ ค้นหา และดู Log จะไม่สร้างรายการใหม่ และไม่มีการบันทึกการเข้าชมเว็บไซต์

### โครงสร้างโครงการ

```text
local-web-console/
├── console/                 # หน้าตาและสคริปต์ของ Console
├── web/                     # ไฟล์เว็บไซต์
│   ├── index.html           # หน้า Welcome
│   └── login.html           # ตัวอย่างหน้าตา Login
├── storage/                 # สถานะไฟล์และ Activity Log
├── server.js                # Express Server
├── .env.example             # ตัวอย่างการตั้งค่า
├── package.json             # แพ็กเกจและคำสั่งเริ่มต้น
└── package-lock.json        # เวอร์ชันแพ็กเกจที่ล็อกไว้
```

### หมายเหตุ

- อัปโหลดได้ไม่เกิน 20 MB ต่อไฟล์ การอัปโหลดโฟลเดอร์ไม่รวมโฟลเดอร์ว่าง
- การอัปโหลดจะไม่เขียนทับไฟล์ชื่อซ้ำ
- ตัวแก้ไขรองรับไฟล์ข้อความ UTF-8 ไม่เกิน 2 MB
- Server รับการเชื่อมต่อบนเครื่อง local หน้า Login เป็นเพียงตัวอย่าง UI และยังไม่เชื่อมกับ Console
- หากต้องการเก็บประวัติและสถานะเดิม ให้สำรองโฟลเดอร์ storage/

---

*ใน version นี้หน้า console ไม่มีระบบ authentication*