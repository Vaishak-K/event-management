"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { format } from "date-fns";
import { Calendar, MapPin, Users, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import AttendeeForm from "@/components/attendee-form";
import AttendeeList from "@/components/attendee-list";
import { api, type Event } from "@/lib/api";

export default function EventDetail() {
  const params = useParams();
  const router = useRouter();
  const eventId = parseInt(params.id as string);

  const [event, setEvent] = useState<Event | null>(null);
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    loadEvent();
  }, [refresh]);

  const loadEvent = async () => {
    try {
      const events = await api.getEvents();
      const foundEvent = events.find((e) => e.id === eventId);
      setEvent(foundEvent || null);
    } catch (error) {
      console.error("Failed to load event:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="text-center py-8">Loading event details...</div>;
  }

  if (!event) {
    return (
      <div className="text-center py-8">
        <p className="text-muted-foreground mb-4">Event not found</p>
        <Button onClick={() => router.push("/")}>
          <ArrowLeft className="mr-2 h-4 w-4" />
          Back to Events
        </Button>
      </div>
    );
  }

  return (
    <div>
      <Button variant="ghost" className="mb-6" onClick={() => router.push("/")}>
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Events
      </Button>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>{event.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center text-muted-foreground">
                <MapPin className="mr-2 h-5 w-5" />
                <span>{event.location}</span>
              </div>

              <div className="flex items-center text-muted-foreground">
                <Calendar className="mr-2 h-5 w-5" />
                <div>
                  <div>Start: {format(new Date(event.start_time), "PPp")}</div>
                  <div>End: {format(new Date(event.end_time), "PPp")}</div>
                </div>
              </div>

              <div className="flex items-center text-muted-foreground">
                <Users className="mr-2 h-5 w-5" />
                <span>
                  {event.registered_count} / {event.max_capacity} registered
                </span>
              </div>

              <div className="pt-4 border-t">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Available Spots:</span>
                  <span
                    className={`text-lg font-bold ${
                      event.available_spots > 0
                        ? "text-green-600"
                        : "text-red-600"
                    }`}
                  >
                    {event.available_spots}
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {event.available_spots > 0 && (
            <AttendeeForm
              eventId={eventId}
              onSuccess={() => setRefresh((r) => r + 1)}
            />
          )}
        </div>

        <div>
          <AttendeeList eventId={eventId} refresh={refresh} />
        </div>
      </div>
    </div>
  );
}
