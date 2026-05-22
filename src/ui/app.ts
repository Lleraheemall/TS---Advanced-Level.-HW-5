import { EventManager } from "../manager/event-manager";
import { seedEvents } from "../data/seed";
import type {
  AppEvent,
  CreateEventInput,
  EventKind,
  MeetingPriority,
  ReminderChannel,
  TaskPriority,
  UpdateEventPayload,
} from "../models";
import {
  isMeetingEvent,
  isReminderEvent,
  isTaskEvent,
} from "../guards/event-guards";
import {
  EventNotFoundError,
  InvalidEventDataError,
} from "../errors/event-errors";

type FilterKind = "all" | EventKind | "open-tasks";

const TYPE_LABELS: Record<EventKind, string> = {
  meeting: "Зустріч",
  task: "Задача",
  reminder: "Нагадування",
};

function formatDate(d: Date): string {
  return d.toLocaleString("uk-UA", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function toDatetimeLocal(d: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export class EventApp {
  private readonly manager = new EventManager();
  private filter: FilterKind = "all";
  private search = "";
  private editingId: string | null = null;

  constructor(private readonly root: HTMLElement) {
    seedEvents(this.manager);
    this.render();
  }

  private getFilteredEvents(): readonly AppEvent[] {
    const q = this.search.trim().toLowerCase();
    let list: readonly AppEvent[];

    switch (this.filter) {
      case "meeting":
        list = this.manager.getByType("meeting");
        break;
      case "task":
        list = this.manager.getByType("task");
        break;
      case "reminder":
        list = this.manager.getByType("reminder");
        break;
      case "open-tasks":
        list = this.manager
          .getByType("task")
          .filter(
            (t) =>
              !t.completed &&
              (t.priority === "urgent" || t.priority === "high")
          );
        break;
      default:
        list = this.manager.getAll();
    }

    if (!q) return list;
    return list.filter(
      (e) =>
        e.title.toLowerCase().includes(q) ||
        e.description.toLowerCase().includes(q) ||
        e.id.toLowerCase().includes(q)
    );
  }

  private showToast(message: string, type: "error" | "success"): void {
    const existing = document.querySelector(".toast");
    existing?.remove();

    const toast = document.createElement("div");
    toast.className = `toast ${type}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    setTimeout(() => toast.remove(), 4000);
  }

  private handleError(err: unknown): void {
    if (err instanceof EventNotFoundError || err instanceof InvalidEventDataError) {
      this.showToast(err.message, "error");
      return;
    }
    this.showToast("Невідома помилка", "error");
  }

  private renderEventDetails(event: AppEvent): string {
    if (isMeetingEvent(event)) {
      return `
        <div class="meta"><strong>Локація:</strong> ${event.location}</div>
        <div class="meta"><strong>Учасники:</strong> ${event.participants.join(", ")}</div>
        <div class="meta"><strong>Тривалість:</strong> ${event.durationMinutes} хв · ${event.priority}</div>
      `;
    }
    if (isTaskEvent(event)) {
      return `
        <div class="meta"><strong>Виконавець:</strong> ${event.assignee}</div>
        <div class="meta"><strong>Дедлайн:</strong> ${formatDate(event.dueDate)}</div>
        <div class="meta"><strong>Пріоритет:</strong> ${event.priority} · ${event.completed ? "✓ виконано" : "відкрита"}</div>
      `;
    }
    if (isReminderEvent(event)) {
      return `
        <div class="meta"><strong>Час:</strong> ${formatDate(event.remindAt)}</div>
        <div class="meta"><strong>Канал:</strong> ${event.channel} · ${event.repeat ? "повторюється" : "одноразово"}</div>
      `;
    }
    return "";
  }

  private render(): void {
    const grouped = this.manager.getGroupedByKind();
    const events = this.getFilteredEvents();
    const filterLabel =
      this.filter === "open-tasks"
        ? "відкриті urgent/high задачі (filter + getByType)"
        : this.filter === "all"
          ? "усі події"
          : `тип: ${TYPE_LABELS[this.filter as EventKind]}`;

    this.root.innerHTML = `
      <header class="header">
        <div>
          <h1>Event Manager</h1>
          <p>TypeScript HW5 · discriminated union · generics · type guards</p>
        </div>
        <button type="button" class="btn btn-primary" data-action="add">+ Нова подія</button>
      </header>

      <section class="stats">
        <div class="stat-card">
          <div class="value">${this.manager.count}</div>
          <div class="label">Всього</div>
        </div>
        <div class="stat-card meeting">
          <div class="value">${grouped.meeting.length}</div>
          <div class="label">Meetings</div>
        </div>
        <div class="stat-card task">
          <div class="value">${grouped.task.length}</div>
          <div class="label">Tasks</div>
        </div>
        <div class="stat-card reminder">
          <div class="value">${grouped.reminder.length}</div>
          <div class="label">Reminders</div>
        </div>
      </section>

      <div class="toolbar">
        <div class="tabs" role="tablist">
          ${(["all", "meeting", "task", "reminder", "open-tasks"] as const)
            .map(
              (f) => `
            <button type="button" class="tab ${this.filter === f ? "active" : ""}" data-filter="${f}">
              ${f === "all" ? "Усі" : f === "open-tasks" ? "Відкриті задачі" : TYPE_LABELS[f]}
            </button>`
            )
            .join("")}
        </div>
        <div class="search-wrap">
          <input type="search" placeholder="Пошук за назвою, описом, id…" value="${this.search}" data-search />
        </div>
      </div>

      <p class="filter-hint">Показано: <code>${events.length}</code> · ${filterLabel} · <code>getGroupedByKind()</code></p>

      <section class="events-grid">
        ${
          events.length === 0
            ? `<div class="empty">Подій не знайдено. Спробуйте інший фільтр або додайте нову.</div>`
            : events
                .map(
                  (e) => `
          <article class="event-card" data-id="${e.id}">
            <span class="badge ${e.type}">${TYPE_LABELS[e.type]}</span>
            <h3>${e.title}</h3>
            <p class="desc">${e.description}</p>
            ${this.renderEventDetails(e)}
            <div class="meta">${e.id} · ${formatDate(e.createdAt)}</div>
            <div class="actions">
              <button type="button" class="btn btn-ghost btn-sm" data-action="edit" data-id="${e.id}">Редагувати</button>
              <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${e.id}">Видалити</button>
            </div>
          </article>`
                )
                .join("")
        }
      </section>
    `;

    this.bindEvents();
  }

  private bindEvents(): void {
    this.root.querySelector('[data-action="add"]')?.addEventListener("click", () => {
      this.editingId = null;
      this.openModal();
    });

    this.root.querySelectorAll("[data-filter]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.filter = (btn as HTMLButtonElement).dataset.filter as FilterKind;
        this.render();
      });
    });

    const searchInput = this.root.querySelector("[data-search]") as HTMLInputElement;
    searchInput?.addEventListener("input", () => {
      this.search = searchInput.value;
      this.render();
      const el = this.root.querySelector("[data-search]") as HTMLInputElement;
      if (el) {
        el.focus();
        el.setSelectionRange(el.value.length, el.value.length);
      }
    });

    this.root.querySelectorAll('[data-action="edit"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = (btn as HTMLButtonElement).dataset.id;
        if (id) {
          this.editingId = id;
          this.openModal();
        }
      });
    });

    this.root.querySelectorAll('[data-action="delete"]').forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = (btn as HTMLButtonElement).dataset.id;
        if (!id) return;
        try {
          const removed = this.manager.remove(id);
          this.showToast(`Видалено: ${removed.title}`, "success");
          this.render();
        } catch (err) {
          this.handleError(err);
        }
      });
    });
  }

  private openModal(): void {
    const event = this.editingId
      ? this.manager.getById(this.editingId)
      : undefined;
    const isEdit = event !== undefined;
    const meeting = event && isMeetingEvent(event) ? event : null;
    const task = event && isTaskEvent(event) ? event : null;
    const reminder = event && isReminderEvent(event) ? event : null;

    const overlay = document.createElement("div");
    overlay.className = "modal-overlay";
    overlay.innerHTML = `
      <div class="modal" role="dialog">
        <h2>${isEdit ? "Редагувати подію" : "Нова подія"}</h2>
        <form id="event-form">
          ${!isEdit ? `
          <div class="form-group">
            <label>Тип події</label>
            <select name="type" required>
              <option value="meeting">Зустріч</option>
              <option value="task">Задача</option>
              <option value="reminder">Нагадування</option>
            </select>
          </div>` : ""}

          <div class="form-group">
            <label>Назва</label>
            <input name="title" required value="${event?.title ?? ""}" />
          </div>
          <div class="form-group">
            <label>Опис</label>
            <textarea name="description" required>${event?.description ?? ""}</textarea>
          </div>

          <div id="fields-meeting" class="type-fields ${!isEdit || event?.type === "meeting" ? "visible" : ""}">
            <div class="form-group">
              <label>Локація</label>
              <input name="location" value="${meeting?.location ?? ""}" />
            </div>
            <div class="form-group">
              <label>Учасники (через кому)</label>
              <input name="participants" value="${meeting ? meeting.participants.join(", ") : ""}" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Тривалість (хв)</label>
                <input type="number" name="durationMinutes" min="1" value="${meeting?.durationMinutes ?? 60}" />
              </div>
              <div class="form-group">
                <label>Пріоритет</label>
                <select name="meetingPriority">
                  <option value="low">low</option>
                  <option value="medium">medium</option>
                  <option value="high">high</option>
                </select>
              </div>
            </div>
          </div>

          <div id="fields-task" class="type-fields ${event?.type === "task" ? "visible" : ""}">
            <div class="form-group">
              <label>Виконавець</label>
              <input name="assignee" value="${task?.assignee ?? ""}" />
            </div>
            <div class="form-row">
              <div class="form-group">
                <label>Дедлайн</label>
                <input type="datetime-local" name="dueDate" value="${task ? toDatetimeLocal(task.dueDate) : ""}" />
              </div>
              <div class="form-group">
                <label>Пріоритет</label>
                <select name="taskPriority">
                  <option value="low">low</option>
                  <option value="medium">medium</option>
                  <option value="high">high</option>
                  <option value="urgent">urgent</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label><input type="checkbox" name="completed" ${task?.completed ? "checked" : ""} /> Виконано</label>
            </div>
          </div>

          <div id="fields-reminder" class="type-fields ${event?.type === "reminder" ? "visible" : ""}">
            <div class="form-row">
              <div class="form-group">
                <label>Час нагадування</label>
                <input type="datetime-local" name="remindAt" value="${reminder ? toDatetimeLocal(reminder.remindAt) : ""}" />
              </div>
              <div class="form-group">
                <label>Канал</label>
                <select name="channel">
                  <option value="email">email</option>
                  <option value="push">push</option>
                  <option value="sms">sms</option>
                </select>
              </div>
            </div>
            <div class="form-group">
              <label><input type="checkbox" name="repeat" ${reminder?.repeat ? "checked" : ""} /> Повторювати</label>
            </div>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-ghost" data-cancel>Скасувати</button>
            <button type="submit" class="btn btn-primary">${isEdit ? "Зберегти" : "Створити"}</button>
          </div>
        </form>
      </div>
    `;

    document.body.appendChild(overlay);

    const form = overlay.querySelector("#event-form") as HTMLFormElement;
    const typeSelect = form.querySelector('[name="type"]') as HTMLSelectElement | null;

    const syncTypeFields = (): void => {
      const t = (typeSelect?.value ?? event?.type ?? "meeting") as EventKind;
      overlay.querySelectorAll(".type-fields").forEach((el) => el.classList.remove("visible"));
      overlay.querySelector(`#fields-${t}`)?.classList.add("visible");
    };

    if (meeting) {
      (form.querySelector('[name="meetingPriority"]') as HTMLSelectElement).value =
        meeting.priority;
    }
    if (task) {
      (form.querySelector('[name="taskPriority"]') as HTMLSelectElement).value =
        task.priority;
    }
    if (reminder) {
      (form.querySelector('[name="channel"]') as HTMLSelectElement).value =
        reminder.channel;
    }
    if (typeSelect) {
      typeSelect.value = event?.type ?? "meeting";
      typeSelect.addEventListener("change", syncTypeFields);
      syncTypeFields();
    }

    if (!isEdit) {
      const future = toDatetimeLocal(new Date(Date.now() + 86400000));
      const dueInput = form.querySelector('[name="dueDate"]') as HTMLInputElement;
      const remindInput = form.querySelector('[name="remindAt"]') as HTMLInputElement;
      if (dueInput && !dueInput.value) dueInput.value = future;
      if (remindInput && !remindInput.value) remindInput.value = future;
    }

    overlay.querySelector("[data-cancel]")?.addEventListener("click", () => overlay.remove());
    overlay.addEventListener("click", (e) => {
      if (e.target === overlay) overlay.remove();
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      try {
        if (isEdit && this.editingId && event) {
          this.submitUpdate(form, this.editingId, event);
        } else {
          this.submitCreate(form);
        }
        overlay.remove();
        this.render();
        this.showToast(isEdit ? "Подію оновлено" : "Подію створено", "success");
      } catch (err) {
        this.handleError(err);
      }
    });
  }

  private submitCreate(form: HTMLFormElement): void {
    const fd = new FormData(form);
    const type = (fd.get("type") as EventKind) ?? "meeting";
    const title = String(fd.get("title") ?? "");
    const description = String(fd.get("description") ?? "");

    let input: CreateEventInput;

    switch (type) {
      case "meeting":
        input = {
          type: "meeting",
          title,
          description,
          location: String(fd.get("location") ?? ""),
          participants: String(fd.get("participants") ?? "")
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean),
          durationMinutes: Number(fd.get("durationMinutes")),
          priority: fd.get("meetingPriority") as MeetingPriority,
        };
        break;
      case "task":
        input = {
          type: "task",
          title,
          description,
          assignee: String(fd.get("assignee") ?? ""),
          dueDate: new Date(String(fd.get("dueDate"))),
          priority: fd.get("taskPriority") as TaskPriority,
          completed: fd.get("completed") === "on",
        };
        break;
      case "reminder":
        input = {
          type: "reminder",
          title,
          description,
          remindAt: new Date(String(fd.get("remindAt"))),
          channel: fd.get("channel") as ReminderChannel,
          repeat: fd.get("repeat") === "on",
        };
        break;
    }

    this.manager.add(input);
  }

  private submitUpdate(
    form: HTMLFormElement,
    id: string,
    current: AppEvent
  ): void {
    const fd = new FormData(form);
    const title = String(fd.get("title") ?? "");
    const description = String(fd.get("description") ?? "");

    let payload: UpdateEventPayload;

    if (isMeetingEvent(current)) {
      payload = {
        title,
        description,
        location: String(fd.get("location") ?? ""),
        participants: String(fd.get("participants") ?? "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
        durationMinutes: Number(fd.get("durationMinutes")),
        priority: fd.get("meetingPriority") as typeof current.priority,
      };
    } else if (isTaskEvent(current)) {
      payload = {
        title,
        description,
        assignee: String(fd.get("assignee") ?? ""),
        dueDate: new Date(String(fd.get("dueDate"))),
        priority: fd.get("taskPriority") as typeof current.priority,
        completed: fd.get("completed") === "on",
      };
    } else {
      payload = {
        title,
        description,
        remindAt: new Date(String(fd.get("remindAt"))),
        channel: fd.get("channel") as typeof current.channel,
        repeat: fd.get("repeat") === "on",
      };
    }

    this.manager.update(id, payload);
  }
}
