import { useState, type CSSProperties } from "react";
import { Empty, Icon, SwipeToConfirm } from "../../../shared/ui";
import type { Day, Occurrence, Request } from "../api/tracking-api";
import type { Run } from "./tracking-form";
import "./role-screens.css";

function description(item: Occurrence) {
  return item.instruction.kind === "MEDICATION"
    ? `${item.instruction.dose} ${item.instruction.unit}`
    : item.instruction.instructions;
}

export function TaskChecklist({
  day,
  select,
}: {
  day: Day;
  select: (id: string) => void;
}) {
  const tasks = day.occurrences.filter((item) => item.status !== "CANCELLED");
  const done = tasks.filter((item) => item.status === "COMPLETED").length;
  const percent = tasks.length ? Math.round((100 * done) / tasks.length) : 0;
  return (
    <>
      <section className="todo-hero">
        <div className="todo-hero-copy">
          <h1>План лечения на сегодня</h1>
          <span className="todo-hero-count">
            {done} из {tasks.length} выполнено
          </span>
        </div>
        <div
          className="todo-ring"
          style={{ "--day-progress": `${percent}%` } as CSSProperties}
          role="progressbar"
          aria-label="Выполнение плана лечения на сегодня"
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <strong>{percent}%</strong>
        </div>
      </section>
      <div className="todo-list">
        {!tasks.length && <Empty title="На сегодня ничего не запланировано." />}
        {tasks.map((item) => (
          <button
            type="button"
            key={item.id}
            className={`todo-item ${item.completedAt ? "done" : item.status === "OVERDUE" ? "missed" : ""}`}
            onClick={() => select(item.id)}
          >
            <time className="todo-time" dateTime={item.slot.scheduled}>
              {item.slot.time.slice(0, 5)}
            </time>
            <span className="todo-icon">
              <Icon
                name={
                  item.instruction.kind === "MEDICATION" ? "pill" : "activity"
                }
              />
            </span>
            <span className="todo-copy">
              <strong>{item.instruction.title}</strong>
              <small>{description(item)}</small>
            </span>
            <span className="todo-status">
              {item.completedAt ? (
                <span
                  className="todo-check on"
                  role="img"
                  aria-label="Выполнено"
                >
                  <Icon name="check" />
                </span>
              ) : item.status === "OVERDUE" ? (
                <span className="todo-flag">Просрочено</span>
              ) : (
                <Icon name="arrow" />
              )}
            </span>
          </button>
        ))}
      </div>
    </>
  );
}

export function PatientSchedule({
  preview,
  actor,
  day,
  root,
  request,
  run,
  refresh,
  openDay,
}: {
  actor: string;
  preview: boolean;
  day: Day;
  root: string;
  request: Request;
  run: Run;
  refresh: () => Promise<void>;
  openDay: () => void;
}) {
  const scheduled = day.occurrences.filter(
    (item) => item.status !== "CANCELLED",
  );
  const pending = scheduled.filter((item) => item.status !== "COMPLETED");
  const item = pending[0];
  const previous = scheduled.filter((item) => item.completedAt).at(-1);
  const [attempt, setAttempt] = useState(0);
  function summary(event: Occurrence, slot: "previous" | "next") {
    return (
      <button
        type="button"
        className={`drum-summary drum-${slot}`}
        onClick={openDay}
      >
        <span className="drum-summary-icon">
          <Icon name={event.completedAt ? "check" : "clock"} />
        </span>
        <span className="drum-summary-copy">
          <span className="drum-summary-label">
            {slot === "previous" ? "Уже отмечено" : "Затем по плану"}
          </span>
          <strong>{event.instruction.title}</strong>
        </span>
        <time dateTime={event.slot.scheduled}>
          {event.slot.time.slice(0, 5)}
        </time>
      </button>
    );
  }
  return (
    <div className="patient-drum">
      {previous && summary(previous, "previous")}
      {item ? (
        <section className="senior-card">
          <div className="drum-status">
            <Icon name="clock" /> По расписанию
          </div>
          <time className="time-big" dateTime={item.slot.scheduled}>
            {item.slot.time.slice(0, 5)}
          </time>
          <div className="med-icon">
            <Icon
              name={
                item.instruction.kind === "MEDICATION" ? "pill" : "activity"
              }
            />
          </div>
          <h2>{item.instruction.title}</h2>
          <p className="drum-med-dose">{description(item)}</p>
          <div className="drum-active-window">
            <SwipeToConfirm
              key={item.id + ":" + attempt}
              completed={false}
              disabled={
                preview ||
                item.status === "PENDING" ||
                item.reports.some((line) => line[0]?.author === actor)
              }
              disabledHint={preview ? "Только просмотр" : "Отметка недоступна"}
              label="Отметить выполнение"
              hint="Проведите вправо после выполнения"
              ariaLabel="Подтвердить выполнение"
              onComplete={() =>
                void run(async () => {
                  try {
                    await request(root + "/occurrences", "POST", {
                      requestId: crypto.randomUUID(),
                      day: day.date,
                      occurrence: item.id,
                      action: "REPORT",
                      actual: new Date().toISOString(),
                    });
                  } finally {
                    await refresh();
                    setAttempt((value) => value + 1);
                  }
                })
              }
            />
          </div>
        </section>
      ) : (
        <section className="drum-finished">
          <span className="drum-finished-icon">
            <Icon name={scheduled.length ? "check" : "calendar"} />
          </span>
          <h2>
            {scheduled.length
              ? "План на сегодня выполнен"
              : "На сегодня ничего не запланировано"}
          </h2>
        </section>
      )}
      {pending[1] && summary(pending[1], "next")}
    </div>
  );
}
