# BRIGHTWAY COMPUTER EDUCATION
## Complete Admin, Fee Management & Monthly Absence Management System
### Updated Development Specification

**Application:** https://brightwaycomputeracademy.vercel.app/

## 1. First: Audit the Existing Website

Before making any changes:

- Inspect the complete existing codebase.
- Identify the frontend and backend frameworks.
- Understand the current database schema.
- Inspect existing student authentication.
- Inspect the existing Admin Portal.
- Understand the current Razorpay integration.
- Identify the current bill/invoice generation logic.
- Inspect existing student status management.

Do not rebuild the website from scratch.

Preserve the existing student portal, payment functionality, student ID cards and other working features.

All new features must integrate with the existing application.

---

# 2. SUPER ADMIN AUTHENTICATION

The Super Admin must authenticate using Google OAuth.

### Google Authentication Restrictions

- Only ONE specifically authorised Google email address can access the Super Admin dashboard.
- The authorised email must be configured through a secure environment variable.
- Even if another person logs in using Google, access must be denied unless their email exactly matches the authorised email.
- Do not provide public Super Admin registration.
- Validate the Google identity on the backend.
- Use secure sessions and proper authentication.

Environment variable example:

`SUPER_ADMIN_EMAIL=authorised-email@gmail.com`

The Super Admin has complete control over the administration system.

## 3. FEE ADMIN MANAGEMENT

The Super Admin must be able to create Fee Admin accounts.

### Creating a Fee Admin

The Super Admin provides:

- Full name.
- Unique Admin ID.
- Email address.
- Initial password.
- Contact number (optional).

After creation:

- The Fee Admin can log in using their assigned email and password.
- The Fee Admin must be able to change their password.
- Passwords must be securely hashed.
- The Super Admin can reset a Fee Admin's password.
- The Super Admin can activate, deactivate or remove Fee Admin accounts.

### Fee Admin Removal

The Super Admin should have the ability to permanently remove a Fee Admin's login account from the active user database.

However, historical invoices, payments and audit records must remain intact.

Previously generated bills must continue displaying the original Fee Admin's name and Admin ID, even if their account is subsequently removed.

Do not cascade-delete financial records when deleting an administrator.

### Fee Admin Permissions

Fee Admins can:

- Access student records.
- Manage student fee statuses.
- Generate bills.
- Record payments.
- View payment history.
- Manage monthly absence records.
- Send payment receipts through WhatsApp.

Fee Admins cannot:

- Create other Fee Admins.
- Access Super Admin controls.
- Modify administrative roles.
- Delete other administrators.

---

# 4. MONTHLY ABSENCE TRACKER — IMPORTANT

This is NOT a regular attendance tracker.

The purpose is to allow teachers to report students who have not attended classes for an entire month, so the administration can mark them as ABSENT instead of UNPAID.

### Example Scenario

Suppose a student named Rahul is enrolled in the academy.

The student does not attend classes throughout November 2026.

The teacher informs the administration that Rahul has been absent for the entire month.

The Fee Admin opens the student's profile and selects:

- Student: Rahul
- Month: November 2026
- Status: ABSENT FOR MONTH
- Reported by: Teacher's name
- Reason: Not attending classes.
- Remarks: Optional.

The admin confirms the record.

### What Happens After Confirmation?

1. November 2026 is marked as ABSENT FOR MONTH.
2. The November fee should not appear as UNPAID.
3. The student should not be treated as having paid.
4. No PAID invoice should be generated.
5. A separate absence record should be maintained.
6. The teacher should receive a notification confirming that the student's monthly absence has been recorded.
7. The absence should be visible in the Super Admin dashboard.

### Monthly Fee Status Logic

Each student must have a separate status for every billing month.

Use the following statuses:

- PAID
- UNPAID
- ABSENT FOR MONTH
- PARTIALLY PAID
- PENDING CONFIRMATION

ABSENT FOR MONTH must be treated as an exemption from that month's fee collection, not as a payment.

### Important Rules

- Monthly absence must not automatically carry over to the next month.
- November absence does not automatically mean December absence.
- Every month requires a separate confirmation.
- Previous months' absence records must remain accessible.
- If a student is absent for three consecutive months, each month must have its own record.
- An authorised admin can correct an absence record, with an audit log.
- A student must never be simultaneously marked PAID and ABSENT FOR MONTH for the same billing month.

### Teacher Notification

When an admin confirms a student's monthly absence, send a notification to the concerned teacher.

The notification should contain:

- Student name.
- Student ID.
- Absence month.
- Confirmation that the student has been marked ABSENT FOR MONTH.
- Admin name and ID.

