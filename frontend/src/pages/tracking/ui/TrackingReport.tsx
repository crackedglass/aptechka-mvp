import { useState } from "react";
import { Heading } from "../../../shared/ui";
import { fmt } from "../../../shared/lib/calendar-date";
import {
  showTime,
  type Day,
  type Profile,
  type Request,
} from "../api/tracking-api";
import { useTrackingRead } from "../model/tracking-read";
import { ReadProblem } from "./tracking-form";

export function TrackingReport({
  profile,
  request,
  journal,
}: {
  profile: Profile;
  request: Request;
  journal: boolean;
}) {
  const [days, setDays] = useState(7);
  const report = useTrackingRead<Day[]>(
    request,
    `/tracking/patients/${profile.id}/report?days=${days}`,
    false,
  );
  const events = report.data?.flatMap((day) => day.occurrences);
  const completed =
    events?.filter((item) => item.status === "COMPLETED").length ?? 0;
  const cancelled =
    events?.filter((item) => item.status === "CANCELLED").length ?? 0;
  return (
    <>
      {!journal && <p className="doctor-kicker">ИНФОРМАЦИЯ ДЛЯ ВРАЧА</p>}
      <Heading
        title={journal ? "Журнал" : "История приёмов"}
        subtitle={profile.name}
      />
      <div className="segmented" aria-label="Период">
        {[1, 7, 30].map((period) => (
          <button
            key={period}
            aria-pressed={period === days}
            className={period === days ? "active" : ""}
            onClick={() => setDays(period)}
          >
            {period === 1 ? "Сегодня" : period + " дней"}
          </button>
        ))}
      </div>
      {events && !journal && (
        <div className="doctor-stats">
          <div className="stat-taken">
            <strong>{completed}</strong>
            <span>Выполнено</span>
          </div>
          <div>
            <strong>{events.length - completed - cancelled}</strong>
            <span>Без отметки</span>
          </div>
          <div>
            <strong>{cancelled}</strong>
            <span>Отменено</span>
          </div>
        </div>
      )}
      {report.error && (
        <ReadProblem error={report.error} retry={report.retry} />
      )}
      {!report.data && !report.error && <p role="status">Загружаем историю…</p>}
      {report.data?.map((day) => {
        const items = journal
          ? day.occurrences.filter((i) => i.reports.length)
          : day.occurrences;
        return (
          <section className="card" key={day.date}>
            <h3>{fmt(day.date)}</h3>
            {!items.length && <p>Нет данных</p>}
            {items.map((item) => (
              <article className="report-entry" key={item.id}>
                <strong>
                  {item.slot.time.slice(0, 5)} · {item.instruction.title}
                </strong>
                <p>
                  {item.instruction.kind === "MEDICATION"
                    ? `${item.instruction.dose} ${item.instruction.unit}`
                    : item.instruction.instructions}
                </p>
                <p>
                  {item.completedAt
                    ? "Выполнено · " + showTime(item.completedAt, profile.zone)
                    : item.status === "CANCELLED"
                      ? "Отменено"
                      : "Нет подтверждения"}
                </p>
                {item.reports.flat().map((rev) => (
                  <p key={rev.seq}>
                    {rev.authorName} ·{" "}
                    {rev.action === "RETRACT"
                      ? "Отозвано"
                      : rev.action === "CORRECT"
                        ? "Исправлено"
                        : "Отмечено"}{" "}
                    · {showTime(rev.recorded, profile.zone)} {rev.reason}
                  </p>
                ))}
              </article>
            ))}
          </section>
        );
      })}
    </>
  );
}
