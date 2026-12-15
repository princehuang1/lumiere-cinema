export const STORAGE_KEY = "lumiere-orders-v1";
export const seatRows = ["A", "B", "C", "D", "E", "F"];
export const seatNumbers = Array.from({ length: 10 }, (_, i) => i + 1);
export function showKey(movieId, venue, date, time) {
  return [movieId, venue, date, time].join("|");
}
export function seededSeats(key) {
  const seed = [...key].reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return seatRows.flatMap((row, r) =>
    seatNumbers
      .filter((n) => (seed + r * 13 + n * 7) % 11 < 2)
      .map((n) => `${row}${n}`),
  );
}
export function occupiedSeats(orders, key) {
  return [
    ...new Set([
      ...seededSeats(key),
      ...orders.filter((o) => o.showKey === key).flatMap((o) => o.seats),
    ]),
  ];
}
export function ticketTotal(adults, students) {
  return adults * 350 + students * 300;
}
export function validateBooking(
  { seats, adults, students, name, email },
  occupied = [],
) {
  if (!seats.length) return "請先選擇座位。";
  if (seats.some((s) => occupied.includes(s)))
    return "部分座位已售出，請重新選位。";
  if (adults + students !== seats.length)
    return "票券張數必須與所選座位數量相同。";
  if (!name.trim()) return "請填寫訂票人姓名。";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
    return "請輸入有效的電子郵件地址。";
  return "";
}
export function readOrders() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  const data = JSON.parse(raw);
  if (!Array.isArray(data)) throw new Error("訂單資料格式錯誤");
  return data.filter(
    (o) =>
      o &&
      typeof o.id === "string" &&
      typeof o.showKey === "string" &&
      Array.isArray(o.seats) &&
      typeof o.movieId === "string",
  );
}
export function upcomingDates() {
  return Array.from({ length: 7 }, (_, i) => {
    const date = new Date();
    date.setDate(date.getDate() + i);
    return {
      value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`,
      day:
        i === 0
          ? "今天"
          : i === 1
            ? "明天"
            : ["週日", "週一", "週二", "週三", "週四", "週五", "週六"][
                date.getDay()
              ],
      label: `${date.getMonth() + 1}/${date.getDate()}`,
    };
  });
}
