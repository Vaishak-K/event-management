"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Calendar, MapPin, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api, type Event } from "@/lib/api";
import Link from "next/link";

export default function EventList({ refresh }: { refresh: number }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadEvents();
  }, [refresh]);

  const loadEvents = async () => {
    try {
      const data = await api.getEvents();
      setEvents(data);
    } catch (error) {
      console.error("Failed to load events:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading events...</div>;
  }

  if (events.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No upcoming events. Create one to get started!
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {events.map((event) => (
        <Card key={event.id}>
          <CardHeader>
            <CardTitle className="flex justify-between items-start">
              <span>{event.name}</span>
              <span
                className={`text-sm font-normal ${
                  event.available_spots > 0 ? "text-green-600" : "text-red-600"
                }`}
              >
                {event.available_spots} / {event.max_capacity} spots
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="mr-2 h-4 w-4" />
              {event.location}
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <Calendar className="mr-2 h-4 w-4" />
              {format(new Date(event.start_time), "PPp")} -{" "}
              {format(new Date(event.end_time), "p")}
            </div>
            <div className="flex items-center text-sm text-muted-foreground">
              <Users className="mr-2 h-4 w-4" />
              {event.registered_count} registered
            </div>
            <Link href={`/events/${event.id}`}>
              <Button className="w-full mt-2">View Details</Button>
            </Link>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
