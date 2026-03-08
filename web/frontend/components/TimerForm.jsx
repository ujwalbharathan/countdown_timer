import { useState } from "react";
import { FormLayout, TextField, Select, Button, Card, ColorPicker, hsbToHex } from "@shopify/polaris";

export function TimerForm({ onSave }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("fixed");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [targetType, setTargetType] = useState("all");
  const [targetIds, setTargetIds] = useState([]);
  const [textColor, setTextColor] = useState({ hue: 0, brightness: 0, saturation: 0 });
  const [bgColor, setBgColor] = useState({ hue: 0, brightness: 1, saturation: 0 });

  const selectResources = async () => {
    const resourceType = targetType === "product" ? "product" : "collection";
    const selected = await window.shopify.resourcePicker({
      type: resourceType,
      multiple: true,
    });

    if (selected) {
      const ids = selected.map((item) => item.id);
      setTargetIds(ids);
    }
  };

  const submitTimer = async () => {
    const data = {
      name,
      type,
      startDate,
      endDate,
      config: {
        textColor: hsbToHex(textColor),
        backgroundColor: hsbToHex(bgColor),
        title: "Sale Ends In:"
      },
      targeting: { targetType, targetIds },
    };

    const response = await fetch("/api/timers", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (response?.ok) {
      if (onSave) onSave();
    }
  };

  return (
    <Card sectioned title="Create Timer">
      <FormLayout>
        <TextField label="Timer Name" value={name} onChange={setName} autoComplete="off" />
        <Select
          label="Timer Type"
          options={[
            { label: "Fixed Duration", value: "fixed" },
            { label: "Evergreen (Session-based)", value: "evergreen" },
          ]}
          value={type}
          onChange={setType}
        />

        {type === "fixed" && (
          <FormLayout.Group>
            <TextField label="Start Date" type="datetime-local" value={startDate} onChange={setStartDate} />
            <TextField label="End Date" type="datetime-local" value={endDate} onChange={setEndDate} />
          </FormLayout.Group>
        )}

        <Select
          label="Targeting"
          options={[
            { label: "All Products", value: "all" },
            { label: "Specific Products", value: "product" },
            { label: "Specific Collections", value: "collection" },
          ]}
          value={targetType}
          onChange={setTargetType}
        />
        
        {targetType !== "all" && (
          <Button onClick={selectResources}>Select {targetType}s</Button>
        )}

        <div style={{ marginTop: '20px' }}>
          <h4>Text Color</h4>
          <ColorPicker onChange={setTextColor} color={textColor} />
          <h4 style={{ marginTop: '10px' }}>Background Color</h4>
          <ColorPicker onChange={setBgColor} color={bgColor} />
        </div>

        <div style={{
          marginTop: '20px', padding: '15px', border: '1px solid #ddd',
          backgroundColor: hsbToHex(bgColor), color: hsbToHex(textColor),
          textAlign: 'center', borderRadius: '5px'
        }}>
          <strong>Live Preview</strong><br/>
          <span>Sale Ends In: 02h : 15m : 30s</span>
        </div>

        <Button primary onClick={submitTimer}>Save Timer</Button>
      </FormLayout>
    </Card>
  );
}
