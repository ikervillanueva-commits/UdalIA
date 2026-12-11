// Statistical sources can encode a missing observation as null, blank or a marker.
export function statisticValue(value) {
  if (typeof value !== "number" && (typeof value !== "string" || !value.trim())) {
    return NaN;
  }
  return Number(value);
}
