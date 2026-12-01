import React from "react";
import { observer } from "mobx-react-lite";
import { useOnboarding } from "../hooks";
import { OnboardingView } from "./OnboardingView";

export interface OnboardingPageProps {
  closeOnboarding: () => void;
}

export const OnboardingPage = observer(
  ({ closeOnboarding }: OnboardingPageProps) => {
    const { colors, seeding, feedback, seedDefaultData } =
      useOnboarding(closeOnboarding);

    return (
      <OnboardingView
        colors={colors}
        seeding={seeding}
        feedback={feedback}
        onSeedDefaultData={seedDefaultData}
        onFinish={closeOnboarding}
      />
    );
  }
);

export default OnboardingPage;
