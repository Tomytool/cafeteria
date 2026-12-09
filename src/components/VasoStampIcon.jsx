import { useId } from "react";

const VASO_PATH =
  "M15 16 C15 12 20 10 60 10 C100 10 105 12 105 16 C106 38 110 62 106 78 C104 86 96 90 88 94 C85 95 84 99 81 101 C76 103 44 103 39 101 C36 99 35 95 32 94 C24 90 16 86 14 78 C10 62 14 38 15 16 Z";

export function VasoStampIcon({ filled = false, className = "w-9 h-9 sm:w-10 sm:h-10" }) {
  const rawId = useId().replace(/:/g, "");
  const clipId = `vaso-clip-${rawId}`;
  const gradId = `coffee-grad-${rawId}`;

  return (
    <svg
      viewBox="0 0 120 112"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <clipPath id={clipId}>
          <path d={VASO_PATH} />
        </clipPath>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#855726" />
          <stop offset="45%" stopColor="#4A3015" />
          <stop offset="100%" stopColor="#261708" />
        </linearGradient>
      </defs>

      {/* Fondo cerámico interior del vaso */}
      <path
        d={VASO_PATH}
        fill={filled ? "#FAF5EE" : "transparent"}
      />

      {/* Líquido al ~90% de altura cuando el sello está escaneado */}
      {filled && (
        <g clipPath={`url(#${clipId})`}>
          {/* Cuerpo del café (desde y=20 hasta y=106, ~90% del interior y=10..102) */}
          <path
            d="M8 21 Q34 17 60 21 T112 21 L112 106 L8 106 Z"
            fill={`url(#${gradId})`}
          />
          {/* Crema dorada superior */}
          <path
            d="M8 21 Q34 17 60 21 T112 21 L112 29 Q86 33 60 29 T8 29 Z"
            fill="#D6A66C"
          />
          {/* Brillo sutil en la crema */}
          <ellipse
            cx="44"
            cy="24"
            rx="16"
            ry="2.2"
            fill="#F4E9DA"
            opacity="0.55"
          />
        </g>
      )}

      {/* Contorno artesanal de vaso1.svg */}
      <path
        d={VASO_PATH}
        stroke={filled ? "#171512" : "#7D746B"}
        strokeWidth="4.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
