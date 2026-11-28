# BRIGHTWAY COMPUTER EDUCATION
## Dashboard Redesign & Student Management System
### Final Implementation Specification

**Live Application:** https://brightwaycomputeracademy.vercel.app/

## 1. OBJECTIVE

Redesign and improve the existing Brightway Computer Education application.

The primary objective is to create two distinct administrative interfaces:

1. **Super Admin Dashboard:** Complete control over academy administration, students, Fee Admins, payments, invoices and monthly absence records.
2. **Fee Admin Dashboard:** A simplified interface exclusively for student fee collection, payment management, invoices and reminders.

Both dashboards must have a common student directory and a shared Student Profile interface.

**IMPORTANT: This is an enhancement to the existing application. Do not rebuild the application from scratch.**

Before implementation, inspect the existing codebase, database, authentication, API routes, student portal, payment system and invoice generation logic.

Preserve all existing student data, payment records, invoice history, Razorpay functionality and working website features.

Do not replace existing functionality with mock data.

---

# 2. STUDENT DIRECTORY — SAME STRUCTURE ON BOTH DASHBOARDS

This is a strict UI requirement.

Both the Super Admin and Fee Admin dashboards must display the same compact student table.

The table must contain EXACTLY FOUR STUDENT INFORMATION COLUMNS:

| Student Name | Student ID | Contact Number | Course |
|---|---|---|---|

Do not display additional student information in the directory.

Do not put the following information directly in the table:

- Address.
- Guardian details.
- Date of birth.
- Registration information.
- Payment history.
- Invoice history.
- Attendance history.
- Other personal information.

The dashboard table is only a student directory.

### Table Functionality

Implement:

- Search by student name.
- Search by student ID.
- Search by contact number.
- Filter by course.
- Pagination.
- Sorting.
- Responsive layout.

### Click Behaviour

The student name must be clickable.

Clicking the student name opens the complete Student Profile.

The Student ID can also act as a link to the same profile.

Do not open separate profile implementations for different roles.

Both dashboards must use the same Student Profile component.

Only the available actions inside the profile should differ according to permissions.

---

# 3. COMPLETE STUDENT PROFILE

The Student Profile is the central management page for each student.

On clicking a student's name or ID, open a dedicated profile page containing all information available in the existing database.

Organise the profile into clearly separated sections.

## A. Personal Information

Display all available fields, including:

- Student photograph.
- Full name.
- Student ID.
- Date of birth.
- Gender, if recorded.
- Contact number.
- WhatsApp number.
- Email address.
- Residential address.
- Guardian/parent name.
- Guardian contact number.

## B. Academic Information

Display:

- Course enrolled.
- Admission date.
- Enrollment status.
- Registration details.
- Academic information.
- Other existing student records.

Do not invent or fabricate missing details.

## C. Fee Overview

Display:

- Monthly fee amount.
- Total amount collected.
- Total outstanding balance.
- Current billing month status.
- Last payment date.
- Last invoice number.
- Payment method.

## D. Monthly Fee Calendar

Create an interactive month-wise fee calendar.

Each month must have its own billing record and status.

Use these status indicators:

- GREEN: PAID
- RED: UNPAID
- YELLOW: PARTIALLY PAID
- GREY: ABSENT FOR MONTH
- BLUE: PENDING CONFIRMATION

Example:

| Month | Status | Amount | Invoice |
|---|---|---|---|
| January | PAID | ₹800 | A00001 |
| February | PAID | ₹800 | A00002 |
| March | UNPAID | ₹800 | — |
| April | ABSENT | — | — |
| May | PAID | ₹800 | A00003 |

Requirements:

- Display previous and current academic years.
- Do not show unpaid months before the student's admission.
- Clicking a month opens its complete billing details.
- Show payment dates and transaction information.
- Show the invoice associated with that month.
- Show the administrator who recorded the payment.
- Show absence records where applicable.

## E. Payment History

Display every recorded transaction.

Required fields:

- Billing month.
- Payment date.
- Amount.
- Payment method.
- Invoice number.
- Payment status.
- Recorded by.
- WhatsApp delivery status.

## F. Reminder History

Display:

- Reminder date.
- Billing month.
- Recipient number.
- Sending administrator.
- Message delivery status.

## G. Quick Actions

Place relevant actions within the Student Profile:

- Generate Bill.
- Record Payment.
- Send Fee Reminder.
- View/Download Previous Bills.
- View Monthly Fee Calendar.
- View Absence History.

All actions must respect the logged-in administrator's permissions.

---

# 4. FEE ADMIN DASHBOARD

