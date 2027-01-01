import { UserPlus } from "lucide-react";
import { ActionForm, InlineAction } from "@/components/action-form";
import { Field } from "@/components/fields";
import { FormDialog } from "@/components/form-dialog";
import { AddGuestButton, GuestMenu } from "@/components/guest-menu";
import { HomeCard } from "@/components/home-card";
import { Households, householdsOf } from "@/components/households";
import { PeopleFill } from "@/components/icons/filled";
import { MemberMenu } from "@/components/member-menu";
import { MemberTag } from "@/components/member-tag";
import { ShareJoinLinkButton } from "@/components/share-trip";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { getT } from "@/i18n/server";
import { createInvite, leaveTrip, makeAdmin, removeAdmin, removeMember, resetJoinLink } from "@/lib/actions/trips";
import { canManageGuest } from "@/lib/guests";
import { tripJoinUrl } from "@/lib/join-url";
import type { acceptedMembers } from "@/lib/trip-access";

const firstName = (name: string) => name.trim().split(/\s+/)[0] || name;

/** Who's on the trip, managed by its admins. Without `invites` (once the trip is over) nobody new is asked along. */
export async function TravelersCard({
  tripId,
  trip,
  members,
  invites,
  viewerId,
  isAdmin,
  className,
}: {
  tripId: string;
  trip: { name: string; joinToken: string; ownerId: string };
  viewerId: string;
  members: Awaited<ReturnType<typeof acceptedMembers>>;
  invites?: { id: string; email: string; token: string }[];
  isAdmin: boolean;
  className?: string;
}) {
  const t = await getT("trips");
  const accounts = members.filter((member) => !member.user.guestTripId).map((member) => ({ id: member.userId, name: member.user.name }));
  const tHouseholds = await getT("households");
  const households = await householdsOf(tripId, members);
  const names = new Intl.ListFormat(t.locale, { type: "conjunction" });
  const settlesUpWith = (userId: string) => {
    const others = households.find((household) => household.members.some((member) => member.id === userId))?.members.filter((member) => member.id !== userId);
    return others ? names.format(others.map((member) => firstName(member.name))) : null;
  };
  const payerOf = (payerId: string | null) => accounts.find((account) => account.id === payerId);
  const settleAsOne = <Households tripId={tripId} members={members} viewerId={viewerId} isAdmin={isAdmin} triggerClassName="w-full" />;
  return (
    <HomeCard icon={<PeopleFill />} tone="tone-orange" title={t("overview.travelers")} className={className}>
      <ul className="grid gap-2">
        {members.map((member) => (
          <li key={member.id} className="flex items-center justify-between gap-3 rounded-2xl bg-surface p-2.5 ps-3 text-sm">
            <span className="flex min-w-0 items-center gap-2">
              <MemberTag userId={member.userId} name={member.user.name} imageKey={member.user.imageKey} className={member.user.guestTripId ? "min-w-0" : "shrink-0"} />
            </span>
            <span className="flex shrink-0 items-center gap-1.5">
              {member.user.guestTripId ? (
                <Badge variant="outline" className="max-w-36 sm:max-w-none">
                  <span className="truncate">
                    {member.user.guestPayerId && payerOf(member.user.guestPayerId)
                      ? member.user.guestPayerId === viewerId
                        ? t("guest.youPay")
                        : t("guest.paidBy", { name: firstName(payerOf(member.user.guestPayerId)!.name) })
                      : t("guest.badge")}
                  </span>
                </Badge>
              ) : null}
              {canManageGuest({ id: viewerId, admin: isAdmin }, member.user) ? (
                <GuestMenu
                  tripId={tripId}
                  guest={{ id: member.userId, name: member.user.name, payerId: member.user.guestPayerId }}
                  accounts={accounts}
                />
              ) : null}
              {settlesUpWith(member.userId) ? (
                <Badge variant="outline" className="max-w-36 sm:max-w-none">
                  <span className="truncate">{tHouseholds("badge", { names: settlesUpWith(member.userId)! })}</span>
                </Badge>
              ) : null}
              {member.role === "ADMIN" ? <Badge variant="secondary">{t("roles.admin")}</Badge> : null}
              {isAdmin && !member.user.guestTripId && member.userId !== trip.ownerId && member.userId !== viewerId ? (
                <MemberMenu
                  name={member.user.name ?? member.user.email}
                  admin={member.role === "ADMIN"}
                  makeAdmin={makeAdmin.bind(null, tripId, member.userId)}
                  removeAdmin={removeAdmin.bind(null, tripId, member.userId)}
                  remove={removeMember.bind(null, tripId, member.userId)}
                />
              ) : null}
            </span>
          </li>
        ))}
      </ul>
      {invites ? (
        <div className="mt-auto grid gap-2 sm:grid-cols-2">
          <ShareJoinLinkButton name={trip.name} url={tripJoinUrl(trip.joinToken)} reset={isAdmin ? resetJoinLink.bind(null, tripId) : undefined} label={t("overview.shareJoinLink")} />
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
          <AddGuestButton tripId={tripId} accounts={accounts} />
          {settleAsOne}
        </div>
      ) : (
        settleAsOne
      )}
      {isAdmin && invites?.length ? (
        <div className="grid gap-1 text-xs text-muted-foreground">
          {invites.map((invite) => (
            <p key={invite.id} className="break-all">
              {t("overview.pendingInvite", { email: invite.email, link: `/invite/${invite.token}` })}
            </p>
          ))}
        </div>
      ) : null}
      {/* The creator can't leave the group without anyone in charge; they can delete the trip instead. */}
      {viewerId !== trip.ownerId ? (
        <InlineAction
          action={leaveTrip.bind(null, tripId)}
          label={t("member.leave")}
          variant="ghost"
          leaving
          fullWidth
          confirmTitle={t("member.leaveTitle")}
          confirmMessage={t("member.leaveBody")}
        />
      ) : null}
    </HomeCard>
  );
}
