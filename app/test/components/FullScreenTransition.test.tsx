import { render, screen, act } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import FullScreenTransition from "~/components/FullScreenTransition";

describe("FullScreenTransition", () => {
  beforeEach(() => { vi.useFakeTimers(); });
  afterEach(() => { vi.useRealTimers(); });

  it("renders the message text", () => {
    render(
      <FullScreenTransition message="JOINING ROOM" bgClass="bg-primary" textClass="text-secondary" duration={3000} onComplete={() => {}} />
    );
    expect(screen.getByText("JOINING ROOM")).toBeInTheDocument();
  });

  it("calls onComplete after the duration", () => {
    const onComplete = vi.fn();
    render(
      <FullScreenTransition message="TEST" bgClass="bg-primary" textClass="text-secondary" duration={3000} onComplete={onComplete} />
    );
    act(() => { vi.advanceTimersByTime(3000); });
    expect(onComplete).toHaveBeenCalledOnce();
  });
});
