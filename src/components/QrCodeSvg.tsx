import React, { useMemo } from 'react';
import { buildQrMatrix } from '../utils/formatters';

interface QrCodeSvgProps {
  value: string;
  size?: number;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({ value, size = 210 }) => {
  const matrix = useMemo(() => buildQrMatrix(value), [value]);
  const cells = matrix.length;
  const padding = 2;
  const viewBoxSize = cells + padding * 2;

  return (
    <div
      className="inline-flex items-center justify-center p-4 bg-white rounded-2xl border border-[#E4E7F2] shadow-sm"
      role="img"
      aria-label={`UPI QR Code for ${value}`}
    >
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${viewBoxSize} ${viewBoxSize}`}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width={viewBoxSize} height={viewBoxSize} fill="#FFFFFF" />
        {matrix.map((row, r) =>
          row.map((filled, c) =>
            filled ? (
              <rect
                key={`${r}-${c}`}
                x={c + padding}
                y={r + padding}
                width={0.92}
                height={0.92}
                rx={0.18}
                fill="#101426"
              />
            ) : null
          )
        )}
        {/* Center DHANIFY emblem */}
        <rect
          x={padding + 8}
          y={padding + 8}
          width={5}
          height={5}
          rx={1.2}
          fill="#7558F5"
        />
        <path
          d={`M ${padding + 9.45} ${padding + 9.2} H ${padding + 10.45} A 1.3 1.3 0 0 1 ${padding + 10.45} ${padding + 11.8} H ${padding + 9.45} Z`}
          stroke="#FFFFFF"
          strokeWidth={0.55}
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d={`M ${padding + 10.05} ${padding + 10.25} H ${padding + 11.05} M ${padding + 10.05} ${padding + 10.85} H ${padding + 10.85}`}
          stroke="#38D9A9"
          strokeWidth={0.42}
          strokeLinecap="round"
          fill="none"
        />
      </svg>
    </div>
  );
};
