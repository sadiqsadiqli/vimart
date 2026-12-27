const format = new Intl.DateTimeFormat("az", { timeZone: "Asia/Baku", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", hourCycle: "h23" });

/** Server hansı qurşaqda olsa da, Bakı vaxtı: "27 dekabr, 19:05" */
export function formatDateTime(date: Date): string {
  const parts = Object.fromEntries(format.formatToParts(date).map((p) => [p.type, p.value]));
  return `${parts.day} ${parts.month}, ${parts.hour}:${parts.minute}`;
}
