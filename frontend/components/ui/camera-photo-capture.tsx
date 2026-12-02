"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Upload, X, Aperture, Loader2 } from "lucide-react";

interface CameraPhotoCaptureProps {
  onFileSelected: (file: File) => void;
  disabled?: boolean;
  isUploading?: boolean;
  compact?: boolean;
  cameraLabel?: string;
  fileLabel?: string;
  accent?: "blue" | "teal";
}

/**
 * Dual-mode Photo Upload Controls:
 * - "Take Photo (Camera)": On mobile/tablets opens native camera immediately via
 *   `<input type="file" accept="image/*" capture="environment" />`. On desktop browsers
 *   with webcam support, opens a clean live webcam capture modal via `getUserMedia`
 *   (falling back gracefully to the capture file input if unavailable).
 * - "Choose File": Standard image file picker.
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
  const streamRef = useRef<MediaStream | null>(null);

  const [showWebcamModal, setShowWebcamModal] = useState(false);
  const [webcamError, setWebcamError] = useState<string | null>(null);
  const [isCameraStarting, setIsCameraStarting] = useState(false);

  const stopWebcam = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopWebcam();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onFileSelected(file);
    }
    e.target.value = "";
  };

  const handleCameraClick = async () => {
    if (disabled || isUploading) return;

    const isMobileOrTablet =
      typeof navigator !== "undefined" &&
      /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
        navigator.userAgent
      );

    // On mobile/tablet, directly trigger native camera capture input
    if (isMobileOrTablet || !navigator.mediaDevices?.getUserMedia) {
      cameraInputRef.current?.click();
      return;
    }

    // On desktop with webcam support, open live webcam modal
    setWebcamError(null);
    setShowWebcamModal(true);
    setIsCameraStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
    } catch {
      stopWebcam();
      setShowWebcamModal(false);
      // Seamless fallback to native capture file input
      cameraInputRef.current?.click();
    } finally {
      setIsCameraStarting(false);
    }
  };

  const handleSnapWebcam = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;

    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const capturedFile = new File([blob], `camera-photo-${Date.now()}.jpg`, {
          type: "image/jpeg",
        });
        stopWebcam();
        setShowWebcamModal(false);
        onFileSelected(capturedFile);
      },
      "image/jpeg",
      0.92
    );
  };

  const primaryBtnClass =
    accent === "teal"
      ? "bg-[#0F766E] hover:bg-[#0D5C56] text-white"
      : "bg-[#1E3A8A] hover:bg-[#2563EB] text-white";

  const sizeClass = compact ? "px-2.5 py-1.5 text-[11px]" : "px-3.5 py-2 text-xs";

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
          onClick={handleCameraClick}
          disabled={disabled || isUploading}
          className={`inline-flex items-center gap-1.5 rounded-xl font-extrabold shadow-xs transition-colors disabled:opacity-60 cursor-pointer ${primaryBtnClass} ${sizeClass}`}
        >
          {isUploading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Camera className="h-3.5 w-3.5 text-[#FBBF24]" />
          )}
          <span>{isUploading ? "Uploading..." : cameraLabel}</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={disabled || isUploading}
          className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-bold transition-colors disabled:opacity-60 cursor-pointer ${sizeClass}`}
        >
          <Upload className="h-3.5 w-3.5 text-slate-500" />
          <span>{fileLabel}</span>
        </button>
      </div>

      {/* Desktop Live Webcam Capture Modal */}
      {showWebcamModal && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-2xl bg-white p-5 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Camera className="h-4 w-4 text-[#1E3A8A]" />
                <h3 className="text-sm font-extrabold text-slate-900">
                  Capture Photograph from Camera
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  stopWebcam();
                  setShowWebcamModal(false);
                }}
                className="rounded-lg p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Close camera"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {webcamError ? (
              <p className="rounded-xl bg-red-50 p-3 text-xs text-red-700">
                {webcamError}
              </p>
            ) : (
              <div className="relative overflow-hidden rounded-xl bg-slate-900 aspect-[4/3] flex items-center justify-center">
                {isCameraStarting && (
                  <div className="absolute inset-0 flex items-center justify-center text-white text-xs gap-2">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Starting camera...</span>
                  </div>
                )}
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className="h-full w-full object-cover"
                />
              </div>
            )}

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  stopWebcam();
                  setShowWebcamModal(false);
                }}
                className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSnapWebcam}
                disabled={isCameraStarting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#1E3A8A] hover:bg-[#2563EB] text-white px-5 py-2 text-xs font-extrabold cursor-pointer disabled:opacity-60"
              >
                <Aperture className="h-4 w-4 text-[#FBBF24]" />
                <span>Capture Photo</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