Use WhatsApp Business API or another configured notification channel.

Maintain notification delivery logs.

### Dashboard

Create a dedicated Monthly Absence section.

Filters:
- Month and year.
- Student name.
- Student ID.
- Course.
- Teacher.
- Fee Admin who recorded the absence.

Show monthly totals:
- Total absent students.
- Total fee-exempted students.
- Students with consecutive monthly absences.
- Students whose absence is not yet confirmed.

Do not automatically mark students absent based on missing payments.

---

# 5. GENERALIZED BILL FORMAT

Use the actual bill format supplied by the user as the primary design reference.

The bill must be standardized across the entire academy.

Whether generated by the Super Admin or a Fee Admin, the invoice layout must remain identical.

Only the invoice information, payment information and issuing administrator details should change.

### Invoice Must Display

- Academy name and logo.
- Academy contact details.
- Invoice number.
- Invoice date.
- Payment date.
- Student name.
- Student ID.
- Course name.
- Billing month.
- Fee amount.
- Discount, if applicable.
- Amount paid.
- Remaining balance.
- Payment method.
- Payment status.
- Administrator name.
- Administrator ID.
- Administrator role (SUPER ADMIN / FEE ADMIN).

### Administrator Identification on Bill

This is mandatory.

Every generated invoice must clearly identify which administrator generated it.

Example:

Generated By: Avijnan Purkait

Admin ID: ADM001

Role: FEE ADMIN

If generated by the Super Admin, display SUPER ADMIN accordingly.

The generated-by information must be saved permanently with the invoice.

Do not derive the administrator identity from whichever user is currently logged in when the invoice is subsequently viewed.

### Bill Design

- Follow the supplied physical/digital bill format.
- Maintain consistent formatting.
- Generate downloadable PDF invoices.
- Support A4 printing.
- Ensure the bill is readable on mobile.
- Use the same template for all administrators.
- Do not create separate invoice designs for Super Admin and Fee Admin.

---

# 6. INVOICE NUMBER GENERATION LOGIC

Understand and implement the existing invoice numbering convention from the supplied bill.

The numbering must follow this logic:

### PART A — Five-Digit Sequence

A00001

A00002

A00003

...

A99998

A99999

### PART B — After Part A Is Exhausted

Once Part A exceeds its five-digit capacity, automatically move to Part B.

B0001

B0002

B0003

...

Continue the Part B sequence in the same manner.

### Mandatory Rules

- Part A starts from A00001.
- Part A supports five-digit numbering.
- Once exhausted, the next invoice becomes B0001.
- Part B starts from B0001.
- The sequence must never reset when a new administrator logs in.
- Super Admin and Fee Admin must share the same global invoice sequence.
- Never generate duplicate invoice numbers.
- Invoice numbers must not be reused after cancellation.
- Invoice generation must use a database transaction and atomic sequence allocation.

Store invoice series and sequence numbers separately in the database.

Do not rely on frontend-generated invoice numbers.

---

# 7. PAYMENT STATUS UPDATE & AUTOMATIC WHATSAPP RECEIPT

This is one of the most important workflows.

Whenever an administrator changes a student's monthly fee status to PAID, the system must automatically generate and send the payment bill through WhatsApp.

### Expected Workflow

1. Admin opens the student profile.
2. Admin selects the relevant billing month.
3. Admin records the payment amount.
4. Admin selects the payment method.
5. Admin enters or confirms the payment date.
6. Admin updates the status to PAID.
7. Backend validates and saves the payment.
8. The system generates the final payment invoice/receipt PDF.
9. The system retrieves the student's registered WhatsApp number.
10. The PDF is sent automatically to that number.
11. The system records the WhatsApp delivery status.

### WhatsApp Message Example

Dear Student,

Your fee payment has been successfully received by BRIGHTWAY COMPUTER EDUCATION.

Payment Details:

Student Name: Rahul

Student ID: BW001

Billing Month: November 2026

Invoice Number: A00001

Amount Paid: ₹800

Payment Status: PAID

Your official payment receipt is attached.

Thank you for choosing Brightway Computer Education.

### Technical Requirements

Use the official WhatsApp Business Cloud API or an authorised provider.

The system must:

- Automatically generate a PDF.
- Attach the PDF to the WhatsApp message.
- Send it to the registered WhatsApp number.
- Maintain message delivery logs.
- Track failed and successful attempts.
- Support retrying failed deliveries.
- Avoid sending duplicate receipts for the same payment event.
- Keep WhatsApp API credentials on the backend.

IMPORTANT:

The payment must be saved successfully before attempting WhatsApp delivery.

