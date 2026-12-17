# MK Invoice

MK Invoice is an industry-focused web application for generating and managing
client proforma invoices. It is built for internal use by a small group of
authorized administrators.

## Key Features
- Role-based access with main admins and a sub admin
- Email-based login approval for the sub admin on every login
- Auto-suggestion for previously saved buyers
- Multiple line items with automatic amount, subtotal, GST (18%) and total
- Indian currency formatting
- Dynamic UPI QR code generated with the invoice total
- PDF download, with edit, update and delete for saved invoices

## Tech Stack
React, Node.js, Express.js, MongoDB Atlas, Mongoose, JWT, Nodemailer
