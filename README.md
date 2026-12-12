# Mess Rebate and Token System

An Express, MongoDB and Handlebars application for student mess administration, attendance, rebate requests, menus, feedback and notifications.

## Local development

Use Node.js 22 and a local or dedicated development MongoDB instance. Run `npm ci` from the repository root. Set `MONGO_URI` and `SESSION_SECRET` in your shell before running `npm start`. For example, in PowerShell:

```powershell
$env:MONGO_URI = 'mongodb://127.0.0.1:27017/messRebateDB'
$env:SESSION_SECRET = [guid]::NewGuid().ToString()
npm start
```

Open http://localhost:3000. The application expects student, admin and warden records in MongoDB; use only synthetic development records.

## Structure

- `src/index.js`: Express routes, sessions and upload handling.
- `src/mongodb.js`: Mongoose schemas and database connection.
- `templates/`: Handlebars views.
- `public/`: Static assets.

## Security and limitations

This is a development prototype, not a production-ready payment or student-record system. Do not use real student records or payment details. Existing historical credentials must be rotated. Runtime uploads are ignored for new commits, but previously tracked uploads require separate cleanup. Review authentication, authorization and private file delivery before deployment.
