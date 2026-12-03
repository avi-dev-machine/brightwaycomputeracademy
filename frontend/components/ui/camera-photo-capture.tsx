"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  Camera,
  Upload,
  X,
  Aperture,
  Loader2,
  RefreshCw,
  AlertCircle,
} from "lucide-react";

interface CameraPhotoCaptureProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
  isUploading?: boolean;
  compact?: boolean;
  cameraLabel?: string;
  fileLabel?: string;
  accent?: "blue" | "teal";
}

function dataUrlToBlob(dataUrl: string): Blob {
  const [header, b64] = dataUrl.split(",");
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}

/**
 * Resize and compress any camera snapshot or gallery image into a crisp JPEG
 * (<= 900px, ~80-180 KB) so mobile 5-12 MB photos never hit Vercel's 4.5 MB
 * body limit or backend upload ceilings.
 */
async function compressImageFile(
  file: File,
  maxDimension = 900,
  quality = 0.84
): Promise<File> {
  if (typeof window === "undefined" || !file.type.startsWith("image/")) {
    return file;
  }

  return new Promise<File>((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      try {
        let { width, height } = img;
        if (width > maxDimension || height > maxDimension) {
          const ratio = Math.min(maxDimension / width, maxDimension / height);
          width = Math.max(1, Math.round(width * ratio));
          height = Math.max(1, Math.round(height * ratio));
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          URL.revokeObjectURL(objectUrl);
          resolve(file);
          return;
        }
        ctx.fillStyle = "#FFFFFF";
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        const baseName = file.name.replace(/\.[^.]+$/, "") || "student-photo";
        const emitBlob = (blob: Blob | null) => {
          URL.revokeObjectURL(objectUrl);
          if (!blob) {
            resolve(file);
            return;
          }
          resolve(new File([blob], `${baseName}.jpg`, { type: "image/jpeg" }));
        };

        if (typeof canvas.toBlob === "function") {
          canvas.toBlob(
            (blob) => {
              if (blob) {
                emitBlob(blob);
              } else {
                try {
                  emitBlob(dataUrlToBlob(canvas.toDataURL("image/jpeg", quality)));
                } catch {
                  emitBlob(null);
                }
              }
            },
            "image/jpeg",
            quality
          );
        } else {
          try {
            emitBlob(dataUrlToBlob(canvas.toDataURL("image/jpeg", quality)));
          } catch {
            emitBlob(null);
          }
        }
      } catch {
        URL.revokeObjectURL(objectUrl);
        resolve(file);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(file);
    };
    img.src = objectUrl;
  });
}

/**
 * Direct Live Camera Capture + File Picker:
 * - Clicking "Take Photo" requests device camera permission via
 *   `navigator.mediaDevices.getUserMedia` and renders a portaled live camera
 *   viewfinder modal (never clipped by parent forms or modals) with front/rear
 *   flip and one-click capture.
 * - Automatically resizes/compresses both camera snapshots and selected files
 *   to compact JPEGs (~100 KB) for instant, reliable uploads on mobile & desktop.
 * - Includes automatic native `capture="environment"` fallback if WebRTC camera
 *   access is blocked or unavailable.
 */
