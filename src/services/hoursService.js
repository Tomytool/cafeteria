import { doc, onSnapshot, serverTimestamp, setDoc } from "firebase/firestore";
import { db, isFirebaseConfigured } from "../lib/firebase";

export const HOURS_DAYS = [
  { key: "monday", label: "Lunes", defaultHours: "08:00 - 20:30" },
  { key: "tuesday", label: "Martes", defaultHours: "08:00 - 20:30" },
  { key: "wednesday", label: "Miércoles", defaultHours: "08:00 - 20:30" },
  { key: "thursday", label: "Jueves", defaultHours: "08:00 - 20:30" },
  { key: "friday", label: "Viernes", defaultHours: "08:00 - 20:30" },
  { key: "saturday", label: "Sábados", defaultHours: "08:30 - 21:00" },
  {
    key: "sundayHolidays",
    label: "Domingos & Festivos",
    defaultHours: "09:00 - 19:30",
  },
];

export const DEFAULT_BUSINESS_HOURS = Object.fromEntries(
  HOURS_DAYS.map((day) => [
    day.key,
    { hours: day.defaultHours, visible: true },
  ])
);

const HOURS_DOC_PATH = ["settings", "hours"];

function normalizeBusinessHours(data) {
  if (!data) return DEFAULT_BUSINESS_HOURS;

  if (data.days && typeof data.days === "object") {
    return Object.fromEntries(
      HOURS_DAYS.map((day) => {
        const entry = data.days[day.key];
        return [
          day.key,
          {
            hours:
              typeof entry?.hours === "string"
                ? entry.hours
                : day.defaultHours,
            visible: entry?.visible !== false,
          },
        ];
      })
    );
  }

  // Compatibilidad con documentos anteriores agrupados
  const weekdayHours = data.weekdays || "08:00 - 20:30";
  return {
    monday: { hours: weekdayHours, visible: true },
    tuesday: { hours: weekdayHours, visible: true },
    wednesday: { hours: weekdayHours, visible: true },
    thursday: { hours: weekdayHours, visible: true },
    friday: { hours: weekdayHours, visible: true },
    saturday: {
      hours: data.saturday ?? "08:30 - 21:00",
      visible: data.showSaturday !== false,
    },
    sundayHolidays: {
      hours: data.sundayHolidays ?? "09:00 - 19:30",
      visible: data.showSundayHolidays !== false,
    },
  };
}

export function subscribeBusinessHours(onData) {
  if (!isFirebaseConfigured || !db) {
    onData(DEFAULT_BUSINESS_HOURS);
    return () => {};
  }

  return onSnapshot(
    doc(db, ...HOURS_DOC_PATH),
    (snap) => {
      if (!snap.exists()) {
        onData(DEFAULT_BUSINESS_HOURS);
        return;
      }
      onData(normalizeBusinessHours(snap.data()));
    },
    () => {
      onData(DEFAULT_BUSINESS_HOURS);
    }
  );
}

export async function updateBusinessHours(daysState) {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase no está configurado.");
  }

  const cleanDays = {};
  for (const day of HOURS_DAYS) {
    const entry = daysState?.[day.key] || {};
    const cleanHours = String(entry.hours || "").trim();
    const visible = entry.visible !== false;

    if (visible && !cleanHours) {
      throw new Error(`Completa el horario visible de ${day.label}.`);
    }

    cleanDays[day.key] = {
      hours: cleanHours,
      visible,
    };
  }

  await setDoc(doc(db, ...HOURS_DOC_PATH), {
    days: cleanDays,
    updatedAt: serverTimestamp(),
  });
}
