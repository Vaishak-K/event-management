"use client";

import { useState } from "react";
import EventForm from "@/components/event-form";
import EventList from "@/components/event-list";

export default function Home() {
  const [refresh, setRefresh] = useState(0);

  return (
    <div className="grid gap-8 md:grid-cols-2">
      <div>
        <EventForm onSuccess={() => setRefresh((r) => r + 1)} />
      </div>
      <div>
        <h2 className="text-xl font-bold mb-4">Upcoming Events</h2>
        <EventList refresh={refresh} />
      </div>
    </div>
  );
}
