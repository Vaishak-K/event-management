const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface Event {
  id: number;
  name: string;
  location: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
  registered_count: number;
  available_spots: number;
  created_at: string;
}

export interface Attendee {
  id: number;
  event_id: number;
  name: string;
  email: string;
  registered_at: string;
}

export interface PaginatedAttendees {
  attendees: Attendee[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface CreateEventData {
  name: string;
  location: string;
  start_time: string;
  end_time: string;
  max_capacity: number;
}

export interface RegisterAttendeeData {
  name: string;
  email: string;
}

export const api = {
  async createEvent(data: CreateEventData): Promise<Event> {
    const response = await fetch(`${API_BASE_URL}/events/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to create event");
    }
    return response.json();
  },

  async getEvents(): Promise<Event[]> {
    const response = await fetch(`${API_BASE_URL}/events/`);
    if (!response.ok) throw new Error("Failed to fetch events");
    return response.json();
  },

  async registerAttendee(
    eventId: number,
    data: RegisterAttendeeData
  ): Promise<Attendee> {
    const response = await fetch(`${API_BASE_URL}/events/${eventId}/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || "Failed to register");
    }
    return response.json();
  },

  async getAttendees(
    eventId: number,
    page = 1,
    pageSize = 10
  ): Promise<PaginatedAttendees> {
    const response = await fetch(
      `${API_BASE_URL}/events/${eventId}/attendees?page=${page}&page_size=${pageSize}`
    );
    if (!response.ok) throw new Error("Failed to fetch attendees");
    return response.json();
  },
};
