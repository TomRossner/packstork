import { IdCard } from "lucide-react";
import { EmptyState } from "@/components/empty-state";
import { TripsFileRoute } from "@/components/file-sorter";
import { PageHeader } from "@/components/page-header";
import { PersonalDocumentAddButton, PersonalDocumentCard } from "@/components/personal-documents";
import { getT } from "@/i18n/server";
import { formatDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { requireUser } from "@/lib/trip-access";
import { navTitle } from "@/lib/page-title";

export const generateMetadata = () => navTitle("documents");

export default async function DocumentsPage() {
  const sessionUser = await requireUser();
  const t = await getT("documents");
  const [documents, trips] = await Promise.all([
    prisma.personalDocument.findMany({
    where: { userId: sessionUser.id },
    include: { attachments: { include: { trip: { select: { id: true, name: true } } } } },
    orderBy: { createdAt: "desc" },
    }),
    // For a booking or policy added here by mistake: the trips it could be for, the next one first.
    prisma.trip.findMany({
      where: { endDate: { gte: new Date(new Date().getTime() - 24 * 60 * 60 * 1000) }, members: { some: { userId: sessionUser.id, status: "ACCEPTED" } } },
      orderBy: { startDate: "asc" },
      take: 3,
      select: { id: true, name: true },
    }),
  ]);

  return (
    <div className="grid gap-6">
      <PageHeader title={t("personal.heading")} description={t("personal.sub")} actions={<TripsFileRoute trips={trips}><PersonalDocumentAddButton /></TripsFileRoute>} />
      {documents.length === 0 ? (
        <EmptyState icon={IdCard} title={t("personalEmpty.title")}>
          {t("personalEmpty.body")}
        </EmptyState>
      ) : (
        <div className="stagger grid items-start gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((document) => (
            <PersonalDocumentCard
              key={document.id}
              document={{
                id: document.id,
                title: document.title,
                kind: document.kind,
                storageKey: document.storageKey,
                mimeType: document.mimeType,
                fullName: document.fullName,
                documentNumber: document.documentNumber,
                issuedOn: document.issuedOn ? formatDate(document.issuedOn) : null,
                expiresOn: document.expiresOn ? formatDate(document.expiresOn) : null,
                trips: document.attachments.map((attachment) => ({
                  id: attachment.trip.id,
                  name: attachment.trip.name,
                })),
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
