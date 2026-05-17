import { render, screen } from "@testing-library/react";
import { describe, it, expect } from "vitest";
import TallyDisplay from "~/components/TallyDisplay";

describe("TallyDisplay", () => {
  it("renders correct number of tally groups for multiples of 5", () => {
    const { container } = render(<TallyDisplay wins={10} pendingWins={0} color="yellow" />);
    expect(container.querySelectorAll("[data-testid='tally-group']")).toHaveLength(2);
  });

  it("renders a partial group for remainder wins", () => {
    const { container } = render(<TallyDisplay wins={7} pendingWins={0} color="yellow" />);
    expect(container.querySelectorAll("[data-testid='tally-group']")).toHaveLength(2);
  });

  it("renders zero groups when wins is 0", () => {
    const { container } = render(<TallyDisplay wins={0} pendingWins={0} color="yellow" />);
    expect(container.querySelectorAll("[data-testid='tally-group']")).toHaveLength(0);
  });

  it("shows the numeric win count", () => {
    render(<TallyDisplay wins={13} pendingWins={0} color="yellow" />);
    expect(screen.getByText("13")).toBeInTheDocument();
  });
});