The Fee Admin dashboard must be a simplified fee collection workspace.

The Fee Admin's responsibility is exclusively student fee collection and payment-related operations.

Do not expose unnecessary academy management features.

## Navigation

Only show:

1. Dashboard
2. Students
3. Payment History
4. My Account

## Dashboard Statistics

Display:

- Total Collections.
- Today's Collections.
- Current Month Collections.
- Total Pending Payments.
- Number of Paid Students.
- Number of Unpaid Students.

All statistics must be calculated using actual database records.

## Student Directory

Display the common four-column student table:

| Student Name | Student ID | Contact Number | Course |
|---|---|---|---|

Clicking a student name or ID opens the complete Student Profile.

## Fee Admin Capabilities

Fee Admin can:

- Search students.
- Open Student Profiles.
- View monthly fee calendars.
- Record student payments.
- Update payment status.
- Generate invoices.
- Download invoices.
- View payment history.
- Send WhatsApp payment reminders.
- View WhatsApp delivery status.
- Correct payment dates with audit logging, if authorised.
- View their own account information.
- Change their own password.

## Fee Admin Restrictions

Fee Admin must NOT be able to:

- Create other Fee Admin accounts.
- Delete administrators.
- Reset another administrator's password.
- Access Super Admin settings.
- Modify administrative permissions.
- Access global audit logs.
- Modify academy-wide configuration.
- Delete student records.
- Change the Super Admin email.
- Access Super Admin-only controls.

Do not merely hide these options in the frontend. Enforce every restriction through backend authorization.

---

# 5. SUPER ADMIN AUTHENTICATION

There must be exactly ONE authorised Super Admin identity.

**Authorised email:**

rgycsm.kolkata@gmail.com

No other email address must be permitted to authenticate as Super Admin.

## Authentication Requirements

- Implement Google OAuth.
- Validate the authenticated Google identity on the backend.
- Compare the verified email against the authorised email.
- Reject all other Google accounts.
- Do not provide public Super Admin registration.
- Use secure session management.
- Protect every Super Admin API endpoint.
- Do not rely on frontend route protection alone.

Use a server-side environment variable:

SUPER_ADMIN_EMAIL=rgycsm.kolkata@gmail.com

## First-Time Access

Provision the authorised Super Admin account securely.

- Generate a cryptographically random initial password for the account if password-based provisioning is required.
- Do not hardcode or publicly expose the password.
- Allow the Super Admin to change the initial password.
- Store passwords only as secure hashes.
- Provide secure password recovery.

If Google OAuth is used as the authentication mechanism, the authorised email must still be verified on every login. The random initial credential must not become a backdoor or an alternative route that bypasses Google identity verification.

---

# 6. SUPER ADMIN DASHBOARD

The Super Admin must have complete academy-wide access.

## Navigation

1. Overview
2. Students
3. Fee Admin Management
4. Fee Collection
5. Invoices
6. Monthly Absence
7. Notifications
8. Activity Logs
9. Settings
10. My Account

## Dashboard Statistics

Display:

- Total Students.
- Active Students.
- Total Fee Admins.
- Total Collections.
- Today's Collections.
- Monthly Collections.
- Total Pending Payments.
- Total Students Absent for the Month.
- Recent Transactions.
- Recent Administrative Activities.

Include monthly and yearly collection summaries.

## Student Directory

Use exactly the same student table as the Fee Admin dashboard:

| Student Name | Student ID | Contact Number | Course |
|---|---|---|---|

Clicking a name or ID opens the common Student Profile.

The Super Admin has additional administrative actions inside the Student Profile.

---

# 7. FEE ADMIN ACCOUNT MANAGEMENT

Only the Super Admin can create Fee Admin accounts.

## Create Fee Admin

Provide a creation form containing:

- Full Name.
- Admin ID.
- Specific Email Address.
- Initial Password.

The Super Admin can:

- Set an initial password manually.
- Generate a random temporary password.
- Create the account.
- View the created account details.

## Fee Admin Management Table

Display:

| Name | Admin ID | Email | Created On | Status | Actions |
|---|---|---|---|---|---|

## Account Controls

Super Admin can:

- Create Fee Admins.
- View all Fee Admins.
- Edit their basic account details.
- Activate accounts.
- Deactivate accounts.
- Reset passwords.
- Remove Fee Admin login accounts.

## Password Rules

Fee Admins must be able to change their own passwords from My Account.

A Fee Admin can only change their own password.

The Super Admin can initiate password resets for any Fee Admin.

The Super Admin must never retrieve existing plaintext passwords.

