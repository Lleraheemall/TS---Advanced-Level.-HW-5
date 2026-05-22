import type {
  AppEvent,
  MeetingEvent,
  ReminderEvent,
  TaskEvent,
  EventByKind,
} from "../models";

export function isMeetingEvent(event: AppEvent): event is MeetingEvent {
  return event.type === "meeting";
}

export function isTaskEvent(event: AppEvent): event is TaskEvent {
  return event.type === "task";
}

export function isReminderEvent(event: AppEvent): event is ReminderEvent {
  return event.type === "reminder";
}

/** Generic type guard constrained by event kind */
export function isEventOfKind<K extends keyof EventByKind>(
  kind: K
): (event: AppEvent) => event is EventByKind[K] {
  return (event: AppEvent): event is EventByKind[K] => event.type === kind;
}
