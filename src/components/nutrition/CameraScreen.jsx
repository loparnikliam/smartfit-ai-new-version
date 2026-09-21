import React, { useState, useRef, useEffect, useCallback } from 'react';
import { X, Camera, RefreshCw, Image } from 'lucide-react';

export default function CameraScreen({ mode, onCapture, onClose, galleryInputRef }) {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraError, setCameraError] = useState(false);
  const [facingMode, setFacingMode] = useState('environment');
  const [zoom, setZoom] = useState(1);
  const [zoomIndicator, setZoomIndicator] = useState(false);

  // Pinch-to-zoom
  const lastPinchDist = useRef(null);
  const zoomIndicatorTimer = useRef(null);

  const showZoom = useCallback((val) => {
    setZoom(val);
    setZoomIndicator(true);
    clearTimeout(zoomIndicatorTimer.current);
    zoomIndicatorTimer.current = setTimeout(() => setZoomIndicator(false), 1500);
  }, []);

  const startCamera = useCallback(async (facing) => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    setCameraError(false);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: facing, width: { ideal: 1920 }, height: { ideal: 1080 } }
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setCameraError(true);
    }
  }, []);

  useEffect(() => {
    startCamera(facingMode);
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(t => t.stop());
        streamRef.current = null;
      }
      clearTimeout(zoomIndicatorTimer.current);
    };
  }, [facingMode, startCamera]);

  const flipCamera = () => {
    setFacingMode(f => f === 'environment' ? 'user' : 'environment');
    setZoom(1);
  };

  const applyZoom = (newZoom) => {
    const track = streamRef.current?.getVideoTracks?.()?.[0];
    if (track && track.getCapabilities) {
      const caps = track.getCapabilities();
      if (caps.zoom) {
        const clamped = Math.min(Math.max(newZoom, caps.zoom.min), caps.zoom.max);
        track.applyConstraints({ advanced: [{ zoom: clamped }] }).catch(() => {});
        showZoom(clamped);
        return;
      }
    }
    showZoom(newZoom);
  };

  const handleTouchStart = (e) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      lastPinchDist.current = Math.hypot(dx, dy);
    }
  };

  const handleTouchMove = (e) => {
    if (e.touches.length === 2 && lastPinchDist.current !== null) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const dist = Math.hypot(dx, dy);
      const delta = dist / lastPinchDist.current;
      lastPinchDist.current = dist;
      applyZoom(Math.min(Math.max(zoom * delta, 1), 5));
    }
  };

  const handleTouchEnd = () => { lastPinchDist.current = null; };

  const capture = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    canvas.toBlob(blob => {
      if (!blob) return;
      const file = new File([blob], 'capture.jpg', { type: 'image/jpeg' });
      // Also create a preview URL for the result card
      const previewUrl = URL.createObjectURL(blob);
      onCapture(file, previewUrl);
    }, 'image/jpeg', 0.92);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col select-none">
      {/* Header */}
      <div className="relative flex items-center justify-between px-5 pt-12 pb-3 z-10">
        <button
          onClick={onClose}
          className="w-10 h-10 rounded-full bg-black/40 backdrop-blur flex items-center justify-center"
        >
          <X className="h-5 w-5 text-white" />
        </button>
        <p className="text-white font-semibold text-sm tracking-wide">
          {mode === 'food' ? '🍽 Scan Food' : '📦 Scan Barcode'}
        </p>
        <button
          onClick={flipCamera}
          className="w-10 h-10 rounded-full bg-black/40 backdrop-blur flex items-center justify-center"
        >
          <RefreshCw className="h-5 w-5 text-white" />
        </button>
      </div>

      {/* Viewport */}
      <div
        className="flex-1 relative overflow-hidden flex items-center justify-center"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        {cameraError ? (
          <div className="flex flex-col items-center gap-5 px-8 text-center">
            <div className="w-24 h-24 rounded-full bg-white/10 flex items-center justify-center">
              <Camera className="h-12 w-12 text-white/30" />
            </div>
            <p className="text-white font-bold text-lg">Camera not available</p>
            <p className="text-white/50 text-sm leading-relaxed">
              Camera access was denied or is not supported in this environment.
            </p>
            <button
              onClick={() => galleryInputRef.current?.click()}
              className="px-8 py-3 rounded-2xl bg-white text-black font-bold text-sm active:scale-95 transition-transform"
            >
              Choose from Gallery
            </button>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-full object-cover"
              style={{ transform: `scale(${zoom})`, transformOrigin: 'center' }}
            />

            {/* Food detection frame — square with pulse animation */}
            {mode === 'food' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                {/* Dark vignette outside frame */}
                <div className="absolute inset-0" style={{
                  background: 'radial-gradient(ellipse 85% 78% at 50% 48%, transparent 52%, rgba(0,0,0,0.6) 100%)'
                }} />
                {/* Detection square */}
                <div
                  className="relative"
                  style={{
                    width: 'min(82vw, 340px)',
                    height: 'min(82vw, 340px)',
                    animation: 'scanPulse 2s ease-in-out infinite',
                  }}
                >
                  {/* Corner borders */}
                  {[
                    { top: 0, left: 0, borderTop: '5px solid white', borderLeft: '5px solid white', borderRadius: '6px 0 0 0' },
                    { top: 0, right: 0, borderTop: '5px solid white', borderRight: '5px solid white', borderRadius: '0 6px 0 0' },
                    { bottom: 0, left: 0, borderBottom: '5px solid white', borderLeft: '5px solid white', borderRadius: '0 0 0 6px' },
                    { bottom: 0, right: 0, borderBottom: '5px solid white', borderRight: '5px solid white', borderRadius: '0 0 6px 0' },
                  ].map((style, i) => (
                    <div key={i} className="absolute" style={{ ...style, width: 44, height: 44 }} />
                  ))}
                  {/* Subtle inner glow */}
                  <div className="absolute inset-0 rounded" style={{
                    boxShadow: 'inset 0 0 40px rgba(255,255,255,0.06)',
                  }} />
                  {/* Scan line sweep */}
                  <div style={{
                    position: 'absolute', left: 6, right: 6, height: 3,
                    background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.9), transparent)',
                    animation: 'scanLine 2s ease-in-out infinite',
                    borderRadius: 3,
                  }} />
                </div>
                <p className="absolute bottom-[26%] text-white/80 text-xs font-medium tracking-wide">
                  Center food in frame
                </p>
              </div>
            )}

            {/* Barcode frame */}
            {mode === 'barcode' && (
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <div style={{ boxShadow: '0 0 0 9999px rgba(0,0,0,0.5)' }}
                  className="w-72 h-36 border-2 border-white/80 rounded-xl" />
                <p className="absolute bottom-[28%] text-white/80 text-xs font-medium tracking-wide">
                  Align barcode within frame
                </p>
              </div>
            )}

            {/* Zoom indicator */}
            {zoomIndicator && (
              <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-black/60 backdrop-blur rounded-full px-4 py-1.5">
                <p className="text-white text-xs font-semibold">{zoom.toFixed(1)}×</p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Bottom controls */}
      {!cameraError && (
        <div className="flex items-center justify-center gap-12 pb-14 pt-6">
          {/* Gallery button */}
          <button
            onClick={() => galleryInputRef.current?.click()}
            className="w-12 h-12 rounded-full bg-white/20 backdrop-blur flex items-center justify-center active:scale-90 transition-transform"
          >
            <Image className="h-6 w-6 text-white" />
          </button>

          {/* Shutter */}
          <button
            onClick={capture}
            className="w-20 h-20 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform"
          >
            <div className="w-[60px] h-[60px] rounded-full bg-white" />
          </button>

          {/* Spacer to balance layout */}
          <div className="w-12 h-12" />
        </div>
      )}

      <style>{`
        @keyframes scanPulse {
          0%, 100% { opacity: 0.85; }
          50% { opacity: 1; }
        }
        @keyframes scanLine {
          0% { top: 4px; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: calc(100% - 6px); opacity: 0; }
        }
      `}</style>
    </div>
  );
}