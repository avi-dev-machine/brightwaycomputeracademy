"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Images,
  ChevronLeft,
  ChevronRight,
  X,
  Calendar,
  Maximize2,
  LayoutGrid,
  GalleryHorizontal,
} from "lucide-react";
import { api } from "@/lib/api/client";
import { ScrollReveal, SectionHeader } from "@/components/ui/academy-primitives";

interface AlbumPhoto {
  id: string;
  caption: string;
  image_url: string;
  year: number;
  uploaded_at: string;
}

interface PhotoAlbum {
  id: string;
  title: string;
  year: number;
  description: string;
  photos: AlbumPhoto[];
}

interface FlatGalleryPhoto extends AlbumPhoto {
  albumTitle: string;
  albumYear: number;
  albumDescription: string;
}

/**
 * Dynamic Super Admin Photo Gallery Section (`components/sections/CampusGallerySection.tsx`):
 * - Automatically fetches all photo albums & photographs uploaded from the Super Admin Portal (`/admin/albums`)
 *   via `GET /v1/albums`.
 * - Supports both a refined Bento Grid arrangement and an Interactive Carousel view, plus a full-screen
 *   lightbox preview and year filter tabs.
 */
export function CampusGallerySection() {
  const [selectedYear, setSelectedYear] = useState<string>("ALL");
  const [layoutMode, setLayoutMode] = useState<"BENTO" | "CAROUSEL">("BENTO");
  const [carouselIdx, setCarouselIdx] = useState<number>(0);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  const { data: albums, isLoading } = useQuery<PhotoAlbum[]>({
    queryKey: ["public", "landing-albums"],
    queryFn: () => api.get<PhotoAlbum[]>("/v1/albums"),
  });

  const allPhotos: FlatGalleryPhoto[] = [];
  const availableYearsSet = new Set<number>();

  for (const album of albums || []) {
    if (album.year) availableYearsSet.add(album.year);
    for (const photo of album.photos || []) {
      if (photo.image_url) {
        allPhotos.push({
          ...photo,
          albumTitle: album.title,
          albumYear: album.year,
          albumDescription: album.description || "",
        });
      }
    }
  }

  const availableYears = Array.from(availableYearsSet).sort((a, b) => b - a);
  const filteredPhotos =
    selectedYear === "ALL"
      ? allPhotos
      : allPhotos.filter((p) => String(p.albumYear) === selectedYear);

  const safeCarouselIdx =
    filteredPhotos.length > 0 ? carouselIdx % filteredPhotos.length : 0;

  const prevCarousel = () => {
    if (filteredPhotos.length === 0) return;
    setCarouselIdx(
      (prev) => (prev - 1 + filteredPhotos.length) % filteredPhotos.length
    );
  };

  const nextCarousel = () => {
    if (filteredPhotos.length === 0) return;
    setCarouselIdx((prev) => (prev + 1) % filteredPhotos.length);
  };

  return (
    <section
      id="gallery"
      className="relative bg-white py-20 sm:py-28 lg:py-36 border-b border-[#0A1F44]/[0.07]"
    >
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Section Header + Layout Switcher (Bento vs Carousel) */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <ScrollReveal>
            <SectionHeader
              index="03 / ACADEMY GALLERY"
              eyebrow="Super Admin Curated Photo Archive"
              title={
                <>
                  Moments from our{" "}
                  <span className="italic font-medium text-[#1D4ED8]">
                    laboratories &amp; convocations.
                  </span>
                </>
              }
              subtitle="Official photographs and event albums uploaded directly from the Brightway Super Admin Portal."
            />
          </ScrollReveal>

          <ScrollReveal delayMs={100}>
            <div className="flex flex-wrap items-center gap-3">
              {/* Year Filter Pills */}
              {availableYears.length > 0 && (
                <div className="inline-flex items-center gap-1 rounded-full p-1.5 soft-inset">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedYear("ALL");
                      setCarouselIdx(0);
                    }}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      selectedYear === "ALL"
                        ? "bg-[#0A1F44] text-white shadow-2xs"
                        : "text-[#0A1F44]/70 hover:text-[#0A1F44]"
                    }`}
                  >
                    All Years
                  </button>
                  {availableYears.map((yr) => (
                    <button
                      key={yr}
                      type="button"
                      onClick={() => {
                        setSelectedYear(String(yr));
                        setCarouselIdx(0);
                      }}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                        selectedYear === String(yr)
                          ? "bg-[#0A1F44] text-white shadow-2xs"
                          : "text-[#0A1F44]/70 hover:text-[#0A1F44]"
                      }`}
                    >
                      {yr}
                    </button>
                  ))}
                </div>
              )}

              {/* View Toggle: Bento Arrangement vs Carousel */}
              <div className="inline-flex items-center gap-1 rounded-full p-1.5 soft-inset">
                <button
                  type="button"
                  onClick={() => setLayoutMode("BENTO")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    layoutMode === "BENTO"
                      ? "bg-[#1D4ED8] text-white shadow-2xs"
                      : "text-[#0A1F44]/70 hover:text-[#0A1F44]"
                  }`}
                >
                  <LayoutGrid className="h-3.5 w-3.5" />
                  <span>Bento Grid</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLayoutMode("CAROUSEL")}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                    layoutMode === "CAROUSEL"
                      ? "bg-[#1D4ED8] text-white shadow-2xs"
                      : "text-[#0A1F44]/70 hover:text-[#0A1F44]"
                  }`}
                >
                  <GalleryHorizontal className="h-3.5 w-3.5" />
                  <span>Carousel</span>
                </button>
              </div>
            </div>
          </ScrollReveal>
        </div>

        {/* Content State */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-7 h-80 rounded-3xl soft-inset animate-pulse" />
            <div className="md:col-span-5 h-80 rounded-3xl soft-inset animate-pulse" />
          </div>
        ) : filteredPhotos.length === 0 ? (
          <div className="rounded-[28px] soft-card p-10 sm:p-14 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl icon-tile-gold text-[#C9A227]">
              <Images className="h-6 w-6" strokeWidth={1.5} />
            </div>
            <div className="space-y-1.5 max-w-md mx-auto">
              <p className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[#C9A227]">
                SUPER ADMIN PHOTO ARCHIVE
              </p>
              <h3 className="font-cormorant text-2xl sm:text-3xl font-semibold text-[#0A1F44]">
                Campus &amp; Event Photographs
              </h3>
              <p className="text-xs sm:text-sm text-[#0A1F44]/70 leading-relaxed">
                New photographs uploaded by the Super Admin in the Photo Albums
                manager (<code className="font-mono-tech">/admin/albums</code>)
                are automatically showcased here.
              </p>
            </div>
          </div>
        ) : layoutMode === "BENTO" ? (
          /* =================================================================
             A. ASYMMETRIC BENTO GALLERY ARRANGEMENT
             ================================================================= */
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            {filteredPhotos.map((photo, idx) => {
              // Asymmetric Bento spans: 7/5 alternating pattern
              const pattern = idx % 4;
              const colSpan =
                pattern === 0
                  ? "md:col-span-7"
                  : pattern === 1
                  ? "md:col-span-5"
                  : pattern === 2
                  ? "md:col-span-5"
                  : "md:col-span-7";
              return (
                <div
                  key={`${photo.id}-${idx}`}
                  onClick={() => setLightboxIdx(idx)}
                  className={`${colSpan} group relative overflow-hidden rounded-[26px] soft-card p-3 cursor-pointer`}
                >
                  <div className="relative h-64 sm:h-80 w-full overflow-hidden rounded-2xl bg-[#E6EEFB]/50">
                    <img
                      src={photo.image_url}
                      alt={photo.caption || photo.albumTitle}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050F24]/75 via-[#050F24]/15 to-transparent" />

                    {/* Top Album Year Badge */}
                    <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#050F24]/75 backdrop-blur-md border border-[#C9A227]/45 px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-[0.16em] text-[#E8CF7A]">
                        <Calendar className="h-3 w-3" />
                        <span>
                          {photo.albumYear} · {photo.albumTitle}
                        </span>
                      </span>

                      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-white/85 text-[#0A1F44] opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="h-3.5 w-3.5" />
                      </span>
                    </div>

                    {/* Bottom Photo Caption */}
                    <div className="absolute bottom-3.5 left-4 right-4 text-white">
                      <p className="font-cormorant text-xl sm:text-2xl font-semibold leading-snug">
                        {photo.caption || photo.albumTitle}
                      </p>
                      {photo.albumDescription && (
                        <p className="text-xs text-[#E6EEFB]/80 line-clamp-1 mt-0.5">
                          {photo.albumDescription}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* =================================================================
             B. INTERACTIVE CAROUSEL SHOWCASE
             ================================================================= */
          <div className="rounded-[28px] soft-card-gold p-5 sm:p-8 space-y-6">
            <div className="relative overflow-hidden rounded-2xl bg-[#050F24] h-[340px] sm:h-[460px]">
              <img
                src={filteredPhotos[safeCarouselIdx].image_url}
                alt={
                  filteredPhotos[safeCarouselIdx].caption ||
                  filteredPhotos[safeCarouselIdx].albumTitle
                }
                onClick={() => setLightboxIdx(safeCarouselIdx)}
                className="h-full w-full object-contain sm:object-cover cursor-pointer"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050F24]/85 via-transparent to-transparent" />

              {/* Left / Right Controls */}
              {filteredPhotos.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevCarousel}
                    aria-label="Previous photograph"
                    className="absolute left-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 hover:bg-white text-[#0A1F44] shadow-lg cursor-pointer"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={nextCarousel}
                    aria-label="Next photograph"
                    className="absolute right-4 top-1/2 -translate-y-1/2 flex h-11 w-11 items-center justify-center rounded-full bg-white/90 hover:bg-white text-[#0A1F44] shadow-lg cursor-pointer"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                </>
              )}

              {/* Caption Overlay */}
              <div className="absolute bottom-5 left-6 right-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3 text-white">
                <div>
                  <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[#E8CF7A]">
                    {filteredPhotos[safeCarouselIdx].albumYear} ·{" "}
                    {filteredPhotos[safeCarouselIdx].albumTitle}
                  </span>
                  <h3 className="font-cormorant text-2xl sm:text-3xl font-semibold mt-0.5">
                    {filteredPhotos[safeCarouselIdx].caption ||
                      filteredPhotos[safeCarouselIdx].albumTitle}
                  </h3>
                </div>
                <span className="font-mono-tech text-xs text-[#E8CF7A]">
                  {safeCarouselIdx + 1} / {filteredPhotos.length}
                </span>
              </div>
            </div>

            {/* Thumbnail Strip */}
            {filteredPhotos.length > 1 && (
              <div className="flex items-center gap-3 overflow-x-auto pb-1">
                {filteredPhotos.map((thumb, idx) => (
                  <button
                    key={`${thumb.id}-thumb-${idx}`}
                    type="button"
                    onClick={() => setCarouselIdx(idx)}
                    className={`relative h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition-all cursor-pointer ${
                      idx === safeCarouselIdx
                        ? "border-[#C9A227] scale-105 shadow-sm"
                        : "border-transparent opacity-60 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={thumb.image_url}
                      alt={thumb.caption}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {lightboxIdx !== null && filteredPhotos[lightboxIdx] && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setLightboxIdx(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#050F24]/90 backdrop-blur-md p-4 sm:p-8"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full rounded-3xl bg-[#0A1F44] border border-[#C9A227]/40 p-4 sm:p-6 text-white shadow-2xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <div>
                <span className="font-mono-tech text-[10.5px] uppercase tracking-[0.2em] text-[#E8CF7A]">
                  {filteredPhotos[lightboxIdx].albumYear} ·{" "}
                  {filteredPhotos[lightboxIdx].albumTitle}
                </span>
                <h3 className="font-cormorant text-2xl font-semibold">
                  {filteredPhotos[lightboxIdx].caption ||
                    filteredPhotos[lightboxIdx].albumTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIdx(null)}
                aria-label="Close lightbox"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="relative max-h-[72vh] overflow-hidden rounded-2xl bg-[#050F24] flex items-center justify-center">
              <img
                src={filteredPhotos[lightboxIdx].image_url}
                alt={filteredPhotos[lightboxIdx].caption}
                className="max-h-[70vh] w-auto object-contain"
              />
            </div>

            {filteredPhotos.length > 1 && (
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx(
                      (lightboxIdx - 1 + filteredPhotos.length) %
                        filteredPhotos.length
                    )
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>
                <span className="font-mono-tech text-xs text-[#E8CF7A]">
                  {lightboxIdx + 1} of {filteredPhotos.length}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setLightboxIdx((lightboxIdx + 1) % filteredPhotos.length)
                  }
                  className="inline-flex items-center gap-1.5 rounded-full bg-white/10 hover:bg-white/20 px-4 py-2 text-xs font-semibold cursor-pointer"
                >
                  <span>Next</span>
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
