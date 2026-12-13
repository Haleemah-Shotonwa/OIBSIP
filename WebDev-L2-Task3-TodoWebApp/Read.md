# Daylist Todo Web App

A responsive task-management page for adding, editing, completing, reopening, and deleting daily tasks.

## Features

- Add tasks up to 200 characters
- Separate pending and completed task sections
- Mark tasks complete or move them back to pending
- Edit task text inline
- Delete tasks
- Live task counts and empty states
- Created and completed timestamps
- Automatic saving with browser `localStorage`
- Graceful handling of invalid or unavailable saved data

## Files

- `index.html` - Task form, task columns, and page structure
- `style.css` - Responsive visual design and task states
- `script.js` - Task state, rendering, editing, and local storage

## Storage

Tasks are saved in `localStorage` under the key `daylist.tasks`. They remain available in the same browser after the page is refreshed.

## Run

Open `index.html` in a browser. No build step or external application is required.
