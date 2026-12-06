import { useState } from "react";
import { Heading, Icon } from "../../../shared/ui";
import { fmt } from "../../../shared/lib/calendar-date";
import {
  showTime,
  type Day,
  type Occurrence,
  type Profile,
  type Request,
} from "../api/tracking-api";
import { useTrackingRead } from "../model/tracking-read";
import { ReadProblem } from "./tracking-form";
import "./treatment.css";

function ReportEntry({ item, zone }: { item: Occurrence; zone: string }) {
  const status = item.completedAt
    ? {
        tone: "taken",
        icon: "check",
        label: "Выполнено · " + showTime(item.completedAt, zone),
      }
    : item.status === "CANCELLED"
      ? { tone: "cancelled", icon: "stop", label: "Отменено" }
      : { tone: "waiting", icon: "clock", label: "Нет подтверждения" };
  return (
    <article className={`doctor-dose doctor-dose-${status.tone}`}>
      <time dateTime={item.slot.time}>{item.slot.time.slice(0, 5)}</time>
      <span className="doctor-dose-dot">
        <Icon name={status.icon} />
      </span>
      <div className="doctor-dose-copy">
        <div className="doctor-dose-title">
          <strong>{item.instruction.title}</strong>
        </div>
        <p>
          {item.instruction.kind === "MEDICATION"
            ? `${item.instruction.dose} ${item.instruction.unit}`
            : item.instruction.instructions}
        </p>
        <span className={`doctor-status doctor-status-${status.tone}`}>
          {status.label}
        </span>
        {item.reports.flat().map((rev) => (
          <p className="doctor-dose-source" key={rev.seq}>
            {rev.authorName} ·{" "}
            {rev.action === "RETRACT"
              ? "Отозвано"
              : rev.action === "CORRECT"
                ? "Исправлено"
                : "Отмечено"}{" "}
            · {showTime(rev.recorded, zone)} {rev.reason}
          </p>
        ))}
      </div>
    </article>
  );
}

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
    <div className="tracking-report stack">
      <div>
        {!journal && <p className="doctor-kicker">ИНФОРМАЦИЯ ДЛЯ ВРАЧА</p>}
        <Heading
          title={journal ? "Журнал" : "История приёмов"}
          subtitle={profile.name}
        />
      </div>
      <div className="segmented" role="group" aria-label="Период">
        {[1, 7, 30].map((period) => (
          <button
            type="button"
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
          <section key={day.date}>
            <div className="doctor-day-heading">
              <h2>
                <time dateTime={day.date}>{fmt(day.date)}</time>
              </h2>
            </div>
            <div className="doctor-day-card">
              {!items.length && <p className="report-empty-day">Нет данных</p>}
              {items.map((item) => (
                <ReportEntry key={item.id} item={item} zone={profile.zone} />
              ))}
            </div>
          </section>
        );
      })}
    </div>
  );
}
