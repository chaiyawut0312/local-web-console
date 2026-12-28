# Local Web Console

A local website hosting and file management console built with Node.js and Express. Browse, upload, edit, organize, and publish website files from a browser.

## Features

- File manager with a collapsible file tree and file search
- Create, upload, rename, move, and delete files and folders
- Upload folders while preserving nested paths
- Edit UTF-8 text files in the browser
- Open HTML files in the website from the file tree
- Set files Active or Inactive. Inactive files return 404 on website URLs and remain manageable in the Console
- View an activity log of file changes
- Configure the website URL path and server port through .env

## Requirements

- Node.js 18 or later
- npm

## Installation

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

## Configuration

Edit .env to change the port or website URL path.

```env
PORT=3000
WEB_PATH=/web
```

For example, setting WEB_PATH=/mysite makes the website available at http://localhost:3000/mysite. Restart the server after changing .env.

WEB_PATH accepts URL segments containing letters, numbers, hyphens, and underscores. It cannot start with /console or /api. Website files remain in the web/ directory.

## Using the Console

### File manager

Use the sidebar to browse folders or search with Go to file. Select Add file to create a file or folder, or upload files and folders. Use the menu beside a file to rename, move, delete, or change its status.

Select a text file to view it, then choose Edit to make changes. Save with the Save button or Ctrl+S / Cmd+S.

### Publishing files

Files are Active by default. Set a file to Inactive to make its website URL return 404. The file remains available in the Console. Set it back to Active to publish it again.

### Activity log

The Activity log records file and folder changes, including failed attempts. Opening the Console, browsing, searching, reading files, and viewing the log do not create entries. Website visits are not logged.

## Project structure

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

## Notes

- Uploads are limited to 20 MB per file. Folder uploads preserve nested files but do not include empty folders.
- Existing files are not overwritten by uploads.
- The text editor supports UTF-8 files up to 2 MB.
- The server listens on the local machine. The login page is a standalone visual preview and is not connected to the Console.
- Runtime logs and file status data are stored in storage/. Keep them if you need to preserve your local history and labels.