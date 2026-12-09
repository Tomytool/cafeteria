import { useEffect, useId, useRef, useState } from "react";
import { Html5Qrcode } from "html5-qrcode";

function extractCardCode(rawText) {
  const trimmed = (rawText || "").trim();
  if (!trimmed) return "";

  const urlMatch = trimmed.match(/[?&]card=([^&#]+)/i);
  if (urlMatch?.[1]) {
    return decodeURIComponent(urlMatch[1]).toUpperCase();
  }

  const codeMatch = trimmed.match(/TERR-\d{3,6}/i);
  if (codeMatch?.[0]) {
    return codeMatch[0].toUpperCase();
  }

  return trimmed.toUpperCase();
}

export function QrScannerModal({ onClose, onDetected }) {
  const readerId = useId().replace(/:/g, "");
  const containerId = `terranea-qr-${readerId}`;
  const [cameraError, setCameraError] = useState("");
  const handledRef = useRef(false);

  useEffect(() => {
    let active = true;
    const scanner = new Html5Qrcode(containerId);

    scanner
      .start(
        { facingMode: "environment" },
        { fps: 10, qrbox: { width: 220, height: 220 } },
        (decodedText) => {
          if (!active || handledRef.current) return;
          const cardCode = extractCardCode(decodedText);
          if (!cardCode) return;

          handledRef.current = true;
          scanner
            .stop()
            .catch(() => {})
            .finally(() => {
              if (active) {
                onDetected(cardCode);
                onClose();
              }
            });
        },
        () => {}
      )
      .catch((err) => {
        if (!active) return;
        const msg = String(err || "");
        if (msg.includes("NotAllowedError") || msg.includes("Permission")) {
          setCameraError(
            "Permiso de cámara denegado. Habilita la cámara en el navegador para escanear."
          );
        } else {
          setCameraError(
            "No pudimos iniciar la cámara. Recuerda que en móvil requiere conexión HTTPS (GitHub Pages)."
          );
        }
      });

    return () => {
      active = false;
      if (scanner.isScanning) {
        scanner.stop().catch(() => {});
      }
    };
  }, [containerId, onClose, onDetected]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-scanner-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
    >
      <div className="relative w-full max-w-md rounded-2xl bg-surface border border-border p-5 sm:p-6 text-foreground shadow-2xl space-y-4">
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar escáner"
          className="absolute top-3.5 right-3.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-muted-foreground hover:text-primary hover:bg-surface-elevated cursor-pointer"
        >
          <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d="M18 6 6 18" />
            <path d="m6 6 12 12" />
          </svg>
        </button>

        <div className="pr-10">
          <span className="font-subtitle text-xs uppercase tracking-widest text-primary block">
            Escáner de Caja
          </span>
          <h3
            id="qr-scanner-title"
            className="font-display text-2xl uppercase tracking-wide text-foreground mt-0.5"
          >
            Apunta al QR del Cliente
          </h3>
        </div>

        {cameraError ? (
          <div
            role="alert"
            className="rounded-xl bg-red-950/60 border border-red-500/40 p-4 text-xs sm:text-sm text-red-200"
          >
            {cameraError}
          </div>
        ) : (
          <div className="rounded-2xl overflow-hidden bg-black border border-border">
            <div id={containerId} className="w-full min-h-[260px]" />
          </div>
        )}

        <p className="text-xs text-muted-foreground text-center">
          Al detectar la tarjeta <span className="font-mono text-primary">TERR-XXXX</span> se buscará automáticamente al cliente.
        </p>
      </div>
    </div>
  );
}
