import { useState, useEffect } from "react";
import { FormLayout, TextField, Select, Button, ColorPicker, hsbToHex, Grid } from "@shopify/polaris";

function hexToHsb(hex) {
  if (!hex) return { hue: 0, saturation: 0, brightness: 0 };
  hex = hex.replace(/^#/, '');
  if (hex.length === 3) hex = hex[0]+hex[0]+hex[1]+hex[1]+hex[2]+hex[2];
  const r = parseInt(hex.slice(0, 2), 16) / 255;
  const g = parseInt(hex.slice(2, 4), 16) / 255;
  const b = parseInt(hex.slice(4, 6), 16) / 255;
  
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  const s = max === 0 ? 0 : d / max;
  const v = max;
  let h = 0;
  
  if (max !== min) {
    switch (max) {
      case r: h = (g - b) / d + (g < b ? 6 : 0); break;
      case g: h = (b - r) / d + 2; break;
      case b: h = (r - g) / d + 4; break;
    }
    h /= 6;
  }
  return { hue: Math.round(h * 360), saturation: s, brightness: v };
}

export function TimerForm({ initialData, onSave, onCancel }) {
  const [name, setName] = useState("");
  const [type, setType] = useState("fixed");
  const [startDate, setStartDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTime, setEndTime] = useState("");
  const [evergreenHours, setEvergreenHours] = useState("");
  const [evergreenMinutes, setEvergreenMinutes] = useState("");
  const [description, setDescription] = useState("");
  const [size, setSize] = useState("medium");
  const [position, setPosition] = useState("top");
  const [urgency, setUrgency] = useState("color_pulse");
  const [targetType, setTargetType] = useState("all");
  const [targetIds, setTargetIds] = useState([]);
  const [textColor, setTextColor] = useState({ hue: 0, brightness: 0, saturation: 0 }); 
  const [bgColor, setBgColor] = useState({ hue: 120, brightness: 1, saturation: 1 }); 

  useEffect(() => {
    if (initialData) {
      setName(initialData.name || "");
      setType(initialData.type || "fixed");
      
      if (initialData.startDate) {
        const sd = new Date(initialData.startDate);
        setStartDate(sd.toISOString().split('T')[0]);
        setStartTime(sd.toTimeString().split(' ')[0].slice(0, 5));
      } else {
        setStartDate(""); setStartTime("");
      }

      if (initialData.endDate) {
        const ed = new Date(initialData.endDate);
        setEndDate(ed.toISOString().split('T')[0]);
        setEndTime(ed.toTimeString().split(' ')[0].slice(0, 5));
      } else {
        setEndDate(""); setEndTime("");
      }

      setEvergreenHours(initialData.evergreenTime?.hours?.toString() || "");
      setEvergreenMinutes(initialData.evergreenTime?.minutes?.toString() || "");

      setDescription(initialData.config?.title || "");
      setSize(initialData.config?.size || "medium");
      setPosition(initialData.config?.position || "top");
      setUrgency(initialData.config?.urgency || "color_pulse");
      
      setTargetType(initialData.targeting?.targetType || "all");
      setTargetIds(initialData.targeting?.targetIds || []);

      if (initialData.config?.textColor) setTextColor(hexToHsb(initialData.config.textColor));
      if (initialData.config?.backgroundColor) setBgColor(hexToHsb(initialData.config.backgroundColor));
    } else {
      setName(""); setType("fixed"); setStartDate(""); setStartTime(""); setEndDate(""); setEndTime("");
      setEvergreenHours(""); setEvergreenMinutes(""); setDescription(""); setSize("medium");
      setPosition("top"); setUrgency("color_pulse"); setTargetType("all"); setTargetIds([]);
      setTextColor({ hue: 0, brightness: 0, saturation: 0 });
      setBgColor({ hue: 120, brightness: 1, saturation: 1 });
    }
  }, [initialData]);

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
    let finalStartDate = null;
    let finalEndDate = null;

    if (type === "fixed") {
      if (startDate && startTime) finalStartDate = new Date(`${startDate}T${startTime}`);
      if (endDate && endTime) finalEndDate = new Date(`${endDate}T${endTime}`);
    }

    const data = {
      name,
      type,
      startDate: finalStartDate,
      endDate: finalEndDate,
      evergreenTime: {
        hours: parseInt(evergreenHours || 0, 10),
        minutes: parseInt(evergreenMinutes || 0, 10),
      },
      config: {
        textColor: hsbToHex(textColor),
        backgroundColor: hsbToHex(bgColor),
        title: description || "Sale Ends In:",
        size,
        position,
        urgency,
      },
      targeting: { targetType, targetIds },
    };

    const url = initialData ? `/api/timers/${initialData._id}` : "/api/timers";
    const method = initialData ? "PUT" : "POST";

    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (response?.ok) {
      if (onSave) onSave();
    }
  };

  return (
    <div>
      <div style={{ padding: '0 0 20px 0' }}>
        <FormLayout>
          <TextField 
            label={<span>Timer name <span style={{color: 'red'}}>*</span></span>} 
            value={name} 
            onChange={setName} 
            placeholder="Enter timer name"
            autoComplete="off" 
          />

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
            <>
              <FormLayout.Group>
                <TextField label="Start date" type="date" value={startDate} onChange={setStartDate} />
                <TextField label="Start time" type="time" value={startTime} onChange={setStartTime} />
              </FormLayout.Group>
              <FormLayout.Group>
                <TextField label="End date" type="date" value={endDate} onChange={setEndDate} />
                <TextField label="End time" type="time" value={endTime} onChange={setEndTime} />
              </FormLayout.Group>
            </>
          )}

          {type === "evergreen" && (
             <FormLayout.Group>
                <TextField label="Evergreen duration (Hours)" type="number" value={evergreenHours} onChange={setEvergreenHours} />
                <TextField label="Evergreen duration (Minutes)" type="number" value={evergreenMinutes} onChange={setEvergreenMinutes} />
              </FormLayout.Group>
          )}

          <TextField 
            label="Promotion description" 
            value={description} 
            onChange={setDescription} 
            placeholder="Enter promotion details"
            multiline={3}
            autoComplete="off" 
          />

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

          <div style={{ marginTop: '10px' }}>
            <Grid>
              <Grid.Cell columnSpan={{xs: 6, sm: 6, md: 6, lg: 6, xl: 6}}>
                <div style={{ marginBottom: '10px', fontSize: '13px' }}>Background Color</div>
                <ColorPicker onChange={setBgColor} color={bgColor} />
              </Grid.Cell>
              <Grid.Cell columnSpan={{xs: 6, sm: 6, md: 6, lg: 6, xl: 6}}>
                <div style={{ marginBottom: '10px', fontSize: '13px' }}>Text Color</div>
                <ColorPicker onChange={setTextColor} color={textColor} />
              </Grid.Cell>
            </Grid>
          </div>

          <FormLayout.Group>
            <Select
              label="Timer size"
              options={[
                { label: "Small", value: "small" },
                { label: "Medium", value: "medium" },
                { label: "Large", value: "large" },
              ]}
              value={size}
              onChange={setSize}
            />
            <Select
              label="Timer position"
              options={[
                { label: "Top", value: "top" },
                { label: "Bottom", value: "bottom" },
              ]}
              value={position}
              onChange={setPosition}
            />
          </FormLayout.Group>

          <Select
            label="Urgency notification"
            options={[
              { label: "Color pulse", value: "color_pulse" },
              { label: "None", value: "none" },
            ]}
            value={urgency}
            onChange={setUrgency}
          />
        </FormLayout>
      </div>

      <div style={{ borderTop: '1px solid #e1e3e5', padding: '15px 0 0 0', display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button primary onClick={submitTimer}>{initialData ? "Save changes" : "Create timer"}</Button>
      </div>
    </div>
  );
}
