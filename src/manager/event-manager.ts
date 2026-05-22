import type {
  AppEvent,
  CreateEventInput,
  EventByKind,
  EventOfKind,
  EventsGroupedByKind,
  UpdateEventPayload,
} from "../models";
import { EventNotFoundError } from "../errors/event-errors";
import { findById } from "../utils/find-by-id";
import { isEventOfKind } from "../guards/event-guards";
import { validateCreateInput } from "./validation";

let idCounter = 0;

function generateId(): string {
  idCounter += 1;
  return `evt-${String(idCounter).padStart(4, "0")}`;
}

function buildEvent(input: CreateEventInput): AppEvent {
  const base = {
    id: generateId(),
    createdAt: new Date() as Readonly<Date>,
  };

  switch (input.type) {
    case "meeting":
      return { ...input, ...base };
    case "task":
      return { ...input, ...base };
    case "reminder":
      return { ...input, ...base };
  }
}

export class EventManager {
  private readonly events: AppEvent[] = [];

  add(input: CreateEventInput): AppEvent {
    validateCreateInput(input);
    const event = buildEvent(input);
    this.events.push(event);
    return event;
  }

  remove(id: string): AppEvent {
    const index = this.events.findIndex((e) => e.id === id);
    if (index === -1) {
      throw new EventNotFoundError(id, "delete");
    }
    const [removed] = this.events.splice(index, 1);
    return removed;
  }

  update(id: string, payload: UpdateEventPayload): AppEvent {
    const index = this.events.findIndex((e) => e.id === id);
    if (index === -1) {
      throw new EventNotFoundError(id, "update");
    }

    const current = this.events[index];
    const updated = { ...current, ...payload } as AppEvent;
    this.events[index] = updated;
    return updated;
  }

  getAll(): readonly AppEvent[] {
    return [...this.events];
  }

  getById(id: string): AppEvent | undefined {
    return findById(this.events, id);
  }

  /** Generic method: returns events of a specific kind with correct typing */
  getByType<K extends keyof EventByKind>(kind: K): readonly EventOfKind<K>[] {
    const guard = isEventOfKind(kind);
    return this.events.filter(guard) as EventOfKind<K>[];
  }

  filter(predicate: (event: AppEvent) => boolean): readonly AppEvent[] {
    return this.events.filter(predicate);
  }

  /** Mapped type: dictionary of events grouped by kind */
  getGroupedByKind(): EventsGroupedByKind {
    return {
      meeting: this.getByType("meeting"),
      task: this.getByType("task"),
      reminder: this.getByType("reminder"),
    };
  }

  get count(): number {
    return this.events.length;
  }
}
