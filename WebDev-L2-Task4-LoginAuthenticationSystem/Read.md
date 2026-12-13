# Northstar Login and Registration

A front-end authentication demo with sign-in, registration, session handling, and a protected dashboard page.

## Features

- Switch between sign-in and registration forms
- Usernames or email addresses as account identities
- Password validation with a minimum of eight characters and at least one number
- SHA-256 password hashing with a generated salt using the Web Crypto API
- Duplicate-account prevention
- Session-based dashboard access
- Sign-out functionality
- Responsive sign-in layout
- Form validation and status messages

## Pages

- `index.html` - Sign-in and account registration interface
- `dashboard.html` - Welcome page shown after a successful sign-in

## Files

- `style.css` - Authentication and dashboard visual design
- `script.js` - Registration, login, password hashing, and session logic

## Data Storage

This project is a browser-only demo:

- Accounts are stored in `localStorage` under `northstar.users`
- The active session is stored in `sessionStorage` under `northstar.session`
- Passwords are hashed with a salt rather than saved in plain text

This implementation is intended for learning and local demonstration. It does not provide server-side authentication, secure account recovery, or production-grade security.

## Run

Open `index.html` in a browser. The Web Crypto API may require a secure context or `localhost` when hosted in a development server.
