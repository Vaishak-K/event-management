"use client";

import { useEffect, useState } from "react";
import { format } from "date-fns";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { api, type PaginatedAttendees } from "@/lib/api";
import { formatInTimeZone } from "date-fns-tz";

export default function AttendeeList({
  eventId,
  refresh,
}: {
  eventId: number;
  refresh: number;
}) {
  const [data, setData] = useState<PaginatedAttendees | null>(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    loadAttendees();
  }, [refresh, page]);

  function formatDateInZone(
    dateString: any,
    timeZone = "UTC",
    formatStr = "PPp"
  ) {
    const timezonetime = formatInTimeZone(
      new Date(dateString + "Z"),
      timeZone,
      formatStr
    );

    return timezonetime;
  }

  const loadAttendees = async () => {
    try {
      const result = await api.getAttendees(eventId, page);
      setData(result);
    } catch (error) {
      console.error("Failed to load attendees:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div>Loading attendees...</div>;
  }

  if (!data || data.attendees.length === 0) {
    return (
      <Card>
        <CardContent className="py-8 text-center text-muted-foreground">
          No attendees registered yet.
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Registered Attendees ({data.total})</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {data.attendees.map((attendee) => (
            <div
              key={attendee.id}
              className="flex justify-between items-center p-4 border rounded-lg"
            >
              <div>
                <p className="font-medium">{attendee.name}</p>
                <p className="text-sm text-muted-foreground">
                  {attendee.email}
                </p>
              </div>
              <div className="text-sm text-muted-foreground">
                {format(
                  formatDateInZone(
                    attendee.registered_at,
                    process.env.NEXT_PUBLIC_TIME_ZONE
                  ),
                  "PPp"
                )}
              </div>
            </div>
          ))}

          {data.total_pages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                variant="outline"
              >
                Previous
              </Button>
              <span className="flex items-center px-4">
                Page {page} of {data.total_pages}
              </span>
              <Button
                onClick={() => setPage((p) => p + 1)}
                disabled={page >= data.total_pages}
                variant="outline"
              >
                Next
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
