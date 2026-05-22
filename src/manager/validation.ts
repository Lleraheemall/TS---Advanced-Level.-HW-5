import type { CreateEventInput } from "../models";
import { InvalidEventDataError } from "../errors/event-errors";

function assertNonEmpty(value: string, field: string): void {
  if (!value.trim()) {
    throw new InvalidEventDataError(`${field} must not be empty.`, field);
  }
}

function assertPositiveNumber(value: number, field: string): void {
  if (value <= 0) {
    throw new InvalidEventDataError(
      `${field} must be a positive number.`,
      field
    );
  }
}

export function validateCreateInput(input: CreateEventInput): void {
  assertNonEmpty(input.title, "title");
  assertNonEmpty(input.description, "description");

  switch (input.type) {
    case "meeting":
      assertNonEmpty(input.location, "location");
      assertPositiveNumber(input.durationMinutes, "durationMinutes");
      if (input.participants.length === 0) {
        throw new InvalidEventDataError(
          "Meeting must have at least one participant.",
          "participants"
        );
      }
      break;
    case "task":
      assertNonEmpty(input.assignee, "assignee");
      if (input.dueDate.getTime() < Date.now()) {
        throw new InvalidEventDataError(
          "Task due date cannot be in the past.",
          "dueDate"
        );
      }
      break;
    case "reminder":
      if (input.remindAt.getTime() < Date.now()) {
        throw new InvalidEventDataError(
          "Reminder time cannot be in the past.",
          "remindAt"
        );
      }
      break;
  }
}
