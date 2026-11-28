import Link from "next/link";
import {
  PublicHeader,
  GOOGLE_MAPS_URL,
  RGYCSM_COURSES_URL,
} from "@/components/layout/public-header";
import { PublicFooter } from "@/components/layout/public-footer";
import {
  MapPin,
  Clock,
  ArrowUpRight,
  Navigation,
  Phone,
  BookOpen,
} from "lucide-react";

export default function ContactPage() {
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
              CAMPUS DIRECTORY · KOLKATA 700107
            </p>
            <h1
              className="text-3xl sm:text-4xl font-semibold tracking-[-0.025em]"
              style={{ color: "var(--bw-text)" }}
            >
              Campus Location &amp; Laboratory Hours
            </h1>
            <p
              className="text-sm max-w-2xl leading-relaxed"
              style={{ color: "var(--bw-text-secondary)" }}
            >
              Visit our Rajdanga Gold Park campus for RGYCSM course admissions,
              practical laboratory sessions, certificate distribution, and
              student portal assistance.
            </p>
          </div>
        </section>

        <section className="py-12 sm:py-16">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
              {/* Left Column: Details */}
              <div className="bw-card rounded-xl p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-6">
                  <div>
                    <span
                      className="font-mono text-xs uppercase tracking-wider"
                      style={{ color: "var(--bw-accent)" }}
                    >
                      Authorized Study Centre WB-631
                    </span>
                    <h2
                      className="text-xl sm:text-2xl font-semibold mt-1"
                      style={{ color: "var(--bw-text)" }}
                    >
                      Brightway Computer Education
                    </h2>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: "var(--bw-accent-subtle)",
                        color: "var(--bw-accent)",
                      }}
                    >
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p
                        className="text-xs font-semibold"
                        style={{ color: "var(--bw-text)" }}
                      >
                        Campus Address
                      </p>
                      <p
                        className="text-xs mt-0.5 leading-relaxed"
                        style={{ color: "var(--bw-text-secondary)" }}
                      >
                        18, Rajdanga Gold Park, Kolkata – 700 107
                      </p>
                      <a
                        href={GOOGLE_MAPS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1.5 inline-flex items-center gap-1 text-xs font-medium hover:underline"
                        style={{ color: "var(--bw-accent)" }}
                      >
                        <span>Open in Google Maps</span>
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: "var(--bw-accent-subtle)",
                        color: "var(--bw-accent)",
                      }}
                    >
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p
                        className="text-xs font-semibold"
                        style={{ color: "var(--bw-text)" }}
                      >
                        Admissions &amp; Desk Contact
                      </p>
                      <p
                        className="text-xs font-mono mt-0.5"
                        style={{ color: "var(--bw-text-secondary)" }}
                      >
                        +91 8013554924
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg"
                      style={{
                        backgroundColor: "var(--bw-accent-subtle)",
                        color: "var(--bw-accent)",
                      }}
                    >
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p
                        className="text-xs font-semibold"
                        style={{ color: "var(--bw-text)" }}
                      >
                        Laboratory &amp; Office Schedule
                      </p>
                      <p
                        className="text-xs mt-0.5"
                        style={{ color: "var(--bw-text-secondary)" }}
                      >
                        Monday – Saturday · Morning &amp; Evening Practical
                        Batches
                      </p>
                    </div>
                  </div>
                </div>

                <div
                  className="pt-5 flex flex-wrap gap-3"
                  style={{ borderTop: "1px solid var(--bw-border)" }}
                >
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-medium text-white"
                    style={{ backgroundColor: "var(--bw-accent)" }}
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Launch Google Maps</span>
                  </a>
                  <Link
                    href="/admissions"
                    className="bw-card inline-flex items-center gap-2 rounded-md px-4 py-2.5 text-xs font-medium"
                    style={{ color: "var(--bw-text)" }}
                  >
                    <span>Online Admission Form</span>
                  </Link>
                </div>
              </div>

              {/* Right Column: Direct Navigation Card */}
              <div className="bw-card rounded-xl p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-3">
                  <span
                    className="font-mono text-xs uppercase tracking-wider"
                    style={{ color: "var(--bw-text-muted)" }}
                  >
                    GEOLOCATION &amp; TRANSIT
                  </span>
                  <h3
                    className="text-xl font-semibold"
                    style={{ color: "var(--bw-text)" }}
                  >
                    Direct Navigation to Campus
                  </h3>
                  <p
                    className="text-xs sm:text-sm leading-relaxed"
                    style={{ color: "var(--bw-text-secondary)" }}
                  >
                    Use our verified Google Maps pin for turn-by-turn directions
                    to 18, Rajdanga Gold Park, Kolkata – 700 107.
                  </p>
                </div>

                <div
                  className="rounded-xl p-6 text-center space-y-4"
                  style={{
                    backgroundColor: "var(--bw-elevated)",
                    border: "1px solid var(--bw-border)",
                  }}
                >
                  <div
                    className="mx-auto flex h-12 w-12 items-center justify-center rounded-lg"
                    style={{
                      backgroundColor: "var(--bw-accent-subtle)",
                      color: "var(--bw-accent)",
                    }}
                  >
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <p
                      className="font-semibold text-sm"
                      style={{ color: "var(--bw-text)" }}
                    >
                      Brightway Computer Education
                    </p>
                    <p
                      className="text-xs mt-0.5"
                      style={{ color: "var(--bw-text-secondary)" }}
                    >
                      18, Rajdanga Gold Park, Kolkata – 700 107
                    </p>
                  </div>
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full rounded-md py-3 px-5 text-xs font-medium text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: "var(--bw-accent)" }}
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Open Directions in Google Maps</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div
                  className="flex items-center justify-between text-xs pt-3"
                  style={{
                    borderTop: "1px solid var(--bw-border)",
                    color: "var(--bw-text-muted)",
                  }}
                >
                  <a
                    href={RGYCSM_COURSES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:underline"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>RGYCSM Registry (rgycsm.org)</span>
                  </a>
                  <span className="font-mono">ISO 9001:2015</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
