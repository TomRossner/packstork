/** Whether an account runs the app: its email is in ADMIN_EMAILS, a list split by commas. Nobody does when that's empty. */
export function isAdminEmail(email: string | null | undefined, list = process.env.ADMIN_EMAILS) {
  const own = email?.trim().toLowerCase();
  if (!own) return false;
  return (list ?? "").split(/[,;\s]+/).some((entry) => entry.toLowerCase() === own);
}
