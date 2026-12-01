import React from "react";
import {
  OnboardingSlider,
  type OnboardingSliderProps,
} from "../components";

export type OnboardingViewProps = OnboardingSliderProps;

export const OnboardingView = (props: OnboardingViewProps) => (
  <OnboardingSlider {...props} />
);

export default OnboardingView;
