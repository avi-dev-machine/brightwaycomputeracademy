"use client";

import { useState } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  ArrowUpRight,
  Search,
  MapPin,
  FileText,
} from "lucide-react";
import {
  PublicHeader,
  GOOGLE_MAPS_URL,
  RGYCSM_COURSES_URL,
} from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import { ACADEMY_COURSES as rgycsmCourses } from "@/content/site";

export default function CoursesPage() {
  const [searchTerm, setSearchTerm] = useState("");

  const filtered = rgycsmCourses.filter((c) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      c.code.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      c.highlights.some((h) => h.toLowerCase().includes(q))
    );
  });

  return (
    <div className="bw-shell flex min-h-screen flex-col font-sans">
      <PublicHeader />

      <main className="flex-1">
        {/* Page Header */}
        <section className="bw-hairline-b py-14 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-3xl">
                <p
                  className="font-mono text-xs uppercase tracking-wider"
                  style={{ color: "var(--bw-text-muted)" }}
                >
                  ACADEMIC CURRICULUM · RGYCSM AFFILIATED (WB-631)
                </p>
                <h1
                  className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em]"
                  style={{ color: "var(--bw-text)" }}
                >
                  Academic Programs &amp; Technical Syllabi
                </h1>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--bw-text-secondary)" }}
                >
                  Explore our RGYCSM-affiliated Advance Diplomas, Computerized
                  Accounting &amp; Desktop Publishing programs, Foundation
                  Certificates, and Class IV–XII Computer Science instruction.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={RGYCSM_COURSES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--bw-accent)" }}
                >
                  <span>Official RGYCSM Course Registry</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bw-card inline-flex items-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-medium"
                  style={{ color: "var(--bw-text)" }}
                >
                  <MapPin className="h-3.5 w-3.5" />
                  <span>Campus Location</span>
                </a>
              </div>
            </div>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
            {/* Search Filter */}
            <div className="bw-card flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl">
              <div className="relative flex-1 max-w-md">
                <Search
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4"
                  style={{ color: "var(--bw-text-muted)" }}
                />
                <input
                  type="text"
                  placeholder="Filter by code or topic (ADOAP, DCAE, DDTP, Tally, Photoshop, Python)..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-md pl-10 pr-4 py-2 text-xs font-medium focus:outline-none"
                  style={{
                    backgroundColor: "var(--bw-bg)",
                    border: "1px solid var(--bw-border)",
                    color: "var(--bw-text)",
                  }}
                />
              </div>
              <div
                className="text-xs font-mono"
                style={{ color: "var(--bw-text-secondary)" }}
              >
                SHOWING {filtered.length} PROGRAMS
              </div>
            </div>

            {/* Course Cards (Course fee values removed per earlier requirement) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filtered.map((item) => (
                <div
                  key={item.code}
                  className="bw-card rounded-xl p-6 sm:p-7 flex flex-col justify-between space-y-6"
                >
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span
                          className="rounded px-2.5 py-1 font-mono text-xs font-semibold text-white"
                          style={{ backgroundColor: "var(--bw-accent)" }}
                        >
                          {item.code}
                        </span>
                        <span
                          className="font-mono text-[11px] uppercase tracking-wider"
                          style={{ color: "var(--bw-text-muted)" }}
                        >
                          {item.category}
                        </span>
                      </div>
                    </div>

                    <h2
                      className="text-lg sm:text-xl font-semibold"
                      style={{ color: "var(--bw-text)" }}
                    >
                      {item.title}
                    </h2>
                    <p
                      className="text-xs sm:text-sm leading-relaxed"
                      style={{ color: "var(--bw-text-secondary)" }}
                    >
                      {item.description}
                    </p>

                    <div
                      className="flex flex-wrap items-center gap-4 text-xs px-3.5 py-2.5 rounded-lg"
                      style={{
                        backgroundColor: "var(--bw-elevated)",
                        border: "1px solid var(--bw-border)",
                        color: "var(--bw-text-secondary)",
                      }}
                    >
                      <span className="inline-flex items-center gap-1.5">
                        <Clock
                          className="h-3.5 w-3.5"
                          style={{ color: "var(--bw-accent)" }}
                        />
                        Duration:{" "}
                        <strong style={{ color: "var(--bw-text)" }}>
                          {item.duration}
                        </strong>
                      </span>
                      <span>·</span>
                      <span>
                        Eligibility:{" "}
                        <strong style={{ color: "var(--bw-text)" }}>
                          {item.eligibility}
                        </strong>
                      </span>
                    </div>

                    <div
                      className="space-y-2 pt-3"
                      style={{ borderTop: "1px solid var(--bw-border)" }}
                    >
                      {item.highlights.map((h) => (
                        <div
                          key={h}
                          className="flex items-start gap-2.5 text-xs"
                          style={{ color: "var(--bw-text-secondary)" }}
                        >
                          <CheckCircle2
                            className="h-4 w-4 shrink-0 mt-0.5"
                            style={{ color: "var(--bw-accent)" }}
                          />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div
                    className="pt-4 flex flex-wrap items-center justify-between gap-3"
                    style={{ borderTop: "1px solid var(--bw-border)" }}
                  >
                    <Link
                      href={`/admissions?course=${encodeURIComponent(
                        item.code
                      )}`}
                      className="inline-flex items-center gap-1.5 rounded-md px-4 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90"
                      style={{ backgroundColor: "var(--bw-accent)" }}
                    >
                      <FileText className="h-3.5 w-3.5" />
                      <span>Online Admission Form</span>
                    </Link>
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-1 text-xs font-medium hover:underline"
                      style={{ color: "var(--bw-text)" }}
                    >
                      <span>Enrolled Student Login</span>
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
