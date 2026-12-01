import React, { useEffect, useState } from "react";
import { observer } from "mobx-react-lite";
import { I18n } from "src/locales";
import { useStores } from "src/context/StoreContext";
import { MainLayout } from "src/layouts/main";
import {
  getOnboardingCompleted,
  OnboardingPage,
  setOnboardingCompleted,
} from "src/features/onboarding";

const AppScreen = observer(() => {
  const [active, setActive] = useState(false);
  const { ConfigRepository, TagRepository } = useStores();

  useEffect(() => {
    getOnboardingCompleted().then((result) => setActive(result));
  }, []);

  useEffect(() => {
    TagRepository.setTagFilter(I18n.t("all"));
  }, [ConfigRepository.lang]);

  const closeOnboarding = () => {
    setActive(true);
    setOnboardingCompleted(true);
  };

  if (!active) {
    return <OnboardingPage closeOnboarding={closeOnboarding} />;
  }

  return <MainLayout />;
});

export default AppScreen;
