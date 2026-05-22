# Event Manager — TypeScript HW5

Веб-застосунок для керування подіями (meeting, task, reminder) з Advanced TypeScript.

## Структура

```
src/
├── models/       — BaseEvent, AppEvent, Create/Update типи
├── manager/      — EventManager + валідація
├── guards/       — type guards
├── utils/        — findById
├── errors/       — помилки
├── data/         — початкові події (10 шт.)
├── ui/           — веб-інтерфейс
└── main.ts       — точка входу
```

## Запуск

```bash
npm install
npm run dev
```

Відкрийте в браузері адресу з терміналу (зазвичай http://localhost:5173).

## Збірка

```bash
npm run build
npm run preview
```

## Можливості сайту

- Перегляд усіх подій та фільтрація за типом
- Фільтр «Відкриті задачі» (urgent/high, не виконані)
- Пошук за назвою, описом, id
- Статистика з `getGroupedByKind()`
- Додавання, редагування, видалення подій
- Toast-повідомлення про помилки валідації
