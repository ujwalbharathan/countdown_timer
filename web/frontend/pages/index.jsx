import {
  Page,
  Layout,
  Modal,
} from "@shopify/polaris";
import { useTranslation } from "react-i18next";
import { useState } from "react";
import { TimerForm, TimerList } from "../components";

export default function HomePage() {
  const { t } = useTranslation();
  const [refreshKey, setRefreshKey] = useState(0);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editTimer, setEditTimer] = useState(null);

  const handleTimerSaved = () => {
    setRefreshKey((prev) => prev + 1);
    setIsModalOpen(false);
    setEditTimer(null);
  };

  const handleCreateNew = () => {
    setEditTimer(null);
    setIsModalOpen(true);
  };

  const handleEdit = (timer) => {
    setEditTimer(timer);
    setIsModalOpen(true);
  };

  return (
    <Page
      title="Countdown Timer Manager"
      subtitle="Create and manage countdown timers for your store"
      primaryAction={{
        content: "Create timer",
        onAction: handleCreateNew,
      }}
    >
      <Layout>
        <Layout.Section>
          <TimerList refreshKey={refreshKey} onEdit={handleEdit} onDeleted={() => setRefreshKey((prev) => prev + 1)} />
        </Layout.Section>
      </Layout>

      <Modal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editTimer ? "Edit Timer" : "Create New Timer"}
      >
        <Modal.Section>
          <TimerForm 
            initialData={editTimer} 
            onSave={handleTimerSaved} 
            onCancel={() => setIsModalOpen(false)} 
          />
        </Modal.Section>
      </Modal>
    </Page>
  );
}
