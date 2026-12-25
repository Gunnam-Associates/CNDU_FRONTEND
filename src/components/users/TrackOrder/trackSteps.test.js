import { stepOf, newestFirst } from "./trackSteps";

test("maps known courier statuses to steps", () => {
  expect(stepOf("Picked Up")).toBe(0);
  expect(stepOf("IN_TRANSIT")).toBe(1);
  expect(stepOf("Out For Delivery")).toBe(2);
  expect(stepOf("Delivered")).toBe(3);
});

test("does not guess for other statuses", () => {
  ["Undelivered", "RTO Delivered", "Not Delivered", "Cancelled", "", undefined].forEach((s) =>
    expect(stepOf(s)).toBe(-1)
  );
});

test("sorts events newest first", () => {
  const events = [{ scanDateTime: "2026-12-16T10:00:00Z" }, { scanDateTime: "2026-12-18T10:00:00Z" }];
  expect(newestFirst(events)[0]).toBe(events[1]);
});
