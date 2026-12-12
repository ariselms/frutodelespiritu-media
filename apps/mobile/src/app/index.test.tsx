import { fireEvent, render, screen } from "@testing-library/react-native";
import { StyleSheet, type ViewStyle } from "react-native";
import MobileStarterScreen from "./index";

describe("apps/mobile starter screen (Section 508 VoiceOver & TalkBack)", () => {
  it("renders accessible header and Dynamic Type-enabled copy", async () => {
    await render(<MobileStarterScreen />);

    const header = screen.getByRole("header", {
      name: /audio & video bible learning platform/i,
    });
    expect(header).toBeTruthy();
    expect(header.props.allowFontScaling).toBe(true);
  });

  it("exposes accessible button role, label, hint, state transitions, and >= 48dp touch target", async () => {
    await render(<MobileStarterScreen />);

    const toggleButton = screen.getByRole("button", {
      name: /toggle synchronized audio and video mode preview/i,
    });

    expect(toggleButton).toBeTruthy();
    expect(toggleButton.props.accessibilityHint).toContain(
      "Switches the starter preview",
    );
    expect(toggleButton.props.accessibilityState).toEqual({
      selected: false,
      disabled: false,
      busy: false,
    });

    const flattenedStyle = StyleSheet.flatten(
      toggleButton.props.style as ViewStyle,
    );
    expect(flattenedStyle?.minHeight).toBeGreaterThanOrEqual(48);
    expect(flattenedStyle?.minWidth).toBeGreaterThanOrEqual(48);

    await fireEvent.press(toggleButton);

    const updatedButton = screen.getByRole("button", {
      name: /toggle synchronized audio and video mode preview/i,
    });
    expect(updatedButton.props.accessibilityState).toEqual({
      selected: true,
      disabled: false,
      busy: false,
    });
    expect(
      screen.getByText(/active mode: audio \+ 4 lumo gospels/i),
    ).toBeTruthy();
  });
});
