export interface Meeting {
  id: string;
  title: string;
  start_time: string;
  duration_minutes: number;
  participants: Array<{ name: string; role: string }>;
  agenda: AgendaItem[];
  status: "scheduled" | "in_progress" | "completed" | "cancelled";
}

export interface AgendaItem {
  topic: string;
  presenter: string;
  duration_minutes: number;
  notes?: string;
  decisions?: string[];
}

export interface MeetingMinutes {
  meeting_id: string;
  attendees: string[];
  key_decisions: string[];
  action_items: Array<{ description: string; assignee: string; due_date: string }>;
  next_meeting?: string;
}

export function createMeeting(params: Omit<Meeting, "id" | "status">): Meeting {
  return { ...params, id: `mtg-${Date.now()}`, status: "scheduled" };
}

export function generateMinutes(meeting: Meeting): MeetingMinutes {
  const decisions = meeting.agenda.flatMap(a => a.decisions ?? []);
  return {
    meeting_id: meeting.id,
    attendees: meeting.participants.map(p => p.name),
    key_decisions: decisions,
    action_items: [],
  };
}

export function checkConflict(meetings: Meeting[], newStart: string, durationMin: number): Meeting | null {
  const ns = new Date(newStart).getTime();
  const ne = ns + durationMin * 60000;
  for (const m of meetings) {
    if (m.status === "cancelled") continue;
    const ms = new Date(m.start_time).getTime();
    const me = ms + m.duration_minutes * 60000;
    if (ns < me && ne > ms) return m;
  }
  return null;
}
