import { IndexTable, Card, Text, Badge } from "@shopify/polaris";
import { useEffect, useState } from "react";

export function TimerList({ refreshKey }) {
  const [timers, setTimers] = useState([]);

  useEffect(() => {
    fetch("/api/timers")
      .then((res) => res.json())
      .then((data) => setTimers(data));
  }, [refreshKey]);

  const rowMarkup = timers.map(
    ({ _id, name, type, impressions, targeting }, index) => (
      <IndexTable.Row id={_id} key={_id} position={index}>
        <IndexTable.Cell>
          <Text variant="bodyMd" fontWeight="bold" as="span">{name}</Text>
        </IndexTable.Cell>
        <IndexTable.Cell>
          <Badge status={type === "fixed" ? "success" : "info"}>{type}</Badge>
        </IndexTable.Cell>
        <IndexTable.Cell>{targeting.targetType}</IndexTable.Cell>
        <IndexTable.Cell>{impressions}</IndexTable.Cell>
      </IndexTable.Row>
    )
  );

  return (
    <Card>
      <IndexTable
        resourceName={{ singular: "timer", plural: "timers" }}
        itemCount={timers.length}
        headings={[
          { title: "Name" },
          { title: "Type" },
          { title: "Targeting" },
          { title: "Impressions" },
        ]}
        selectable={false}
      >
        {rowMarkup}
      </IndexTable>
    </Card>
  );
}
