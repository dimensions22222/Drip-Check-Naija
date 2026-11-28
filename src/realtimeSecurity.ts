export const DRIP_CITY_ROOM_IDS = [
  "lagos-fashion-district",
  "mainland-hangout",
  "island-style-avenue",
  "campus-plaza",
  "naija-market",
  "rooftop-lounge",
] as const;

export type DripCityRoomId = (typeof DRIP_CITY_ROOM_IDS)[number];

export const DRIP_CITY_BROADCAST_EVENTS = ["position", "chat"] as const;
export type DripCityBroadcastEvent = (typeof DRIP_CITY_BROADCAST_EVENTS)[number];

export function isDripCityRoomId(roomId: string): roomId is DripCityRoomId {
  return (DRIP_CITY_ROOM_IDS as readonly string[]).includes(roomId);
}

export function dripCityRealtimeTopic(roomId: string): string | null {
  return isDripCityRoomId(roomId) ? `drip-city:${roomId}` : null;
}

export function isPermittedRealtimePayload(
  payload: unknown,
  expectedPublicId: string,
): payload is Record<string, unknown> {
  if (!payload || typeof payload !== "object") return false;
  const publicId = (payload as Record<string, unknown>).publicId;
  return publicId === expectedPublicId;
}

export function isSupportedDripCityBroadcastEvent(event: unknown): event is DripCityBroadcastEvent {
  return typeof event === "string"
    && (DRIP_CITY_BROADCAST_EVENTS as readonly string[]).includes(event);
}

export function isValidDripCityRealtimeSend(args: {
  authenticated: boolean;
  hasProfile: boolean;
  roomId: string;
  extension: "broadcast" | "presence";
  event?: unknown;
  claimedPublicId: unknown;
  authenticatedPublicId: string | null;
}) {
  if (!args.authenticated || !args.hasProfile || !args.authenticatedPublicId) return false;
  if (!isDripCityRoomId(args.roomId)) return false;
  if (args.claimedPublicId !== args.authenticatedPublicId) return false;

  if (args.extension === "presence") return true;
  return args.extension === "broadcast"
    && isSupportedDripCityBroadcastEvent(args.event);
}
