export interface Email {
  id: string;
  from: string;
  to: string[];
  cc?: string[];
  subject: string;
  body: string;
  attachments: string[];
  timestamp: string;
  read: boolean;
  folder: "inbox" | "sent" | "drafts" | "trash";
  thread_id: string;
}

export interface EmailThread {
  id: string;
  subject: string;
  messages: Email[];
  participants: string[];
}

export function createEmail(params: Omit<Email, "id" | "read" | "folder" | "thread_id"> & { thread_id?: string }): Email {
  return {
    ...params,
    id: `email-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    read: false,
    folder: "inbox",
    thread_id: params.thread_id ?? `thread-${Date.now()}`,
  };
}

export function groupByThread(emails: Email[]): EmailThread[] {
  const map = new Map<string, Email[]>();
  for (const e of emails) {
    const list = map.get(e.thread_id) ?? [];
    list.push(e);
    map.set(e.thread_id, list);
  }
  return Array.from(map.entries()).map(([id, msgs]) => ({
    id,
    subject: msgs[0].subject,
    messages: msgs.sort((a, b) => a.timestamp.localeCompare(b.timestamp)),
    participants: [...new Set(msgs.flatMap(m => [m.from, ...m.to]))],
  }));
}

export function filterEmails(emails: Email[], query: { folder?: string; unread?: boolean; search?: string }): Email[] {
  return emails.filter(e => {
    if (query.folder && e.folder !== query.folder) return false;
    if (query.unread !== undefined && e.read === query.unread) return false;
    if (query.search) {
      const q = query.search.toLowerCase();
      return e.subject.toLowerCase().includes(q) || e.body.toLowerCase().includes(q) || e.from.toLowerCase().includes(q);
    }
    return true;
  });
}
