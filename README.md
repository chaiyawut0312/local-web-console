# Local Web Console

**A local website hosting and file management console built with Node.js and Express.**

Browse, upload, edit, organize, and publish website files directly from your browser through a clean and intuitive web interface.

[ภาษาไทย](#ภาษาไทย) | [English](#english)

---

# English

## Overview

Local Web Console is a lightweight local web hosting and file management application. It provides a browser-based interface for managing website files without requiring direct access to the filesystem.

The application consists of two main parts:

- **Console:** A browser-based file manager for managing website files and folders.
- **Website:** A static website hosting service that publishes files from the `web/` directory.

The server runs locally on your machine and is built with Node.js and Express.

## Features

### File Management
- Browse files and folders using a collapsible file tree.
- Search files and folders by name.
- Create new files and folders.
- Upload multiple files.
- Upload folders while preserving nested directory structures.
- Rename files and folders.
- Move files and folders.
- Delete files and folders.
- View file modification dates.

### File Editor
- Edit UTF-8 text files directly in the browser.
- Syntax highlighting and code editing powered by CodeMirror.
- Support for HTML, CSS, and JavaScript.
- Save changes using the Save button or `Ctrl + S` / `Cmd + S`.
- Detect file changes before saving to help prevent accidental overwrites.

### Website Publishing
- Serve static website files directly from the `web/` directory.
- Open HTML files from the Console.
- Control publication status using Active and Inactive states.
- Inactive files return HTTP 404 when accessed through the website.
- Inactive files remain accessible through the Console for editing and management.
- New files are Active by default.

### Activity Log
- Record file and folder changes.
- Track successful and failed modification operations.
- View activity history through the Console.
- Record timestamps and relevant file information.

### Server Configuration
- Configure the server port through `.env`.
- Configure the website URL path through `.env`.
- Use the default configuration without requiring a custom environment file.

## Requirements

- Node.js 18 or later
- npm

Check your installed versions:

```bash
node --version
npm --version
```

## Installation

Clone the repository:

```bash
git clone https://github.com/chaiyawut0312/local-web-console.git
```

Navigate to the project directory:

```bash
cd local-web-console
```

Install dependencies:

```bash
npm install
```

## Configuration

Create a `.env` file in the project root directory if you want to customize the server settings.

Example:

```env
PORT=3000
WEB_PATH=/web
```

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | HTTP server port |
| `WEB_PATH` | `/web` | Website URL path |

The `WEB_PATH` setting supports letters, numbers, hyphens, and underscores.

It cannot start with `/console` or `/api`.

Example:

```env
PORT=3000
WEB_PATH=/mysite
```

The website will then be available at:

`http://localhost:3000/mysite`

Restart the server after changing the configuration.

## Start the Server

Run:

```bash
npm start
```

The application will start on:

| Service | URL |
|---|---|
| Console | http://localhost:3000/console |
| Website | http://localhost:3000/web |

If you change `PORT` or `WEB_PATH`, use the configured values instead.

## Using the Console

### File Manager

Use the sidebar to browse the website directory.

Available operations:

- Add File
- Add Folder
- Upload Files
- Upload Folder
- Rename
- Move
- Delete
- Change File Status

Use the file search feature to locate files and folders quickly.

### Editing Files

1. Select a text file from the file tree.
2. Choose **Edit**.
3. Modify the content in the editor.
4. Select **Save** or press `Ctrl + S` / `Cmd + S`.

The editor supports UTF-8 text files up to 2 MB.

Binary files and unsupported text encodings cannot be edited.

### Publishing Files

Files are Active by default.

Change a file to Inactive when you want to temporarily remove it from the published website.

- **Active:** The file can be accessed through its website URL.
- **Inactive:** The website returns HTTP 404 for the file.

The file is not deleted and remains available in the Console.

### Activity Log

The Activity Log records file and folder modification operations, including:

- File creation
- File editing
- File uploads
- Folder creation
- Folder uploads
- Rename operations
- Move operations
- Delete operations
- File status changes

Browsing, searching, reading files, opening the Console, and viewing logs do not create activity entries.

Website visits are not logged.

## Security Notice

**The Console currently does not implement an authentication system.**

- The Console does not require users to log in before accessing file management functions.
- Anyone who can access the Console can manage files and folders.
- The application is intended for trusted local environments only.
- Do not expose the Console to public networks or the Internet.
- Restrict access to the application to trusted users only.

Authentication is not currently implemented.

## Project Structure

```text
local-web-console/
│
├── console/
│   ├── index.html
│   └── ...
│
├── web/
│   ├── index.html
│   ├── login.html
│   └── ...
│
├── storage/
│   ├── file-states.json
│   └── logs/
│       └── console-activity.jsonl
│
├── server.js
├── package.json
├── package-lock.json
├── .env
└── README.md
```

| File / Directory | Description |
|---|---|
| `console/` | Console interface and browser scripts |
| `web/` | Website files served by the server |
| `storage/` | Runtime file states and activity logs |
| `server.js` | Express server and file management operations |
| `package.json` | Project dependencies and npm scripts |
| `package-lock.json` | Locked dependency versions |
| `.env` | Optional server configuration |
| `README.md` | Project documentation |

The `storage/` directory and its runtime files are created automatically when required.

## Technical Details

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Backend | Express.js |
| File Upload | Multer |
| Code Editor | CodeMirror |
| Environment Configuration | dotenv |
| Icons | Font Awesome |
| Frontend | HTML, CSS, JavaScript |

## Limitations

- Maximum upload size: 20 MB per file.
- Maximum number of uploaded files per upload request: 20.
- Existing files are not overwritten during uploads.
- Folder uploads preserve nested file paths but do not include empty folders.
- Text editor supports UTF-8 files up to 2 MB.
- The server listens on `127.0.0.1` and is intended for local-machine access.
- The `login.html` page is a standalone UI preview and is not connected to the Console.
- No authentication system is currently implemented for the Console.

## Data and Backup

Runtime information is stored in the `storage/` directory.

Back up this directory if you want to preserve:

- File Active / Inactive states.
- Console activity history.

Back up the `web/` directory separately to preserve your website content.

---

# ภาษาไทย

## ภาพรวมโครงการ

**Local Web Console** คือระบบให้บริการเว็บไซต์และจัดการไฟล์ภายในเครื่อง พัฒนาด้วย Node.js และ Express โดยสามารถจัดการไฟล์เว็บไซต์ผ่านเว็บเบราว์เซอร์ได้โดยไม่จำเป็นต้องเข้าไปจัดการไฟล์ผ่าน File Explorer โดยตรง

ระบบแบ่งออกเป็น 2 ส่วนหลัก:

- **Console:** หน้าจัดการไฟล์และโฟลเดอร์ผ่านเว็บเบราว์เซอร์
- **Website:** ระบบให้บริการเว็บไซต์แบบ Static โดยใช้ไฟล์จากโฟลเดอร์ `web/`

Server ทำงานภายในเครื่องด้วย Node.js และ Express

## ความสามารถของระบบ

### 1. ระบบจัดการไฟล์ (File Management)

- แสดงรายการไฟล์และโฟลเดอร์ผ่าน File Tree
- เปิดและยุบโฟลเดอร์ได้
- ค้นหาไฟล์และโฟลเดอร์
- สร้างไฟล์ใหม่
- สร้างโฟลเดอร์ใหม่
- อัปโหลดไฟล์หลายไฟล์
- อัปโหลดโฟลเดอร์พร้อมโครงสร้างโฟลเดอร์ย่อย
- เปลี่ยนชื่อไฟล์และโฟลเดอร์
- ย้ายไฟล์และโฟลเดอร์
- ลบไฟล์และโฟลเดอร์
- แสดงวันที่แก้ไขไฟล์ล่าสุด

### 2. ระบบแก้ไขไฟล์ (File Editor)

- แก้ไขไฟล์ UTF-8 ผ่านเว็บเบราว์เซอร์
- ใช้ CodeMirror เป็น Code Editor
- รองรับ Syntax Highlighting สำหรับ HTML, CSS และ JavaScript
- บันทึกไฟล์ผ่านปุ่ม Save
- รองรับคีย์ลัด `Ctrl + S` / `Cmd + S`
- ตรวจสอบการเปลี่ยนแปลงของไฟล์ก่อนบันทึก เพื่อป้องกันการเขียนทับข้อมูลที่มีการแก้ไขจากภายนอก

### 3. ระบบเผยแพร่เว็บไซต์ (Website Publishing)

- ให้บริการเว็บไซต์จากโฟลเดอร์ `web/`
- เปิดไฟล์ HTML จาก File Tree ได้
- กำหนดสถานะ Active และ Inactive ให้แต่ละไฟล์
- ไฟล์ Inactive จะตอบกลับ HTTP 404 เมื่อเข้าผ่าน URL เว็บไซต์
- ไฟล์ Inactive ยังคงอยู่ในระบบและสามารถจัดการผ่าน Console ได้
- ไฟล์ใหม่มีสถานะ Active เป็นค่าเริ่มต้น

### 4. ระบบบันทึกประวัติ (Activity Log)

- บันทึกการเปลี่ยนแปลงไฟล์และโฟลเดอร์
- บันทึกทั้งรายการที่สำเร็จและไม่สำเร็จ
- แสดงวันและเวลาที่เกิดรายการ
- แสดงข้อมูลไฟล์ที่เกี่ยวข้องกับการเปลี่ยนแปลง

### 5. ระบบตั้งค่า Server

- กำหนด Port ผ่านไฟล์ `.env`
- กำหนด URL Path ของเว็บไซต์ผ่านไฟล์ `.env`
- สามารถใช้ค่าเริ่มต้นได้โดยไม่จำเป็นต้องสร้างไฟล์ตั้งค่าเอง

## สิ่งที่ต้องมี

- Node.js เวอร์ชัน 18 ขึ้นไป
- npm

ตรวจสอบเวอร์ชัน:

```bash
node --version
npm --version
```

## การติดตั้ง

ดาวน์โหลดโครงการ:

```bash
git clone https://github.com/chaiyawut0312/local-web-console.git
```

เข้าไปยังโฟลเดอร์โครงการ:

```bash
cd local-web-console
```

ติดตั้ง Dependencies:

```bash
npm install
```

## การตั้งค่า

สร้างไฟล์ `.env` ในโฟลเดอร์หลักของโครงการ หากต้องการกำหนดค่า Server เอง

ตัวอย่าง:

```env
PORT=3000
WEB_PATH=/web
```

| ตัวแปร | ค่าเริ่มต้น | รายละเอียด |
|---|---|---|
| `PORT` | `3000` | พอร์ตของ HTTP Server |
| `WEB_PATH` | `/web` | URL Path สำหรับเว็บไซต์ |

รองรับตัวอักษร ตัวเลข ขีดกลาง และขีดล่างใน URL Path

ไม่อนุญาตให้ขึ้นต้นด้วย `/console` หรือ `/api`

ตัวอย่าง:

```env
PORT=3000
WEB_PATH=/mysite
```

เว็บไซต์จะสามารถเข้าใช้งานได้ที่:

`http://localhost:3000/mysite`

หลังจากเปลี่ยนการตั้งค่า ต้อง Restart Server

## การเริ่มต้นใช้งาน

รันคำสั่ง:

```bash
npm start
```

เมื่อ Server ทำงานแล้ว สามารถเข้าใช้งานได้ดังนี้:

| ระบบ | URL |
|---|---|
| Console | http://localhost:3000/console |
| Website | http://localhost:3000/web |

หากมีการเปลี่ยน `PORT` หรือ `WEB_PATH` ให้ใช้ค่าที่กำหนดไว้แทน

## วิธีใช้งาน Console

### ระบบจัดการไฟล์

ใช้แถบด้านซ้ายเพื่อเปิดดูไฟล์และโฟลเดอร์

คำสั่งที่รองรับ:

- Add File — สร้างไฟล์
- Add Folder — สร้างโฟลเดอร์
- Upload Files — อัปโหลดไฟล์
- Upload Folder — อัปโหลดโฟลเดอร์
- Rename — เปลี่ยนชื่อ
- Move — ย้ายไฟล์หรือโฟลเดอร์
- Delete — ลบไฟล์หรือโฟลเดอร์
- Change File Status — เปลี่ยนสถานะไฟล์

สามารถค้นหาไฟล์และโฟลเดอร์ผ่านระบบค้นหาได้

### การแก้ไขไฟล์

1. เลือกไฟล์ข้อความจาก File Tree
2. เลือก Edit
3. แก้ไขเนื้อหาใน Editor
4. กด Save หรือ `Ctrl + S` / `Cmd + S`

รองรับไฟล์ข้อความ UTF-8 ขนาดไม่เกิน 2 MB

ไม่รองรับไฟล์ Binary และไฟล์ที่ใช้ Encoding ที่ไม่รองรับ

### การเผยแพร่เว็บไซต์

ไฟล์ใหม่จะมีสถานะ Active เป็นค่าเริ่มต้น

สามารถเปลี่ยนสถานะไฟล์เพื่อควบคุมการเผยแพร่ได้

- **Active:** สามารถเข้าถึงไฟล์ผ่าน URL เว็บไซต์ได้
- **Inactive:** เว็บไซต์จะตอบกลับ HTTP 404 เมื่อมีการเรียกไฟล์ดังกล่าว

การเปลี่ยนเป็น Inactive ไม่ได้ลบไฟล์ออกจากระบบ ยังคงสามารถเปิดและแก้ไขไฟล์ผ่าน Console ได้

### Activity Log

ระบบจะบันทึกประวัติการเปลี่ยนแปลง ได้แก่:

- การสร้างไฟล์
- การแก้ไขไฟล์
- การอัปโหลดไฟล์
- การสร้างโฟลเดอร์
- การอัปโหลดโฟลเดอร์
- การเปลี่ยนชื่อ
- การย้ายไฟล์หรือโฟลเดอร์
- การลบไฟล์หรือโฟลเดอร์
- การเปลี่ยนสถานะไฟล์

การเปิด Console การค้นหา การอ่านไฟล์ และการดู Activity Log จะไม่สร้างรายการใหม่

ระบบไม่มีการบันทึกประวัติการเข้าชมเว็บไซต์

## หมายเหตุด้านความปลอดภัย (Security Notice)

**หน้า Console ยังไม่มีระบบ Authentication (การยืนยันตัวตน)**

- หน้า Console ยังไม่กำหนดให้ผู้ใช้งานเข้าสู่ระบบก่อนเข้าถึงฟังก์ชันจัดการไฟล์
- ผู้ที่สามารถเข้าถึงหน้า Console จะสามารถจัดการไฟล์และโฟลเดอร์ได้
- ระบบออกแบบมาเพื่อใช้งานภายในเครื่องหรือสภาพแวดล้อมที่เชื่อถือได้เท่านั้น
- ไม่ควรเปิดให้เข้าถึงผ่านเครือข่ายสาธารณะหรืออินเทอร์เน็ต
- ควรจำกัดการเข้าถึงระบบเฉพาะผู้ใช้งานที่เชื่อถือได้

ปัจจุบันยังไม่มีการพัฒนาระบบ Authentication สำหรับหน้า Console

## โครงสร้างโครงการ

```text
local-web-console/
│
├── console/
│   ├── index.html
│   └── ...
│
├── web/
│   ├── index.html
│   ├── login.html
│   └── ...
│
├── storage/
│   ├── file-states.json
│   └── logs/
│       └── console-activity.jsonl
│
├── server.js
├── package.json
├── package-lock.json
├── .env
└── README.md
```

| ไฟล์ / โฟลเดอร์ | รายละเอียด |
|---|---|
| `console/` | หน้า Console และ JavaScript |
| `web/` | ไฟล์เว็บไซต์ที่นำไปเผยแพร่ |
| `storage/` | สถานะไฟล์และ Activity Log |
| `server.js` | Express Server และระบบจัดการไฟล์ |
| `package.json` | Dependencies และคำสั่ง npm |
| `package-lock.json` | เวอร์ชัน Dependencies |
| `.env` | ไฟล์ตั้งค่า Server |
| `README.md` | เอกสารโครงการ |

โฟลเดอร์ `storage/` และไฟล์ข้อมูลภายในจะถูกสร้างขึ้นโดยอัตโนมัติเมื่อจำเป็น

## เทคโนโลยีที่ใช้

| Component | Technology |
|---|---|
| Runtime | Node.js |
| Backend | Express.js |
| File Upload | Multer |
| Code Editor | CodeMirror |
| Environment Configuration | dotenv |
| Icons | Font Awesome |
| Frontend | HTML, CSS, JavaScript |

## ข้อจำกัดของระบบ

- อัปโหลดไฟล์ได้สูงสุด 20 MB ต่อไฟล์
- อัปโหลดได้สูงสุด 20 ไฟล์ต่อหนึ่งคำขอ
- การอัปโหลดจะไม่เขียนทับไฟล์ที่มีชื่อซ้ำ
- การอัปโหลดโฟลเดอร์จะรักษาโครงสร้างโฟลเดอร์ย่อย แต่ไม่รวมโฟลเดอร์ว่าง
- File Editor รองรับไฟล์ UTF-8 ขนาดไม่เกิน 2 MB
- Server รับการเชื่อมต่อผ่าน `127.0.0.1` และออกแบบมาเพื่อใช้งานภายในเครื่อง
- ไฟล์ `login.html` เป็นเพียงตัวอย่างหน้าตา UI และยังไม่ได้เชื่อมต่อกับ Console
- หน้า Console ยังไม่มีระบบ Authentication

## การสำรองข้อมูล (Data and Backup)

ข้อมูลการทำงานของระบบจะถูกจัดเก็บไว้ในโฟลเดอร์ `storage/`

ควรสำรองข้อมูลโฟลเดอร์นี้ หากต้องการเก็บรักษา:

- สถานะ Active / Inactive ของไฟล์
- ประวัติการใช้งาน Console

ควรสำรองโฟลเดอร์ `web/` แยกต่างหาก เพื่อเก็บรักษาเนื้อหาเว็บไซต์ทั้งหมด

---

**Local Web Console**

Built with Node.js and Express.

GitHub: https://github.com/chaiyawut0312/local-web-console
