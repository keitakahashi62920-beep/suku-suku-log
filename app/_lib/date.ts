const DAY_MS = 24 * 60 * 60 * 1000;
const JST_OFFSET_MS = 9 * 60 * 60 * 1000;

/** 日本時間の "YYYY-MM-DDTHH:mm" を返す。 */
export function nowJst() {
  return new Date(Date.now() + JST_OFFSET_MS).toISOString().slice(0, 16);
}

export function dayLabel(value: string) {
  const date = new Date(`${value.slice(0, 10)}T00:00:00+09:00`);
  return new Intl.DateTimeFormat("ja-JP", {
    month: "long",
    day: "numeric",
    weekday: "short",
    timeZone: "Asia/Tokyo",
  }).format(date);
}

export function relativeDay(value: string) {
  const day = value.slice(0, 10);
  const today = nowJst().slice(0, 10);
  const yesterday = new Date(Date.now() + JST_OFFSET_MS - DAY_MS).toISOString().slice(0, 10);
  if (day === today) {
    return "今日";
  }
  return day === yesterday ? "昨日" : "";
}

export function timeOf(value: string) {
  return value.slice(11, 16);
}
