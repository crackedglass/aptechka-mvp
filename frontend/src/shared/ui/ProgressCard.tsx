import { fmt } from "../lib/calendar-date";
import { Icon } from "./components";

export function ProgressCard({
  day,
  total,
  completed,
  onOpen,
  remainingLabel,
}: {
  day: string;
  total: number;
  completed: number;
  onOpen: () => void;
  remainingLabel?: string;
}) {
  const remaining = total - completed;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  return (
    <button
      type="button"
      className="today-progress"
      onClick={onOpen}
      aria-label={`Открыть план лечения на сегодня. Выполнено ${completed} из ${total}`}
    >
      <span className="today-progress-heading">
        <span>
          <span className="today-progress-date">{fmt(day)}</span>
          <span className="today-progress-title">План лечения на сегодня</span>
        </span>
        <strong className="today-progress-percent">{percent}%</strong>
      </span>
      <span className="today-progress-count">
        Выполнено {completed} из {total}
      </span>
      <span
        className="today-progress-track"
        role="progressbar"
        aria-label="Выполнение плана лечения на сегодня"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={percent}
        aria-valuetext={`Выполнено ${completed} из ${total}`}
      >
        <span style={{ width: `${total ? (completed / total) * 100 : 0}%` }} />
      </span>
      <span className="today-progress-caption">
        {!total
          ? "На сегодня ничего не запланировано."
          : !remaining
            ? "План на сегодня выполнен."
            : (remainingLabel ?? `Осталось выполнить: ${remaining}.`)}
      </span>
      <span className="today-progress-link">
        Посмотреть план <Icon name="arrow" />
      </span>
    </button>
  );
}
