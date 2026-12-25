export const stepNames = ["Picked up", "In transit", "Out for delivery", "Delivered"];

// anchored so "Undelivered" or "RTO delivered" never counts as delivered
const patterns = [
  /^(picked ?up|pickup (done|completed?))$/,
  /^(shipped|in ?transit)$/,
  /^out for delivery$/,
  /^delivered$/,
];

// -1 means the courier sent a status we don't know, so no step bar is shown
export const stepOf = (status) => {
  const text = String(status || "").toLowerCase().replace(/[_-]+/g, " ").trim();
  return patterns.findIndex((pattern) => pattern.test(text));
};

export const newestFirst = (events) =>
  [...(events || [])].sort(
    (a, b) => (Date.parse(b.scanDateTime) || 0) - (Date.parse(a.scanDateTime) || 0)
  );
