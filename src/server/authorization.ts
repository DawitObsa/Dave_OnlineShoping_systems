export type RoomRole = "owner" | "editor" | "viewer";

const permissions: Record<RoomRole, Set<string>> = {
  owner: new Set(["view", "edit", "invite", "remove_member", "archive"]),
  editor: new Set(["view", "edit"]),
  viewer: new Set(["view"]),
};

export function canRoomMember(role: RoomRole, action: string) {
  return permissions[role].has(action);
}

export function canAccessPrivateResource(ownerId: string, actorId: string) {
  return ownerId === actorId;
}

export function isCampaignActive(campaign: { status: string; startsAt: Date; endsAt: Date }, now = new Date()) {
  return campaign.status === "approved" && campaign.startsAt <= now && campaign.endsAt > now;
}
