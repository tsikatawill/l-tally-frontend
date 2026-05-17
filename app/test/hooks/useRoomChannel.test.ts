import { describe, it, expect, vi } from "vitest";
import { renderHook } from "@testing-library/react";
import { useRoomChannel } from "~/hooks/useRoomChannel";

vi.mock("~/lib/cable", () => ({
  getCable: () => ({
    subscriptions: {
      create: vi.fn(() => ({ unsubscribe: vi.fn() })),
    },
  }),
}));

describe("useRoomChannel", () => {
  it("does not throw when roomId is undefined", () => {
    expect(() => renderHook(() => useRoomChannel(undefined, vi.fn()))).not.toThrow();
  });

  it("cleans up subscription on unmount", () => {
    const { unmount } = renderHook(() => useRoomChannel("1", vi.fn()));
    expect(() => unmount()).not.toThrow();
  });
});
