import { describe, expect, it } from "vitest";
import {
  dripCityRealtimeTopic,
  isPermittedRealtimePayload,
  isDripCityRoomId,
  isSupportedDripCityBroadcastEvent,
  isValidDripCityRealtimeSend,
} from "./realtimeSecurity";

describe("Drip City realtime security", () => {
  it("allowlists protected room topics", () => {
    expect(isDripCityRoomId("lagos-fashion-district")).toBe(true);
    expect(isDripCityRoomId("not-a-real-room")).toBe(false);
    expect(dripCityRealtimeTopic("lagos-fashion-district")).toBe(
      "drip-city:lagos-fashion-district",
    );
    expect(dripCityRealtimeTopic("not-a-real-room")).toBeNull();
  });

  it("rejects realtime payloads that do not identify the current public ID", () => {
    expect(isPermittedRealtimePayload({ publicId: "player-a" }, "player-a")).toBe(true);
    expect(isPermittedRealtimePayload({ publicId: "player-b" }, "player-a")).toBe(false);
    expect(isPermittedRealtimePayload(null, "player-a")).toBe(false);
  });

  it("allows valid movement and chat broadcasts", () => {
    expect(isValidDripCityRealtimeSend({
      authenticated: true,
      hasProfile: true,
      roomId: "lagos-fashion-district",
      extension: "broadcast",
      event: "position",
      claimedPublicId: "player-a",
      authenticatedPublicId: "player-a",
    })).toBe(true);
    expect(isValidDripCityRealtimeSend({
      authenticated: true,
      hasProfile: true,
      roomId: "lagos-fashion-district",
      extension: "broadcast",
      event: "chat",
      claimedPublicId: "player-a",
      authenticatedPublicId: "player-a",
    })).toBe(true);
  });

  it("allows valid presence tracking", () => {
    expect(isValidDripCityRealtimeSend({
      authenticated: true,
      hasProfile: true,
      roomId: "mainland-hangout",
      extension: "presence",
      claimedPublicId: "player-a",
      authenticatedPublicId: "player-a",
    })).toBe(true);
  });

  it("rejects missing IDs, impersonation, unsupported events, invalid rooms, and unauthenticated/profile-less sends", () => {
    expect(isPermittedRealtimePayload({}, "player-a")).toBe(false);
    expect(isValidDripCityRealtimeSend({
      authenticated: true,
      hasProfile: true,
      roomId: "lagos-fashion-district",
      extension: "broadcast",
      event: "position",
      claimedPublicId: "player-b",
      authenticatedPublicId: "player-a",
    })).toBe(false);
    expect(isSupportedDripCityBroadcastEvent("malicious")).toBe(false);
    expect(isValidDripCityRealtimeSend({
      authenticated: true,
      hasProfile: true,
      roomId: "invalid-room",
      extension: "broadcast",
      event: "chat",
      claimedPublicId: "player-a",
      authenticatedPublicId: "player-a",
    })).toBe(false);
    expect(isValidDripCityRealtimeSend({
      authenticated: false,
      hasProfile: true,
      roomId: "lagos-fashion-district",
      extension: "broadcast",
      event: "chat",
      claimedPublicId: "player-a",
      authenticatedPublicId: "player-a",
    })).toBe(false);
    expect(isValidDripCityRealtimeSend({
      authenticated: true,
      hasProfile: false,
      roomId: "lagos-fashion-district",
      extension: "presence",
      claimedPublicId: "player-a",
      authenticatedPublicId: "player-a",
    })).toBe(false);
  });
});
