import {
  Page,
  Layout,
} from "@shopify/polaris";
import { TitleBar } from "@shopify/app-bridge-react";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { TimerForm, TimerList } from "../components";

export default function HomePage() {
  const { t } = useTranslation();
  const [refreshKey, setRefreshKey] = useState(0);

  const handleTimerSaved = () => {
    setRefreshKey((prev) => prev + 1);
  };
  return (
    <Page narrowWidth>
      <TitleBar title={t("HomePage.title")} />
      <Layout>
        <Layout.Section>
          <TimerList refreshKey={refreshKey} />
        </Layout.Section>
        <Layout.Section>
          <TimerForm onSave={handleTimerSaved} />
        </Layout.Section>
      </Layout>
    </Page>
  );
}