Passwords must be securely hashed.

When a new temporary password is generated, display it securely to the Super Admin once.

## Removal Rules

Removing a Fee Admin must remove their login access without destroying historical records.

Preserve:

- Previously generated invoices.
- Payments recorded by the administrator.
- Administrator name and ID on historical bills.
- Audit logs.
- WhatsApp delivery records.

Use soft deletion or account deactivation where appropriate for financial record integrity.

---

# 8. ROLE-BASED STUDENT PROFILE ACTIONS

Both roles must use the same Student Profile layout.

However, the actions available must differ.

### Fee Admin

Can:

- View student information.
- View fee calendar.
- View payment history.
- Record payments.
- Generate bills.
- Send fee reminders.
- View invoices.
- View absence history.

Cannot:

- Modify student registration details.
- Delete students.
- Manage other administrators.
- Access global administrative settings.
- Access global audit logs.

### Super Admin

Can:

- Access all Student Profile information.
- Update student registration information.
- View all payment records.
- Review and correct payment records with audit logs.
- Manage monthly absence records.
- View and manage invoices.
- View reminder history.
- Review all administrators associated with a student.
- Access complete historical records.

---

# 9. PAYMENT MANAGEMENT

Payment operations must remain connected to the existing fee system.

When a Fee Admin or Super Admin records a payment:

1. Select the student.
2. Select the billing month.
3. Enter the payment amount.
4. Select payment method.
5. Enter or confirm payment date.
6. Confirm the transaction.
7. Save the payment in the database.
8. Update the corresponding monthly fee status.
9. Generate the official PDF receipt.
10. Initiate WhatsApp receipt delivery.

Payment methods:

- Cash.
- UPI.
- Bank Transfer.
- Razorpay/Online.

Never mark an online payment as successful without verifying its backend payment confirmation.

Prevent duplicate transactions.

A payment record must preserve the administrator who recorded it.

---

# 10. WHATSAPP PAYMENT REMINDERS

The Student Profile must have a SEND REMINDER action.

When clicked:

1. Retrieve the student's registered WhatsApp number.
2. Display the recipient number for confirmation.
3. Allow selection of the billing month.
4. Display the pending amount.
5. Confirm before sending.
6. Send the reminder using the configured WhatsApp Business API.
7. Store the notification log.

Example:

Dear Student,

This is a reminder from Brightway Computer Education regarding your pending monthly fee.

Student Name: Rahul
Student ID: BW001
Billing Month: November 2026
Pending Amount: ₹800

Kindly complete your payment at your earliest convenience.

Thank you,
Brightway Computer Education.

Display the reminder history inside the Student Profile.

Do not claim that a message has been delivered merely because an API request was initiated.

Track the actual delivery status wherever supported.

---

# 11. INVOICE AND PAYMENT RECEIPT

Preserve the existing invoice format and numbering logic already implemented.

Do not create a new independent invoice sequence.

Every invoice must contain:

- Academy name and logo.
- Invoice number.
- Invoice date.
- Payment date.
- Student name.
- Student ID.
- Course.
- Billing month.
- Amount paid.
- Remaining balance.
- Payment method.
- Payment status.
- Administrator name.
- Administrator ID.
- Administrator role.

The administrator who generated the invoice must be permanently associated with it.

The same invoice template must be used regardless of whether the Super Admin or Fee Admin generates the bill.

Support PDF generation, downloading and printing.

---

# 12. PAYMENT DATE CORRECTIONS

Allow authorised administrators to correct payment dates.

Maintain:

- Original payment date.
- Updated payment date.
- Administrator who made the correction.
- Correction timestamp.
- Reason for correction.

The invoice generation date must remain unchanged.

Never silently overwrite historical financial information.

---

# 13. MONTHLY ABSENCE MANAGEMENT

Preserve the existing Monthly Absence functionality.

This is a full-month absence/exemption system, not a daily attendance tracker.

An authorised admin can mark a student ABSENT FOR MONTH when the teacher reports that the student did not attend during the entire billing month.

Rules:

- ABSENT FOR MONTH is not a payment.
- The corresponding month must not appear as UNPAID.
- Do not generate a PAID invoice.
- Each month requires independent confirmation.
- Absence must not automatically carry over to another month.
- Maintain teacher and administrator information.
- Preserve historical absence records.
- Notify the concerned teacher when the absence is confirmed.
- Keep absence history accessible in the Student Profile.

---

# 14. UI/UX DESIGN REQUIREMENTS

The design should be clean, professional and consistent.

## Common Design

