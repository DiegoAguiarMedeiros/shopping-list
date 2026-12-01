import React, { useMemo } from "react";
import { TouchableOpacity } from "react-native";
import AppIntroSlider from "react-native-app-intro-slider";
import { SafeAreaView } from "react-native-safe-area-context";
import type { colorTheme } from "src/theme";
import { Text, Title } from "src/shared/ui";
import type { SeedFeedback } from "../../hooks";
import {
  OnboardingSlide,
  type OnboardingSlideItem,
  SeedLoadingOverlay,
} from "../molecules";

const onboardingImg1 = require("../../../../../assets/images/onboarding-image-1.png");
const onboardingImg2 = require("../../../../../assets/images/onboarding-image-2.png");

export interface OnboardingSliderProps {
  colors: colorTheme;
  seeding: boolean;
  feedback: SeedFeedback;
  onSeedDefaultData: () => void;
  onFinish: () => void;
}

export const OnboardingSlider = ({
  colors,
  seeding,
  feedback,
  onSeedDefaultData,
  onFinish,
}: OnboardingSliderProps) => {
  const slides = useMemo<OnboardingSlideItem[]>(
    () => [
      {
        key: "slide1",
        title: <Title color={colors.text}>Organize suas compras</Title>,
        text: (
          <Text color={colors.text}>
            Crie uma lista para cada compra e mantenha tudo o que você precisa
            em um só lugar.
          </Text>
        ),
        image: onboardingImg1,
      },
      {
        key: "slide2",
        title: <Title color={colors.text}>Encontre tudo com facilidade</Title>,
        text: (
          <Text color={colors.text}>
            Cadastre produtos e organize-os por categoria para montar sua lista
            de forma mais prática.
          </Text>
        ),
        image: onboardingImg2,
      },
      {
        key: "slide3",
        title: <Title color={colors.text}>Acompanhe seus gastos</Title>,
        text: (
          <Text color={colors.text}>
            Registre os preços dos itens para visualizar o total da compra e
            consultar o histórico quando precisar.
          </Text>
        ),
        image: onboardingImg1,
      },
      {
        key: "slide4",
        title: <Title color={colors.text}>Comece mais rápido</Title>,
        text: (
          <Text color={colors.text}>
            Adicione itens padrão, organizados por categoria, e comece a sua
            próxima compra sem cadastrar tudo do zero.
          </Text>
        ),
        image: onboardingImg2,
        showSeedButton: true,
      },
    ],
    [colors.text]
  );

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: colors.backgroundPrimary }}
    >
      <AppIntroSlider
        data={slides}
        renderItem={({ item }) => (
          <OnboardingSlide
            item={item}
            colors={colors}
            seeding={seeding}
            onSeedDefaultData={onSeedDefaultData}
          />
        )}
        renderSkipButton={() => <Title color={colors.textSecondary}>Pular</Title>}
        renderNextButton={() => (
          <Title color={colors.textSecondary}>Próximo</Title>
        )}
        renderDoneButton={() => (
          <TouchableOpacity
            onPress={onFinish}
            style={{ paddingHorizontal: 16 }}
            disabled={seeding}
          >
            <Title color={colors.textSecondary}>Concluir</Title>
          </TouchableOpacity>
        )}
        renderPrevButton={() => (
          <Title color={colors.textSecondary}>Voltar</Title>
        )}
        showPrevButton
        showSkipButton
        dotStyle={{ backgroundColor: colors.text }}
        activeDotStyle={{ backgroundColor: colors.info }}
        onDone={() => {
          if (!seeding) onFinish();
        }}
      />
      <SeedLoadingOverlay visible={seeding} feedback={feedback} colors={colors} />
    </SafeAreaView>
  );
};
