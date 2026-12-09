"use client";

import React, { useMemo } from "react";
import QRCode from "qrcode";

interface QrCodeMatrixProps {
  value: string;
  size?: number;
  label?: string;
  className?: string;
}

export function QrCodeMatrix({
  value,
  size = 88,
  label = "SafeHer safety card QR code",
  className = "",
}: QrCodeMatrixProps) {
  const matrix = useMemo(() => {
    const trimmed = value.trim();
    if (!trimmed) {
      return null;
    }

    try {
      const qr = QRCode.create(trimmed, { errorCorrectionLevel: "M" });
      const moduleCount = qr.modules.size;
      const margin = 2;
      const totalSize = moduleCount + margin * 2;
      const commands: string[] = [];

      for (let row = 0; row < moduleCount; row += 1) {
        for (let col = 0; col < moduleCount; col += 1) {
          if (qr.modules.get(row, col)) {
            commands.push(`M${col + margin},${row + margin}h1v1h-1z`);
          }
        }
      }

      return {
        totalSize,
        pathData: commands.join(""),
      };
    } catch {
      return null;
    }
  }, [value]);

  if (!matrix) {
    return (
      <div
        role="img"
        aria-label="QR unavailable"
        style={{ width: size, height: size }}
        className={`flex items-center justify-center rounded-[6px] border border-[rgba(31,27,22,0.18)] bg-[#F8FAFC] text-[10px] font-mono text-[#5E554A] text-center p-2 ${className}`}
      >
        QR unavailable
      </div>
    );
  }

  return (
    <svg
      viewBox={`0 0 ${matrix.totalSize} ${matrix.totalSize}`}
      width={size}
      height={size}
      role="img"
      aria-label={label}
      className={`block bg-white ${className}`}
    >
      <rect
        x={0}
        y={0}
        width={matrix.totalSize}
        height={matrix.totalSize}
        fill="#FFFFFF"
      />
      <path
        d={matrix.pathData}
        fill="#0F172A"
        shapeRendering="crispEdges"
      />
    </svg>
  );
}
