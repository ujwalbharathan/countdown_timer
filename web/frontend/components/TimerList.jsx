import { Card, Text, Button, Icon, Select, TextField, Badge, ButtonGroup } from "@shopify/polaris";
import { SearchMinor, EditMinor, DeleteMinor } from "@shopify/polaris-icons";
import { useEffect, useState } from "react";

export function TimerList({ refreshKey, onEdit, onDeleted }) {
  const [timers, setTimers] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [sortValue, setSortValue] = useState("oldest");

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [searchQuery]);

  useEffect(() => {
    fetch(`/api/timers?search=${encodeURIComponent(debouncedSearch)}&sort=${sortValue}`)
      .then((res) => res.json())
      .then((data) => setTimers(data));
  }, [refreshKey, debouncedSearch, sortValue]);

  const handleDelete = async (id) => {
    if (confirm("Are you sure you want to delete this timer?")) {
      const response = await fetch(`/api/timers/${id}`, { method: "DELETE" });
      if (response.ok && onDeleted) {
        onDeleted();
      }
    }
  };

  const getStatus = (timer) => {
    if (timer.type === 'evergreen') return { text: 'Active', status: 'success' };
    const now = new Date();
    const start = timer.startDate ? new Date(timer.startDate) : null;
    const end = timer.endDate ? new Date(timer.endDate) : null;

    if (start && now < start) return { text: 'Scheduled', status: 'info' };
    if (end && now > end) return { text: 'Expired', status: 'critical' };
    return { text: 'Active', status: 'success' };
  };

  return (
    <Card padding="0">
      <div style={{ padding: '16px', display: 'flex', gap: '12px', alignItems: 'center', borderBottom: '1px solid #ebebeb' }}>
        <div style={{ flex: 1, display: 'flex', gap: '8px', alignItems: 'center' }}>
          <div style={{ flex: 1, maxWidth: '400px' }}>
            <TextField 
              prefix={<Icon source={SearchMinor} />} 
              placeholder="Search timers" 
              autoComplete="off" 
              value={searchQuery}
              onChange={setSearchQuery}
            />
          </div>
        </div>
        <div style={{ width: '200px' }}>
          <Select 
            options={[
              { label: 'Date (oldest first)', value: 'oldest' },
              { label: 'Date (newest first)', value: 'newest' }
            ]} 
            value={sortValue} 
            onChange={setSortValue} 
          />
        </div>
      </div>
      
      {timers.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          {timers.map((timer, index) => {
            const statusConfig = getStatus(timer);
            return (
              <div 
                key={timer._id} 
                style={{
                  padding: '16px',
                  borderBottom: index !== timers.length - 1 ? '1px solid #ebebeb' : 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center'
                }}
              >
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Text variant="bodyMd" fontWeight="bold" as="h3">{timer.name}</Text>
                    <Badge status={statusConfig.status}>{statusConfig.text}</Badge>
                  </div>
                  <Text variant="bodySm" color="subdued" as="p">{timer.type === 'fixed' ? 'Fixed limit offer' : 'Evergreen offer'}</Text>
                  <div style={{ marginTop: '4px' }}>
                     {timer.type === 'evergreen' ? (
                       <Text variant="bodySm" color="subdued" as="span">
                         Duration: {timer.evergreenTime?.hours || 0}h {timer.evergreenTime?.minutes || 0}m
                       </Text>
                     ) : (
                       <Text variant="bodySm" color="subdued" as="span">
                         Start: {timer.startDate ? new Date(timer.startDate).toLocaleString() : 'N/A'} {timer.endDate ? ` - End: ${new Date(timer.endDate).toLocaleString()}` : ''}
                       </Text>
                     )}
                  </div>
                </div>
                
                <ButtonGroup>
                  <Button plain icon={EditMinor} onClick={() => onEdit(timer)} />
                  <Button plain destructive icon={DeleteMinor} onClick={() => handleDelete(timer._id)} />
                </ButtonGroup>
              </div>
            );
          })}
        </div>
      ) : (
        <div style={{ padding: '32px', textAlign: 'center' }}>
          <Text variant="bodyMd" color="subdued">No timers found.</Text>
        </div>
      )}
    </Card>
  );
}
