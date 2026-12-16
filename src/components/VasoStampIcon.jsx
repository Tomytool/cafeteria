const VASO_PATH =
  "M15 16 C15 12 20 10 60 10 C100 10 105 12 105 16 C106 38 110 62 106 78 C104 86 96 90 88 94 C85 95 84 99 81 101 C76 103 44 103 39 101 C36 99 35 95 32 94 C24 90 16 86 14 78 C10 62 14 38 15 16 Z";

export function VasoStampIcon({
  filled = false,
  className = "w-14 h-14 sm:w-16 sm:h-16",
}) {
  return (
    <div className={`relative flex items-center justify-center ${className}`}>
      <svg
        viewBox="7 7 106 99"
        fill="none"
        className="w-full h-full"
        aria-hidden="true"
      >
        <path
          d={VASO_PATH}
          fill={filled ? "#000000" : "transparent"}
          stroke="#141210"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <img
        src="./logo-terranea.svg"
        alt=""
        aria-hidden="true"
        className={`absolute inset-0 m-auto w-[54%] h-[54%] object-contain pointer-events-none select-none transition-all duration-200 ${
          filled ? "brightness-100" : "brightness-0"
        }`}
      />
    </div>
  );
}
