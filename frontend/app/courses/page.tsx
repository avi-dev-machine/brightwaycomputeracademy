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
import MeshBackground from "@/components/MeshBackground";
import Reveal from "@/components/Reveal";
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
    <div className="bw-mesh-page relative flex min-h-screen flex-col font-sans">
      <MeshBackground />
      <PublicHeader />

      <main className="relative z-10 flex-1 pt-28 pb-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 space-y-10">
          <Reveal>
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <span className="font-mono text-xs uppercase tracking-wider text-[var(--cyan)]">
                  RGYCSM Affiliated · ASC WB-631
                </span>
                <h1 className="font-sora text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[var(--text)]">
                  Courses &amp; Practical Syllabus
                </h1>
                <p className="text-base text-[var(--muted)] leading-relaxed">
                  Explore our RGYCSM-certified Advance Diplomas, Tally Prime
                  with GST, Graphic Desktop Publishing, Foundation Certificates,
                  and Class IV–XII Computer Science coaching.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={RGYCSM_COURSES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--cyan)] px-5 py-2.5 text-xs font-semibold text-[#06080C]"
                >
                  <span>Official RGYCSM Syllabus</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="glass !rounded-full inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-medium text-[var(--text)]"
                >
                  <MapPin className="h-3.5 w-3.5 text-[var(--cyan)]" />
                  <span>Campus Map</span>
                </a>
              </div>
            </div>
          </Reveal>

          {/* Search Filter */}
          <div className="glass flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
              <input
                type="text"
                placeholder="Search ADOAP, DCAE, DDTP, Tally, Photoshop, Python..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full rounded-full bg-white/[0.04] border border-[var(--glass-brd)] pl-10 pr-4 py-2 text-xs text-[var(--text)] placeholder:text-[var(--muted)] focus:outline-none focus:border-[var(--cyan)]"
              />
            </div>
            <div className="font-mono text-xs text-[var(--muted)] px-2">
              {filtered.length} PROGRAMS
            </div>
          </div>

          {/* Course Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filtered.map((item) => (
              <div
                key={item.code}
                className="glass p-6 sm:p-8 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--cyan)]/15 border border-[var(--cyan)]/35 px-3 py-1 font-mono text-xs font-semibold text-[var(--cyan)]">
                      {item.code}
                    </span>
                    <span className="font-mono text-xs text-[var(--muted)]">
                      {item.category}
                    </span>
                  </div>

                  <h2 className="font-sora text-xl font-semibold text-[var(--text)]">
                    {item.title}
                  </h2>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    {item.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs px-4 py-2.5 rounded-xl bg-white/[0.04] border border-[var(--glass-brd)] text-[var(--muted)]">
                    <span className="inline-flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[var(--cyan)]" />
                      Duration:{" "}
                      <strong className="text-[var(--text)]">
                        {item.duration}
                      </strong>
                    </span>
                    <span>·</span>
                    <span>
                      Eligibility:{" "}
                      <strong className="text-[var(--text)]">
                        {item.eligibility}
                      </strong>
                    </span>
                  </div>

                  <div className="space-y-2 pt-2">
                    {item.highlights.map((h) => (
                      <div
                        key={h}
                        className="flex items-start gap-2.5 text-xs text-[var(--muted)]"
                      >
                        <CheckCircle2 className="h-4 w-4 text-[var(--cyan)] shrink-0 mt-0.5" />
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[var(--glass-brd)] flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href={`/admissions?course=${encodeURIComponent(item.code)}`}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cyan)] px-5 py-2 text-xs font-semibold text-[#06080C]"
                  >
                    <FileText className="h-3.5 w-3.5" />
                    <span>Apply for Admission</span>
                  </Link>
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text)] hover:text-[var(--cyan)]"
                  >
                    <span>Student Login</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
