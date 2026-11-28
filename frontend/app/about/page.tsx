import Link from "next/link";
import MeshBackground from "@/components/MeshBackground";
import Reveal from "@/components/Reveal";
import {
  PublicHeader,
  GOOGLE_MAPS_URL,
  RGYCSM_COURSES_URL,
} from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import {
  BookOpen,
  CheckCircle2,
  ArrowUpRight,
  MapPin,
  Shield,
  Target,
  Users,
} from "lucide-react";

export default function AboutPage() {
  return (
    <div className="bw-mesh-page relative flex min-h-screen flex-col font-sans">
      <MeshBackground />
      <PublicHeader />

      <main className="relative z-10 flex-1 pt-28 pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-10">
          <Reveal>
            <div className="space-y-3">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--cyan)]">
                Affiliated to RGYCSM · ASC WB-631
              </span>
              <h1 className="font-sora text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[var(--text)]">
                About Brightway Computer Education
              </h1>
              <p className="text-base text-[var(--muted)] max-w-2xl leading-relaxed">
                An authorised computer training centre in Rajdanga Gold Park,
                Kolkata, dedicated to 1:1 practical lab learning and
                government-recognised RGYCSM certification.
              </p>
            </div>
          </Reveal>

          {/* Affiliation Spotlight */}
          <Reveal>
            <div className="glass p-6 sm:p-8 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--glass-brd)]">
                <div>
                  <span className="font-mono text-xs text-[var(--cyan)]">
                    NATIONAL AFFILIATION
                  </span>
                  <h2 className="font-sora text-xl sm:text-2xl font-semibold text-[var(--text)] mt-1">
                    Rajiv Gandhi Youth Computer Saksharta Mission (RGYCSM)
                  </h2>
                </div>
                <a
                  href={RGYCSM_COURSES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--cyan)] px-5 py-2.5 text-xs font-semibold text-[#06080C]"
                >
                  <span>Verify on rgycsm.org</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <p className="text-sm text-[var(--muted)] leading-relaxed">
                Brightway Computer Education conducts certified diploma and
                certificate courses under the curriculum of Rajiv Gandhi Youth
                Computer Saksharta Mission (RGYCSM, ISO 9001:2015 Certified).
                Our flagship programs — ADOAP, DCAE, DDTP, and RCIT — prepare
                students for practical careers with verifiable certificates.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {[
                  "Nationally Recognised RGYCSM Certificates",
                  "1:1 Practical Laboratory Workstations",
                  "Online Fee Receipts & Digital ID Card",
                ].map((feat) => (
                  <div
                    key={feat}
                    className="flex items-center gap-2 rounded-xl bg-white/[0.04] border border-[var(--glass-brd)] px-3.5 py-2.5 text-xs font-medium text-[var(--text)]"
                  >
                    <CheckCircle2 className="h-4 w-4 text-[var(--cyan)] shrink-0" />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Mission & Vision */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Reveal>
              <div className="glass h-full p-6 sm:p-7 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)]">
                  <Target className="h-5 w-5" />
                </div>
                <h3 className="font-sora text-lg font-semibold text-[var(--text)]">
                  Our Mission
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  To empower youth and school learners with practical computer
                  fluency, Tally Prime with GST accounting, graphic publishing,
                  and modern programming skills.
                </p>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <div className="glass h-full p-6 sm:p-7 space-y-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)]">
                  <Shield className="h-5 w-5" />
                </div>
                <h3 className="font-sora text-lg font-semibold text-[var(--text)]">
                  Our Commitment
                </h3>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  To provide 100% hands-on workstation practice, transparent
                  digital fee receipts, and recognised RGYCSM diplomas.
                </p>
              </div>
            </Reveal>
          </div>

          {/* Core Strengths */}
          <Reveal>
            <div className="glass p-6 sm:p-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <div className="flex items-center gap-2 font-sora font-semibold text-sm text-[var(--text)] mb-2">
                    <BookOpen className="h-4 w-4 text-[var(--cyan)]" />
                    1:1 Lab Practice
                  </div>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    Every concept is practised immediately on your own computer.
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-sora font-semibold text-sm text-[var(--text)] mb-2">
                    <Users className="h-4 w-4 text-[var(--cyan)]" />
                    Personal Faculty Guidance
                  </div>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    Small morning and evening batches for diploma and Class
                    IV–XII students.
                  </p>
                </div>

                <div>
                  <div className="flex items-center gap-2 font-sora font-semibold text-sm text-[var(--text)] mb-2">
                    <Shield className="h-4 w-4 text-[var(--cyan)]" />
                    Digital Student Portal
                  </div>
                  <p className="text-xs text-[var(--muted)] leading-relaxed">
                    Online Razorpay tuition payments, PDF invoices, and digital
                    ID cards.
                  </p>
                </div>
              </div>

              <div className="pt-5 border-t border-[var(--glass-brd)] flex flex-wrap items-center justify-between gap-4">
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--glass-brd)] bg-white/[0.04] px-5 py-2.5 text-xs font-medium text-[var(--text)]"
                >
                  <MapPin className="h-4 w-4 text-[var(--cyan)]" />
                  <span>Locate Campus on Google Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/admissions"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--cyan)] px-6 py-2.5 text-xs font-semibold text-[#06080C]"
                >
                  <span>Apply for Admission</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
