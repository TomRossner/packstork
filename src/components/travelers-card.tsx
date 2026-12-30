import { UserPlus } from "lucide-react";
import { ActionForm } from "@/components/action-form";
import { Field } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { HomeCard } from "@/components/home-card";
import { PeopleFill } from "@/components/icons/filled";
import { MemberMenu } from "@/components/member-menu";
import { MemberTag } from "@/components/member-tag";
import { ShareJoinLinkButton } from "@/components/share-trip";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getT } from "@/i18n/server";
import { createInvite, makeAdmin, removeMember } from "@/lib/actions/trips";
import { tripJoinUrl } from "@/lib/join-url";
import type { acceptedMembers } from "@/lib/trip-access";

/** Who's on the trip, managed by its admins. Without `invites` (once the trip is over) nobody new is asked along. */
export async function TravelersCard({
  tripId,
  trip,
  members,
  invites,
  isAdmin,
  className,
}: {
  tripId: string;
  trip: { name: string; joinToken: string };
  members: Awaited<ReturnType<typeof acceptedMembers>>;
  invites?: { id: string; email: string; token: string }[];
  isAdmin: boolean;
  className?: string;
}) {
  const t = await getT("trips");
  return (
    <HomeCard icon={<PeopleFill />} tone="tone-orange" title={t("overview.travelers")} className={className}>
      <ul className="grid gap-2">
        {members.map((member) => (
          <li key={member.id} className="flex items-center justify-between gap-3 rounded-2xl bg-surface p-2.5 ps-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <MemberTag userId={member.userId} name={member.user.name} imageKey={member.user.imageKey} className="shrink-0" />
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              {member.role === "ADMIN" ? <Badge variant="secondary">{t("roles.admin")}</Badge> : null}
              {isAdmin && member.role !== "ADMIN" ? (
                <MemberMenu
                  name={member.user.name ?? member.user.email}
                  makeAdmin={makeAdmin.bind(null, tripId, member.userId)}
                  remove={removeMember.bind(null, tripId, member.userId)}
                />
              ) : null}
            </span>
          </li>
        ))}
      </ul>
      {invites ? (
        <div className="mt-auto grid gap-2 sm:grid-cols-2">
          <ShareJoinLinkButton name={trip.name} url={tripJoinUrl(trip.joinToken)} label={t("overview.shareJoinLink")} />
          {isAdmin ? (
            <FormDialog
              title={t("overview.inviteTitle")}
              description={t("overview.inviteDescription")}
              triggerLabel={t("overview.inviteTrigger")}
              icon={<UserPlus />}
              triggerVariant="outline"
              triggerClassName="w-full"
            >
              <ActionForm action={createInvite.bind(null, tripId)} submitLabel={t("overview.inviteSubmit")} submitIcon={<UserPlus />}>
                <Field label={t("overview.theirEmail")}>
                  <Input name="email" type="email" placeholder={t("overview.emailPlaceholder")} dir="ltr" required />
                </Field>
              </ActionForm>
            </FormDialog>
          ) : null}
        </div>
      ) : null}
      {isAdmin && invites?.length ? (
        <div className="grid gap-1 text-xs text-muted-foreground">
          {invites.map((invite) => (
            <p key={invite.id} className="break-all">
              {t("overview.pendingInvite", { email: invite.email, link: `/invite/${invite.token}` })}
            </p>
          ))}
        </div>
      ) : null}
    </HomeCard>
  );
}
