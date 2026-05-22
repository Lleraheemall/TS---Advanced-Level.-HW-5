export class EventNotFoundError extends Error {
  constructor(
    public readonly eventId: string,
    operation: "update" | "delete"
  ) {
    super(`Event with id "${eventId}" not found during ${operation}.`);
    this.name = "EventNotFoundError";
  }
}

export class InvalidEventDataError extends Error {
  constructor(
    message: string,
    public readonly field?: string
  ) {
    super(message);
    this.name = "InvalidEventDataError";
  }
}
