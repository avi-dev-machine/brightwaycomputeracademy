"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  Search,
  ChevronLeft,
  ChevronRight,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  Users,
  Filter,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { useAuth } from "@/providers/auth-provider";
import { TableSkeleton } from "@/components/ui/skeleton";

export interface DirectoryStudentItem {
  id: string;
  name: string;
  student_id: string;
  contact_number: string;
  course: string;
  course_name?: string;
}

interface PaginatedDirectoryStudents {
  items: DirectoryStudentItem[];
  meta: {
    page: number;
    page_size: number;
    total: number;
    total_pages: number;
  };
}

interface StudentDirectoryTableProps {
  title?: string;
  subtitle?: string;
  defaultPageSize?: number;
  headerActions?: React.ReactNode;
  basePath?: string;
}

type SortField =
  | "name"
  | "student_id"
  | "contact_number"
  | "course"
  | "course_name";

export function StudentDirectoryTable({
  title = "Student Directory",
  subtitle = "Click any Student Name or Student ID to open their complete Student Profile, Monthly Fee Calendar, Invoices, and Reminders.",
  defaultPageSize = 25,
  headerActions,
  basePath,
}: StudentDirectoryTableProps) {
  const { user } = useAuth();
  const resolvedBasePath =
    basePath ||
    (user?.role === "ADMIN" ? "/fee-admin/students" : "/admin/students");
  const [search, setSearch] = useState("");
  const [selectedCourse, setSelectedCourse] = useState("ALL");
  const [selectedStatus, setSelectedStatus] = useState<
    "ACTIVE" | "INACTIVE" | "ALL"
  >("ACTIVE");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState<SortField>("name");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

  const { data: studentsPage, isLoading } =
    useQuery<PaginatedDirectoryStudents>({
      queryKey: [
        "admin",
        "student-directory",
        selectedCourse,
        selectedStatus,
        search,
        page,
        defaultPageSize,
        sortBy,
        sortOrder,
      ],
      queryFn: () =>
        api.get<PaginatedDirectoryStudents>("/v1/admin/students", {
          page,
          page_size: defaultPageSize,
          sort_by: sortBy,
          sort_order: sortOrder,
          ...(selectedCourse !== "ALL" ? { course: selectedCourse } : {}),
          ...(selectedStatus !== "ALL"
            ? { active_status: selectedStatus }
            : {}),
          ...(search.trim() ? { search: search.trim() } : {}),
        }),
    });

  const handleSort = (field: SortField) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortBy(field);
      setSortOrder("asc");
    }
    setPage(1);
  };

  const renderSortIcon = (field: SortField) => {
    if (sortBy !== field) {
      return <ArrowUpDown className="h-3.5 w-3.5 text-slate-400" />;
    }
    return sortOrder === "asc" ? (
      <ArrowUp className="h-3.5 w-3.5 text-[#1E3A8A]" />
    ) : (
      <ArrowDown className="h-3.5 w-3.5 text-[#1E3A8A]" />
    );
  };

  const items = studentsPage?.items || [];
  const meta = studentsPage?.meta || {
    page: 1,
    page_size: defaultPageSize,
    total: 0,
    total_pages: 1,
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
      {/* Directory Header & Controls */}
      <div className="border-b border-slate-200 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <Users className="h-5 w-5 text-[#1E3A8A]" />
              <h2 className="font-display text-lg font-extrabold text-slate-900">
                {title}
              </h2>
              <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-xs font-extrabold text-[#1E3A8A]">
                {meta.total} Students
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>
          </div>
          {headerActions && (
            <div className="flex flex-wrap items-center gap-2">
              {headerActions}
            </div>
          )}
        </div>

        {/* Active / Inactive Student Separation Tabs */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200/80">
            {(
              [
                { key: "ACTIVE", label: "Active Students" },
                { key: "INACTIVE", label: "Inactive Students" },
                { key: "ALL", label: "All Students" },
              ] as const
            ).map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => {
                  setSelectedStatus(tab.key);
                  setPage(1);
                }}
                className={`rounded-lg px-3.5 py-1.5 text-xs font-extrabold transition-all cursor-pointer ${
                  selectedStatus === tab.key
                    ? tab.key === "INACTIVE"
                      ? "bg-rose-600 text-white shadow-2xs"
                      : "bg-[#1E3A8A] text-white shadow-2xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Search & Course Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search by Student Name, Student ID (e.g. RG24XXXX), Course Name, or Contact Number..."
              className="w-full rounded-xl border border-slate-300 bg-slate-50/60 pl-10 pr-4 py-2.5 text-xs font-medium text-slate-900 focus:border-[#1E3A8A] focus:bg-white focus:outline-hidden"
            />
          </div>

          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-600">
              <Filter className="h-3.5 w-3.5 text-slate-400" />
              <span>Course:</span>
            </div>
            {(["ALL", "CERT", "NON-CERT"] as const).map((courseOpt) => (
              <button
                key={courseOpt}
                type="button"
                onClick={() => {
                  setSelectedCourse(courseOpt);
                  setPage(1);
                }}
                className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition-colors cursor-pointer ${
                  selectedCourse === courseOpt
                    ? "bg-[#1E3A8A] text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {courseOpt === "ALL" ? "All Courses" : courseOpt}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Strict 4-Column Student Directory Table */}
      <div className="overflow-x-auto">
        {isLoading ? (
          <div className="p-6">
            <TableSkeleton rows={8} />
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-sm font-bold text-slate-700">
              No students match your current search or course filter.
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Try clearing the search query or switching the course filter to
              All Courses.
            </p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-5">
                  <button
                    type="button"
                    onClick={() => handleSort("name")}
                    className="inline-flex items-center gap-1.5 hover:text-[#1E3A8A] cursor-pointer"
                  >
                    <span>Student Name</span>
                    {renderSortIcon("name")}
                  </button>
                </th>
                <th className="py-3.5 px-5">
                  <button
                    type="button"
                    onClick={() => handleSort("student_id")}
                    className="inline-flex items-center gap-1.5 hover:text-[#1E3A8A] cursor-pointer"
                  >
                    <span>Student ID</span>
                    {renderSortIcon("student_id")}
                  </button>
                </th>
                <th className="py-3.5 px-5">
                  <button
                    type="button"
                    onClick={() => handleSort("contact_number")}
                    className="inline-flex items-center gap-1.5 hover:text-[#1E3A8A] cursor-pointer"
                  >
                    <span>Contact Number</span>
                    {renderSortIcon("contact_number")}
                  </button>
                </th>
                <th className="py-3.5 px-5">
                  <button
                    type="button"
                    onClick={() => handleSort("course")}
                    className="inline-flex items-center gap-1.5 hover:text-[#1E3A8A] cursor-pointer"
                  >
                    <span>Course</span>
                    {renderSortIcon("course")}
                  </button>
                </th>
                <th className="py-3.5 px-5">
                  <button
                    type="button"
                    onClick={() => handleSort("course_name")}
                    className="inline-flex items-center gap-1.5 hover:text-[#1E3A8A] cursor-pointer"
                  >
                    <span>
                      {selectedCourse === "CERT"
                        ? "Course Name"
                        : selectedCourse === "NON-CERT"
                        ? "Class (I–XII)"
                        : "Course Name / Class (I–XII)"}
                    </span>
                    {renderSortIcon("course_name")}
                  </button>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-xs">
              {items.map((student) => {
                const profileHref = `${resolvedBasePath}/${encodeURIComponent(
                  student.id
                )}`;
                const rawAttr = (student.course_name || "").trim();
                const cleanAttr =
                  rawAttr &&
                  rawAttr.toUpperCase() !== "CERT" &&
                  rawAttr.toUpperCase() !== "NON-CERT" &&
                  rawAttr.toUpperCase() !== "GENERAL"
                    ? student.course === "NON-CERT"
                      ? `Class ${rawAttr.replace(/^Class\s+/i, "")}`
                      : rawAttr
                    : "";
                return (
                  <tr
                    key={student.id}
                    className="hover:bg-blue-50/40 transition-colors"
                  >
                    <td className="py-3.5 px-5 font-bold text-slate-900">
                      <Link
                        href={profileHref}
                        className="text-[#1E3A8A] hover:text-[#2563EB] hover:underline font-extrabold"
                      >
                        {student.name}
                      </Link>
                    </td>
                    <td className="py-3.5 px-5 font-mono">
                      <Link
                        href={profileHref}
                        className="inline-flex items-center rounded-lg bg-slate-100 hover:bg-blue-100 px-2.5 py-1 text-xs font-mono font-bold text-[#1E3A8A] transition-colors"
                      >
                        {student.student_id || "UNASSIGNED"}
                      </Link>
                    </td>
                    <td className="py-3.5 px-5 font-mono text-slate-700">
                      {student.contact_number &&
                      student.contact_number !== "0000000000"
                        ? student.contact_number
                        : "—"}
                    </td>
                    <td className="py-3.5 px-5">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                          student.course === "CERT"
                            ? "bg-blue-50 text-[#1E3A8A] border border-blue-200"
                            : "bg-amber-50 text-amber-900 border border-amber-200"
                        }`}
                      >
                        {student.course}
                      </span>
                    </td>
                    <td className="py-3.5 px-5 font-bold text-slate-800">
                      {cleanAttr}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-slate-200 bg-slate-50/60 px-5 py-3.5 text-xs">
        <p className="text-slate-600">
          Showing{" "}
          <span className="font-bold text-slate-900">
            {items.length === 0 ? 0 : (meta.page - 1) * meta.page_size + 1}
          </span>{" "}
          to{" "}
          <span className="font-bold text-slate-900">
            {Math.min(meta.page * meta.page_size, meta.total)}
          </span>{" "}
          of <span className="font-bold text-slate-900">{meta.total}</span>{" "}
          students
        </p>

        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 px-3 py-1.5 font-bold text-slate-700 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
            <span>Previous</span>
          </button>
          <span className="px-2 font-bold text-slate-700">
            Page {meta.page} of {Math.max(1, meta.total_pages)}
          </span>
          <button
            type="button"
            disabled={page >= meta.total_pages}
            onClick={() => setPage((p) => p + 1)}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 px-3 py-1.5 font-bold text-slate-700 cursor-pointer"
          >
            <span>Next</span>
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
}