A WhatsApp delivery failure must never reverse or invalidate an already confirmed payment.

If API credentials are unavailable, provide a manual WhatsApp sharing fallback.

Do not falsely display SENT when only a WhatsApp link has been opened.

---

# 8. PAYMENT DATE EDITING

The Fee Admin and Super Admin should be able to correct payment dates.

Maintain two different dates:

1. Invoice Generation Date — fixed and immutable.
2. Actual Payment Date — editable by authorised administrators.

Whenever the payment date changes, save:

- Previous payment date.
- Updated payment date.
- Administrator who made the correction.
- Correction timestamp.
- Reason for correction.

Do not silently overwrite payment information.

---

# 9. FEE MANAGEMENT DASHBOARD

Provide a central dashboard with:

- Total enrolled students.
- Total fees collected.
- Total unpaid fees.
- Total paid invoices.
- Total outstanding balance.
- Total monthly absences.
- Monthly collection statistics.
- Recent payment activity.

Provide student-wise fee history.

Each student should have a monthly fee record with the relevant payment/absence status.

Avoid generating multiple active bills for the same student and billing month unless the existing business rules explicitly support multiple installments.

---

# 10. WEBSITE FEATURES & EXISTING FUNCTIONALITY

Do not restrict these features to the backend.

The website should provide a properly integrated user experience.

- Super Admin login through Google.
- Fee Admin login.
- Separate dashboards based on roles.
- Student search and filtering.
- Monthly fee status management.
- Monthly absence management.
- Invoice preview and PDF download.
- Payment history.
- WhatsApp delivery status.
- Admin identification on invoices.
- Notification history.
- Responsive mobile interface.

Preserve all existing student-facing website features.

Do not remove existing public pages or student functionality.

---

# 11. DATABASE & SECURITY REQUIREMENTS

Inspect the current database before creating new tables.

Implement or extend appropriate structures for:

- Admin users.
- Admin roles.
- Students.
- Monthly fee records.
- Invoice records.
- Invoice sequence counters.
- Payment transactions.
- Monthly absence records.
- Teacher records/contact information.
- WhatsApp notifications.
- Admin audit logs.

Important security requirements:

- Secure Google OAuth verification.
- Email allowlisting for Super Admin.
- Secure password hashing.
- Backend role authorization.
- Protected API routes.
- Database-level unique constraints.
- Atomic invoice number allocation.
- Duplicate payment protection.
- Immutable historical financial records.
- Audit trails for corrections.
- No exposed API credentials.

---

# 12. IMPLEMENTATION ORDER

Follow this implementation order:

**Phase 1:** Existing codebase and database audit.

**Phase 2:** Super Admin Google OAuth and restricted access.

**Phase 3:** Fee Admin creation, login, password changes and account management.

**Phase 4:** Monthly fee status and payment management.

**Phase 5:** Generalized invoice template and A/B invoice numbering.

**Phase 6:** Payment date editing and audit history.

**Phase 7:** Automated WhatsApp PDF payment receipts.

**Phase 8:** Monthly Absence Tracker and teacher notifications.

**Phase 9:** Dashboard integration, testing and deployment.

---

# 13. FINAL ACCEPTANCE TESTS

Before declaring the project complete, verify:

1. An unauthorised Google account cannot access Super Admin.
2. The authorised Super Admin can create Fee Admin accounts.
3. Fee Admins can change their initial passwords.
4. Fee Admins cannot create other administrators.
5. Super Admin can deactivate and remove Fee Admin accounts.
6. Historical invoices retain the original administrator's identity after account removal.
7. Part A invoice numbering progresses correctly through five digits.
8. The next invoice after A99999 is B0001.
9. All administrators share the same invoice sequence.
10. Bills use one generalized template.
11. Bills display the issuing administrator's name, ID and role.
12. Payment dates can be corrected with audit history.
13. Marking a student PAID generates a PDF receipt.
14. The PDF is automatically sent to the student's WhatsApp number when configured.
15. Failed WhatsApp delivery does not invalidate the payment.
16. Monthly absence removes the corresponding month from unpaid fee tracking.
17. Monthly absence does not count as payment.
18. Monthly absence notifications are sent to the concerned teacher.
19. Monthly absence records do not automatically carry over to the next month.
20. Existing student login, ID cards and Razorpay functionality continue working.

**FINAL DEVELOPMENT PRINCIPLE**

Build this as an extension of the existing Brightway Computer Education application.

Prioritise financial accuracy, reliable administration, clear audit trails and ease of daily operation.

Do not use mock data, simulated payments or frontend-only functionality in the final production implementation.