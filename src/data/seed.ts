import type { EventManager } from "../manager/event-manager";

const DAY_MS = 24 * 60 * 60 * 1000;

function daysFromNow(days: number): Date {
  return new Date(Date.now() + days * DAY_MS);
}

export function seedEvents(manager: EventManager): void {
  const items = [
    {
      type: "meeting" as const,
      title: "Sprint Planning",
      description: "Планування задач на наступний спринт",
      location: "Кімната A-101",
      participants: ["Аліса", "Боб", "Чарлі"],
      durationMinutes: 60,
      priority: "high" as const,
    },
    {
      type: "meeting" as const,
      title: "Design Review",
      description: "Огляд UI-макетів",
      location: "Online / Zoom",
      participants: ["Діана", "Єва"],
      durationMinutes: 45,
      priority: "medium" as const,
    },
    {
      type: "meeting" as const,
      title: "1-on-1 з менеджером",
      description: "Щотижневий синк",
      location: "Офіс 3F",
      participants: ["Френк"],
      durationMinutes: 30,
      priority: "low" as const,
    },
    {
      type: "task" as const,
      title: "Реалізувати EventManager",
      description: "Лабораторна TypeScript HW5",
      priority: "urgent" as const,
      dueDate: daysFromNow(3),
      completed: false,
      assignee: "Студент",
    },
    {
      type: "task" as const,
      title: "Написати тести",
      description: "Покрити type guards та CRUD",
      priority: "high" as const,
      dueDate: daysFromNow(5),
      completed: false,
      assignee: "QA",
    },
    {
      type: "task" as const,
      title: "Оновити README",
      description: "Додати скріншоти та інструкції",
      priority: "medium" as const,
      dueDate: daysFromNow(7),
      completed: true,
      assignee: "Docs",
    },
    {
      type: "task" as const,
      title: "Code review PR #42",
      description: "Перевірити generics",
      priority: "low" as const,
      dueDate: daysFromNow(2),
      completed: false,
      assignee: "Reviewer",
    },
    {
      type: "reminder" as const,
      title: "Daily stand-up",
      description: "Щоденний стендап о 10:00",
      remindAt: daysFromNow(1),
      channel: "push" as const,
      repeat: true,
    },
    {
      type: "reminder" as const,
      title: "Здати домашнє",
      description: "Завантажити на GitHub",
      remindAt: daysFromNow(6),
      channel: "email" as const,
      repeat: false,
    },
    {
      type: "reminder" as const,
      title: "Backup бази",
      description: "Нічна перевірка бекапу",
      remindAt: daysFromNow(0.5),
      channel: "sms" as const,
      repeat: true,
    },
  ];

  for (const item of items) {
    manager.add(item);
  }
}
