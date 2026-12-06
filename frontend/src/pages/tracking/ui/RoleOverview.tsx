import { useState } from "react";
import { Icon } from "../../../shared/ui";
import { SwipeToConfirm } from "../../../shared/ui/SwipeToConfirm";
import type { Day, Occurrence, Request } from "../api/tracking-api";
import type { Run } from "./tracking-form";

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
          <h2>План лечения на сегодня</h2>
          <span className="todo-hero-count">
            {done} из {tasks.length} выполнено
          </span>
        </div>
        <div
          className="todo-ring"
          style={{
            background: `conic-gradient(#4c8b74 ${percent}%, #dbe6ec 0)`,
          }}
        >
          <strong>{percent}%</strong>
        </div>
      </section>
      <div className="todo-list">
        {!tasks.length && <p>На сегодня ничего не запланировано.</p>}
        {tasks.map((item) => (
          <button
            key={item.id}
            className={`todo-item ${item.completedAt ? "done" : ""}`}
            onClick={() => select(item.id)}
          >
            <time className="todo-time">{item.slot.time.slice(0, 5)}</time>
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
              <Icon name={item.completedAt ? "check" : "arrow"} />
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
  function summary(event: Occurrence, label: string) {
    return (
      <button className="drum-summary" onClick={openDay}>
        <span className="drum-summary-icon">
          <Icon name={event.completedAt ? "check" : "clock"} />
        </span>
        <span className="drum-summary-copy">
          <span className="drum-summary-label">{label}</span>
          <strong>{event.instruction.title}</strong>
        </span>
        <time>{event.slot.time.slice(0, 5)}</time>
      </button>
    );
  }
  return (
    <div className="patient-drum">
      {previous && summary(previous, "Уже отмечено")}
      {item ? (
        <section className="senior-card">
          <div className="drum-status">По расписанию</div>
          <div className="time-big">{item.slot.time.slice(0, 5)}</div>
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
          <Icon name="check" />
          <h2>
            {scheduled.length
              ? "План на сегодня выполнен"
              : "На сегодня ничего не запланировано"}
          </h2>
        </section>
      )}
      {pending[1] && summary(pending[1], "Затем по плану")}
    </div>
  );
}
