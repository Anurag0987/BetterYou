import { fireEvent, render, screen } from "@testing-library/react";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { UrgeIntensity } from "@/components/urge-intensity";

describe("UrgeIntensity", () => {
  it("emits the selected urge intensity when the slider changes", async () => {
    const onChange = vi.fn();
    render(<UrgeIntensity value={2} onChange={onChange} />);

    const slider = screen.getByLabelText("Urge intensity");
    fireEvent.change(slider, { target: { value: "5" } });

    expect(onChange).toHaveBeenCalledWith(5);
  });
});
