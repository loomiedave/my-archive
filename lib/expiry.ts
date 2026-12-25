export const day = (offset = 0) => new Date(Date.now() + offset * 86400000).toLocaleDateString("en-CA");

export function expiryLabel(expires: string | null) {
  if (!expires || expires > day(30)) return null;
  return expires < day() ? "Expired" : "Expires soon";
}