export function CameraPhotoCapture({
  onFileSelected,
  disabled = false,
  isUploading = false,
  compact = false,
  cameraLabel = "Take Photo",
  fileLabel = "Choose File",
  accent = "blue",
}: CameraPhotoCaptureProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const cameraInputRef = useRef<HTMLInputElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [showCameraModal, setShowCameraModal] = useState(false);
  const [activeStream, setActiveStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("user");
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isCameraStarting, setIsCameraStarting] = useState(false);
  const [isVideoReady, setIsVideoReady] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const stopStream = (stream: MediaStream | null) => {
    if (stream) {
      stream.getTracks().forEach((t) => t.stop());
    }
  };

  // Attach active MediaStream to the mounted <video> element reliably
  useEffect(() => {
    if (!showCameraModal || !activeStream || !videoRef.current) return;
    const videoEl = videoRef.current;
    videoEl.srcObject = activeStream;
    const playPromise = videoEl.play();
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(() => {
        // Ignore autoplay interruption; user interaction is already active
      });
    }
  }, [showCameraModal, activeStream]);

  // Clean up tracks on unmount
  useEffect(() => {
    return () => {
      stopStream(activeStream);
    };
  }, [activeStream]);

  const startCamera = async (requestedFacing: "user" | "environment") => {
    if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
      setShowCameraModal(false);
      cameraInputRef.current?.click();
      return;
    }

    stopStream(activeStream);
    setActiveStream(null);
    setIsVideoReady(false);
    setCameraError(null);
    setShowCameraModal(true);
    setIsCameraStarting(true);

    try {
      let stream: MediaStream;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: requestedFacing },
            width: { ideal: 1280 },
            height: { ideal: 960 },
          },
          audio: false,
        });
      } catch {
        // Fallback to any available camera without facingMode constraint
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        });
      }
      setActiveStream(stream);
    } catch (err) {
      const msg =
        err instanceof Error && err.name === "NotAllowedError"
          ? "Camera permission was denied. Please allow camera access in your browser address bar and try again, or use the Native Camera button below."
          : "Could not access live camera directly. You can use the Native Camera or Choose File button below.";
      setCameraError(msg);
    } finally {
      setIsCameraStarting(false);
    }
  };

  const handleCloseModal = () => {
    stopStream(activeStream);
    setActiveStream(null);
    setIsVideoReady(false);
    setShowCameraModal(false);
    setCameraError(null);
  };

  const handleSwitchCamera = () => {
    const nextFacing = facingMode === "user" ? "environment" : "user";
    setFacingMode(nextFacing);
    void startCamera(nextFacing);
  };

  const emitOptimizedFile = async (rawFile: File) => {
    setIsProcessing(true);
    try {
      const optimized = await compressImageFile(rawFile);
      onFileSelected(optimized);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleSnapPhoto = () => {
    const video = videoRef.current;
    if (!video) return;

    const vw = video.videoWidth || 640;
    const vh = video.videoHeight || 480;
    if (!vw || !vh) {
      setCameraError("Camera feed is still initializing. Please wait a second and tap Capture again.");
      return;
    }

    const maxDim = 900;
    const scale = Math.min(1, maxDim / Math.max(vw, vh));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(vw * scale));
    canvas.height = Math.max(1, Math.round(vh * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const finishWithBlob = (blob: Blob | null) => {
      if (!blob) {
        setCameraError("Could not capture frame from camera. Try Native Camera or Choose File.");
        return;
      }
      const capturedFile = new File([blob], `camera-photo-${Date.now()}.jpg`, {
        type: "image/jpeg",
      });
      handleCloseModal();
      onFileSelected(capturedFile);
    };

    if (typeof canvas.toBlob === "function") {
      canvas.toBlob(
        (blob) => {
          if (blob) {
            finishWithBlob(blob);
          } else {
            try {
              finishWithBlob(dataUrlToBlob(canvas.toDataURL("image/jpeg", 0.86)));
            } catch {
              finishWithBlob(null);
            }
          }
        },
        "image/jpeg",
        0.86
      );
    } else {
      try {
        finishWithBlob(dataUrlToBlob(canvas.toDataURL("image/jpeg", 0.86)));
      } catch {
        finishWithBlob(null);
      }
    }
  };

  const handleInputChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (file) {
      await emitOptimizedFile(file);
    }
  };

  const primaryBtnClass =
    accent === "teal"
      ? "bg-[#0F766E] hover:bg-[#0D5C56] text-white"
      : "bg-[#1E3A8A] hover:bg-[#2563EB] text-white";

  const sizeClass = compact
    ? "px-2.5 py-1.5 text-[11px]"
    : "px-3.5 py-2 text-xs";

  const busy = disabled || isUploading || isProcessing;

  const modalContent = showCameraModal ? (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleCloseModal();
      }}
    >
      <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl border border-slate-200 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <div className="flex items-center gap-2">
            <Camera className="h-4 w-4 text-[#1E3A8A]" />
            <h3 className="text-sm font-extrabold text-slate-900">
              Live Camera Capture
            </h3>
          </div>
          <div className="flex items-center gap-1.5">
            {activeStream && (
              <button
                type="button"
                onClick={handleSwitchCamera}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700 cursor-pointer"
                title="Switch Front / Rear Camera"
              >
                <RefreshCw className="h-3 w-3" />
                <span>Flip</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCloseModal}
              className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              aria-label="Close camera"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {cameraError ? (
          <div className="space-y-3">
            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{cameraError}</span>
            </div>
            <div className="flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  handleCloseModal();
                  cameraInputRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] text-white px-4 py-2 text-xs font-extrabold cursor-pointer"
              >
                <Camera className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>Open Native Camera</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  handleCloseModal();
                  fileInputRef.current?.click();
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>Choose File</span>
              </button>
              <button
                type="button"
                onClick={() => void startCamera(facingMode)}
                className="rounded-xl border border-slate-300 px-3.5 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Retry
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="relative overflow-hidden rounded-xl bg-slate-900 aspect-[4/3] flex items-center justify-center">
              {(isCameraStarting || !isVideoReady) && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-slate-900/90 text-white text-xs gap-2 p-4 text-center">
                  <Loader2 className="h-5 w-5 animate-spin text-[#FBBF24]" />
                  <span>
                    {isCameraStarting
                      ? "Requesting camera permission..."
                      : "Starting live camera preview..."}
                  </span>
                </div>
              )}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                onLoadedMetadata={() => setIsVideoReady(true)}
                onCanPlay={() => setIsVideoReady(true)}
                className="h-full w-full object-cover"
              />
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  handleCloseModal();
                  cameraInputRef.current?.click();
                }}
                className="text-[11px] font-bold text-slate-500 hover:text-slate-800 underline cursor-pointer"
              >
                Use Device Camera App
              </button>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSnapPhoto}
                  disabled={isCameraStarting || !activeStream || !isVideoReady}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-5 py-2 text-xs font-extrabold cursor-pointer disabled:opacity-60"
                >
                  <Aperture className="h-4 w-4 text-[#FBBF24]" />
                  <span>Capture Photo</span>
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  ) : null;

  return (
    <>
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleInputChange}
        className="hidden"
      />
      <input
        ref={fileInputRef}
        type="file"
        accept="image/png,image/jpeg,image/webp,image/*"
        onChange={handleInputChange}
        className="hidden"
      />

      <div className="inline-flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void startCamera(facingMode)}
          disabled={busy}
          className={`inline-flex items-center gap-1.5 rounded-xl font-extrabold shadow-xs transition-colors disabled:opacity-60 cursor-pointer ${primaryBtnClass} ${sizeClass}`}
        >
          {isUploading || isProcessing ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Camera className="h-3.5 w-3.5 text-[#FBBF24]" />
          )}
          <span>
            {isUploading
              ? "Uploading..."
              : isProcessing
                ? "Processing..."
                : cameraLabel}
          </span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy}
          className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold transition-colors disabled:opacity-60 cursor-pointer ${sizeClass}`}
        >
          <Upload className="h-3.5 w-3.5 text-slate-500" />
          <span>{fileLabel}</span>
        </button>
      </div>

      {/* Live Device Camera Viewfinder Modal rendered in document.body portal */}
      {modalContent && typeof document !== "undefined"
        ? createPortal(modalContent, document.body)
        : null}
    </>
  );
}
