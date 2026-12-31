import type { Translator } from "@/i18n/translate";

export function firstName(name: string) {
  return name.trim().split(/\s+/)[0] || name;
}

/** "You paid Sam", "Sam paid you" or "Alex paid Sam". */
export function paymentTitle(
  t: Translator<"money">,
  payer: { id: string; name: string },
  recipient: { id: string; name: string },
  viewerId: string,
) {
  if (payer.id === viewerId) return t("list.youPaid", { recipient: firstName(recipient.name) });
  if (recipient.id === viewerId) return t("list.paidYou", { payer: firstName(payer.name) });
  return t("list.payment", { payer: firstName(payer.name), recipient: firstName(recipient.name) });
}
