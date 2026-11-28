"use client";

import { StudentDirectoryTable } from "@/components/students/student-directory-table";

export default function FeeAdminStudentsDirectoryPage() {
  return (
    <div className="space-y-6">
      <StudentDirectoryTable
        basePath="/fee-admin/students"
        title="Student Directory"
        subtitle="Click any Student Name or Student ID to open their complete Student Profile, check Monthly Fee Calendar, collect payments, generate official bills, and send WhatsApp reminders."
      />
    </div>
  );
}
