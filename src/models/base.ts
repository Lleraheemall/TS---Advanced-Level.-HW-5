/** Discriminator values for all supported event kinds */
export type EventKind = "meeting" | "task" | "reminder";

/** Shared fields for every event in the system */
export interface BaseEvent {
  readonly id: string;
  readonly type: EventKind;
  readonly title: string;
  readonly description: string;
  readonly createdAt: Readonly<Date>;
}