- Minimal layout.
- Clean typography.
- Light, professional surfaces.
- Subtle borders.
- Clear tables.
- Consistent spacing.
- Readable status indicators.
- Responsive layout.
- Simple navigation.

## Fee Admin Design

Prioritise the student directory and payment collection.

Avoid unnecessary dashboard sections.

## Super Admin Design

Provide a comprehensive administrative overview without overcrowding the screen.

## Student Profile Design

Make it easy to understand:

- Who the student is.
- Which course they attend.
- Their monthly payment status.
- Which months remain unpaid.
- Which months are marked absent.
- Their payment history.
- Their previous invoices.

Keep important actions accessible without displaying every operation simultaneously.

---

# 15. TECHNICAL REQUIREMENTS

Before implementing, audit the existing schema and reuse existing structures.

Maintain suitable database entities for:

- Admin users.
- Roles and permissions.
- Students.
- Monthly fee records.
- Payments.
- Invoices.
- Invoice numbering.
- Monthly absence.
- Teacher records.
- Notifications.
- Audit logs.

Requirements:

- Server-side authorization.
- Secure authentication.
- Database constraints.
- Transactional payment updates.
- Unique invoice numbers.
- No duplicate payments.
- Secure password hashing.
- Audit logging.
- Protected administrative routes.
- No exposed API secrets.
- Backward compatibility with existing records.

Do not delete or recreate existing production tables unnecessarily.

Use safe migrations and preserve all existing data.

---

# 16. IMPLEMENTATION ORDER

Follow this order strictly.

**Phase 1 — Audit**
Inspect the complete existing application and identify the relevant components, APIs, database models and authentication mechanisms.

**Phase 2 — Dashboard Redesign**
Create separate clean layouts for Super Admin and Fee Admin.

**Phase 3 — Student Directory**
Implement the common four-column student table on both dashboards.

**Phase 4 — Student Profile**
Implement the common complete Student Profile with monthly fee calendar, payment history and quick actions.

**Phase 5 — Authentication and Permissions**
Verify Super Admin email restriction and Fee Admin permissions.

**Phase 6 — Fee Admin Management**
Implement account creation, password changes, resets, activation and removal.

**Phase 7 — Payment and Reminders**
Connect all payment and WhatsApp reminder actions to the existing backend.

**Phase 8 — Integration**
Integrate the existing invoice and monthly absence systems.

**Phase 9 — Testing**
Test every role, route, action, payment operation and historical record.

**Phase 10 — Deployment**
Deploy safely without breaking existing functionality.

---

# 17. FINAL ACCEPTANCE CRITERIA

The implementation is complete only when all the following conditions are satisfied:

1. Both dashboards display exactly four student information columns: Name, Student ID, Contact Number and Course.
2. Student Name and ID are clickable.
3. Clicking either opens the complete Student Profile.
4. Both roles use the same Student Profile layout.
5. The profile displays all available student information.
6. The profile contains an interactive monthly fee calendar.
7. Each month displays the correct payment or absence status.
8. Monthly records open their detailed transaction information.
9. Fee Admin can send payment reminders from the Student Profile.
10. Fee Admin has a simplified fee collection dashboard.
11. Super Admin has a separate comprehensive dashboard.
12. Only rgycsm.kolkata@gmail.com can authenticate as Super Admin.
13. No other Google account can access Super Admin functionality.
14. Super Admin can create Fee Admin accounts with specific email addresses and initial passwords.
15. Fee Admins can change their own passwords.
16. Super Admin can reset, deactivate and remove Fee Admin accounts.
17. Removing an administrator does not delete historical invoices or payments.
18. Existing invoice numbering remains intact.
19. Every bill identifies its issuing administrator.
20. Payment records and reminders are stored in the actual database.
21. Monthly absence remains separate from payment.
22. Existing student login, Razorpay and ID card functionality continue working.
23. All role restrictions are enforced by the backend.
24. No production functionality relies on mock data.

---

## FINAL INSTRUCTION

Do not introduce unnecessary features beyond this specification.

Do not change the existing business logic without identifying the impact first.

Do not duplicate components or database structures unnecessarily.

Use a shared Student Profile, a shared student directory structure and separate role-specific dashboard layouts.

The final experience must be:

**Fee Admin:** Find student → Open profile → Check monthly fees → Collect payment → Generate bill → Send receipt/reminder.

**Super Admin:** Manage academy → Manage Fee Admins → View all students → Open profiles → Monitor fees, absence, payments and administrative activities.

Build for practical daily use at Brightway Computer Education, prioritising simplicity, financial accuracy, security and maintainability.