# Management Desk

Management Desk is a local-first workspace for student and professional planning. It works like a focused Notion-style desk with pages, tasks, notes, a calendar, and a weekly review area.

## What it includes

- Dashboard with priority queue, quick task capture, and upcoming schedule
- Task board and task list for study, work, admin, planning, and personal items
- Structured pages for projects, courses, research, meetings, and weekly planning
- Page export and sharing as PDF
- Calendar that combines events and task deadlines
- Notes area with Markdown download
- Weekly review page
- Local browser storage
- PWA install support with manifest and offline service worker

## How to use locally

Open `index.html` in a browser. For full install and offline behavior, serve the folder from a local or hosted web server, because browsers only enable service workers on secure origins or localhost.

## Upload to GitHub

1. Create a new GitHub repository.
2. Upload every file in this folder.
3. Enable GitHub Pages for the repository.
4. Open the published GitHub Pages URL in Chrome or Edge.
5. Use the browser install option when shown.

## Files

- `index.html` - app shell
- `styles.css` - visual design and responsive layout
- `app.js` - all workspace behavior and local data storage
- `manifest.webmanifest` - install metadata
- `sw.js` - offline support
- `icons/icon.svg` - app icon
