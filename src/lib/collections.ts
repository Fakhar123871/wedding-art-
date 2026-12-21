import { getTemplate } from "@/data/templates";
import type { Draft, Purchase } from "@/types";
import type { InvitationEntry } from "@/components/dashboard/DashboardInvitationCard";

export function buildInvitationEntries(drafts: Draft[], purchases: Purchase[]): InvitationEntry[] {
  const latestDrafts = new Map<string, Draft>();
  drafts.forEach((draft) => {
    const existing = latestDrafts.get(draft.templateId);
    if (!existing || new Date(draft.updatedAt).getTime() > new Date(existing.updatedAt).getTime()) {
      latestDrafts.set(draft.templateId, draft);
    }
  });

  const purchasesByTemplate = new Map(purchases.map((purchase) => [purchase.templateId, purchase]));
  const templateIds = new Set([...latestDrafts.keys(), ...purchasesByTemplate.keys()]);
  const entries: InvitationEntry[] = [];

  templateIds.forEach((templateId) => {
    const template = getTemplate(templateId);
    if (!template) return;
    entries.push({
      template,
      draft: latestDrafts.get(templateId),
      purchase: purchasesByTemplate.get(templateId),
    });
  });

  return entries.sort((a, b) => {
    const aDate = a.purchase?.purchasedAt ?? a.draft?.updatedAt ?? "";
    const bDate = b.purchase?.purchasedAt ?? b.draft?.updatedAt ?? "";
    return new Date(bDate).getTime() - new Date(aDate).getTime();
  });
}
