import Link from "next/link";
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
    <div className="bw-shell flex min-h-screen flex-col font-sans">
      <PublicHeader />

      <main className="flex-1">
        <section className="bw-hairline-b py-14 sm:py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-3">
            <p
              className="font-mono text-xs uppercase tracking-wider"
              style={{ color: "var(--bw-text-muted)" }}
            >
              INSTITUTIONAL CHARTER · AFFILIATED TO RGYCSM (WB-631)
            </p>
            <h1
              className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em]"
              style={{ color: "var(--bw-text)" }}
            >
              About Brightway Computer Education
            </h1>
            <p
              className="text-sm max-w-2xl leading-relaxed"
              style={{ color: "var(--bw-text-secondary)" }}
            >
              An authorized training centre of Rajiv Gandhi Youth Computer
              Saksharta Mission (RGYCSM), dedicated to delivering practical,
              career-focused computer education in Kolkata.
            </p>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 space-y-10">
            {/* Affiliation Spotlight */}
            <div className="bw-card rounded-xl p-6 sm:p-8 space-y-5">
              <div
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5"
                style={{ borderBottom: "1px solid var(--bw-border)" }}
              >
                <div>
                  <span
                    className="font-mono text-xs uppercase tracking-wider"
                    style={{ color: "var(--bw-accent)" }}
                  >
                    Official National Affiliation
                  </span>
                  <h2
                    className="text-xl sm:text-2xl font-semibold mt-1"
                    style={{ color: "var(--bw-text)" }}
                  >
                    Rajiv Gandhi Youth Computer Saksharta Mission (RGYCSM)
                  </h2>
                </div>
                <a
                  href={RGYCSM_COURSES_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-md px-4 py-2.5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                  style={{ backgroundColor: "var(--bw-accent)" }}
                >
                  <span>Verify on rgycsm.org</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>

              <p
                className="text-xs sm:text-sm leading-relaxed"
                style={{ color: "var(--bw-text-secondary)" }}
              >
                <strong style={{ color: "var(--bw-text)" }}>
                  Brightway Computer Education
                </strong>{" "}
                conducts certified diploma and certificate programs under the
                curriculum of{" "}
                <strong style={{ color: "var(--bw-text)" }}>
                  Rajiv Gandhi Youth Computer Saksharta Mission (RGYCSM)
                </strong>
                . Our programs — including ADOAP (Advance Diploma in Office
                Accounting &amp; Publishing), DCAE (Diploma in Computer
                Accounting Expert), DDTP (Diploma in Desktop Publishing), and
                RCIT — equip learners with verifiable credentials for public and
                private sector careers.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
                {[
                  "Nationally Recognized RGYCSM Certificates",
                  "1:1 Practical Laboratory Workstations",
                  "Digital ID Cards & Online Razorpay Fee Desk",
                ].map((feat) => (
                  <div
                    key={feat}
                    className="flex items-center gap-2 rounded-lg px-3.5 py-2.5 text-xs font-medium"
                    style={{
                      backgroundColor: "var(--bw-elevated)",
                      border: "1px solid var(--bw-border)",
                      color: "var(--bw-text)",
                    }}
                  >
                    <CheckCircle2
                      className="h-4 w-4 shrink-0"
                      style={{ color: "var(--bw-accent)" }}
                    />
                    <span>{feat}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Mission & Vision */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bw-card rounded-xl p-6 space-y-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: "var(--bw-accent-subtle)",
                    color: "var(--bw-accent)",
                  }}
                >
                  <Target className="h-5 w-5" />
                </div>
                <h3
                  className="text-base font-semibold"
                  style={{ color: "var(--bw-text)" }}
                >
                  Our Mission
                </h3>
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: "var(--bw-text-secondary)" }}
                >
                  To empower youth and school learners with practical computer
                  proficiency, financial accounting mastery (Tally Prime with
                  GST), graphic publishing, and modern programming skills.
                </p>
              </div>

              <div className="bw-card rounded-xl p-6 space-y-3">
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-lg"
                  style={{
                    backgroundColor: "var(--bw-accent-subtle)",
                    color: "var(--bw-accent)",
                  }}
                >
                  <Shield className="h-5 w-5" />
                </div>
                <h3
                  className="text-base font-semibold"
                  style={{ color: "var(--bw-text)" }}
                >
                  Our Vision
                </h3>
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: "var(--bw-text-secondary)" }}
                >
                  To remain the most trusted computer education institution in
                  the region through 100% practical training, transparent
                  digital fee records, and authoritative RGYCSM certifications.
                </p>
              </div>
            </div>

            {/* Core Values & Location CTA */}
            <div className="bw-card rounded-xl p-6 sm:p-8 space-y-6">
              <h2
                className="text-xl font-semibold"
                style={{ color: "var(--bw-text)" }}
              >
                Institutional Standards
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div>
                  <div
                    className="flex items-center gap-2 font-semibold text-sm mb-2"
                    style={{ color: "var(--bw-text)" }}
                  >
                    <BookOpen
                      className="h-4 w-4"
                      style={{ color: "var(--bw-accent)" }}
                    />
                    Hands-On Laboratory First
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--bw-text-secondary)" }}
                  >
                    Every theoretical concept is paired with immediate practical
                    execution on individual computer systems.
                  </p>
                </div>

                <div>
                  <div
                    className="flex items-center gap-2 font-semibold text-sm mb-2"
                    style={{ color: "var(--bw-text)" }}
                  >
                    <Users
                      className="h-4 w-4"
                      style={{ color: "var(--bw-accent)" }}
                    />
                    Experienced Faculty
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--bw-text-secondary)" }}
                  >
                    Structured batch timings with personal mentorship for both
                    RGYCSM diploma students and Class IV–XII board students.
                  </p>
                </div>

                <div>
                  <div
                    className="flex items-center gap-2 font-semibold text-sm mb-2"
                    style={{ color: "var(--bw-text)" }}
                  >
                    <Shield
                      className="h-4 w-4"
                      style={{ color: "var(--bw-accent)" }}
                    />
                    Digital Student Portal
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--bw-text-secondary)" }}
                  >
                    Every student receives an online account for instant Digital
                    ID Card download and Razorpay tuition fee payment.
                  </p>
                </div>
              </div>

              <div
                className="pt-5 flex flex-wrap items-center justify-between gap-4"
                style={{ borderTop: "1px solid var(--bw-border)" }}
              >
                <a
                  href={GOOGLE_MAPS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="bw-card inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-medium"
                  style={{ color: "var(--bw-text)" }}
                >
                  <MapPin className="h-4 w-4" />
                  <span>Locate Campus on Google Maps</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <Link
                  href="/login"
                  className="inline-flex items-center gap-2 rounded-md px-5 py-2.5 text-xs font-medium text-white"
                  style={{ backgroundColor: "var(--bw-accent)" }}
                >
                  <span>Student Portal Sign In</span>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
