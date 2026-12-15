import test from "node:test";
import assert from "node:assert/strict";
import {
  ticketTotal,
  validateBooking,
  showKey,
  occupiedSeats,
  seededSeats,
  upcomingDates,
} from "../src/booking.js";

test("mixed ticket prices and empty order", () => {
  assert.equal(ticketTotal(2, 1), 1000);
  assert.equal(ticketTotal(0, 0), 0);
});
test("checkout rejects empty seats, mismatched tickets, missing name and invalid email", () => {
  const valid = {
    seats: ["C3"],
    adults: 1,
    students: 0,
    name: "測試同學",
    email: "demo@example.com",
  };
  assert.equal(validateBooking(valid), "");
  for (const invalid of [
    { seats: [] },
    { adults: 0 },
    { name: "  " },
    { email: "wrong-email" },
  ]) {
    assert.notEqual(validateBooking({ ...valid, ...invalid }), "");
  }
  assert.match(validateBooking(valid, ["C3"]), /已售出/);
});
test("saved seats are blocked only for the same movie, venue, date and showtime", () => {
  const key = showKey("dune", "台北", "2026-12-16", "14:30");
  const available = ["A1", "A2", "B1", "B2", "C1", "C2"].find(
    (s) => !seededSeats(key).includes(s),
  );
  const order = { showKey: key, seats: [available] };
  assert.ok(occupiedSeats([order], key).includes(available));
  assert.deepEqual(
    occupiedSeats([order], key + "other"),
    seededSeats(key + "other"),
  );
  assert.equal(
    new Set(occupiedSeats([order, order], key)).size,
    occupiedSeats([order, order], key).length,
  );
});
test("booking dates span seven unique local calendar days", () => {
  const dates = upcomingDates();
  assert.equal(dates.length, 7);
  assert.equal(new Set(dates.map((d) => d.value)).size, 7);
  assert.equal(dates[0].day, "今天");
  assert.match(dates[0].value, /^\d{4}-\d{2}-\d{2}$/);
});
