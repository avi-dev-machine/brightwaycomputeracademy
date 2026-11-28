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
  MapPin,
  Clock,
  ArrowUpRight,
  Navigation,
  Phone,
  BookOpen,
} from "lucide-react";

export default function ContactPage() {
  return (
    <div className="bw-mesh-page relative flex min-h-screen flex-col font-sans">
      <MeshBackground />
      <PublicHeader />

      <main className="relative z-10 flex-1 pt-28 pb-20">
        <div className="mx-auto max-w-5xl px-4 sm:px-6 space-y-10">
          <Reveal>
            <div className="space-y-3">
              <span className="font-mono text-xs uppercase tracking-wider text-[var(--cyan)]">
                Rajdanga Gold Park · Kolkata 700107
              </span>
              <h1 className="font-sora text-3xl sm:text-5xl font-semibold tracking-[-0.025em] text-[var(--text)]">
                Visit Our Campus
              </h1>
              <p className="text-base text-[var(--muted)] max-w-2xl leading-relaxed">
                Visit our computer lab for course counselling, batch timings,
                certificate collection, and offline admission support.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            <Reveal>
              <div className="glass h-full p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-6">
                  <div>
                    <span className="font-mono text-xs text-[var(--cyan)]">
                      ASC WB-631
                    </span>
                    <h2 className="font-sora text-xl sm:text-2xl font-semibold text-[var(--text)] mt-1">
                      Brightway Computer Education
                    </h2>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)]">
                      <MapPin className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-sora text-xs font-semibold text-[var(--text)]">
                        Address
                      </p>
                      <p className="text-sm text-[var(--muted)] mt-0.5">
                        18, Rajdanga Gold Park, Kolkata – 700 107
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)]">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-sora text-xs font-semibold text-[var(--text)]">
                        Phone &amp; WhatsApp
                      </p>
                      <p className="text-sm text-[var(--muted)] mt-0.5">
                        +91 8013554924
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)]">
                      <Clock className="h-4 w-4" />
                    </div>
                    <div>
                      <p className="font-sora text-xs font-semibold text-[var(--text)]">
                        Lab Timings
                      </p>
                      <p className="text-sm text-[var(--muted)] mt-0.5">
                        Monday – Saturday · Morning &amp; Evening Batches
                      </p>
                    </div>
                  </div>
                </div>

                <div className="pt-5 border-t border-[var(--glass-brd)] flex flex-wrap gap-3">
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--cyan)] px-5 py-2.5 text-xs font-semibold text-[#06080C]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Open in Google Maps</span>
                  </a>
                  <Link
                    href="/admissions"
                    className="glass !rounded-full inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[var(--text)]"
                  >
                    <span>Online Admission Form</span>
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <div className="glass h-full p-7 flex flex-col justify-between space-y-6">
                <div className="space-y-2">
                  <span className="font-mono text-xs text-[var(--cyan)]">
                    DIRECTIONS
                  </span>
                  <h3 className="font-sora text-xl font-semibold text-[var(--text)]">
                    Find Us on Google Maps
                  </h3>
                  <p className="text-sm text-[var(--muted)] leading-relaxed">
                    Open our verified Google Maps pin for turn-by-turn
                    directions to 18, Rajdanga Gold Park, Kolkata – 700 107.
                  </p>
                </div>

                <div className="rounded-2xl bg-white/[0.04] border border-[var(--glass-brd)] p-6 text-center space-y-4">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[var(--cyan)]/15 text-[var(--cyan)]">
                    <MapPin className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-sora font-semibold text-sm text-[var(--text)]">
                      Brightway Computer Education
                    </p>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      18, Rajdanga Gold Park, Kolkata – 700 107
                    </p>
                  </div>
                  <a
                    href={GOOGLE_MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full rounded-full bg-[var(--cyan)] py-3 px-5 text-xs font-semibold text-[#06080C]"
                  >
                    <Navigation className="h-3.5 w-3.5" />
                    <span>Launch Google Maps Directions</span>
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </div>

                <div className="flex items-center justify-between text-xs text-[var(--muted)] pt-3 border-t border-[var(--glass-brd)]">
                  <a
                    href={RGYCSM_COURSES_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 hover:text-[var(--cyan)]"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    <span>RGYCSM Registry (rgycsm.org)</span>
                  </a>
                  <span className="font-mono">ISO 9001:2015</span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
