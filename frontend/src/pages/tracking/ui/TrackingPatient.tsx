import { CareChat, HouseholdStock } from "./Household";
import { TaskChecklist, PatientSchedule } from "./RoleOverview";
import { TrackingReport } from "./TrackingReport";
import { useCallback, useState, type FormEvent } from "react";
import { patientMonitoringEnabled } from "../../../shared/config/patient-monitoring";
import {
  Button,
  Empty,
  Field,
  FormField,
  SectionCard,
  Heading,
  Icon,
  Modal,
  ProgressCard,
} from "../../../shared/ui";
import { addDays, dateObj, fmt } from "../../../shared/lib/calendar-date";
import { fields, ReadProblem, type Run } from "./tracking-form";
import TrackingPlans from "./TrackingPlans";
import type { View } from "./TrackingApp";
import {
  ApiError,
  localInput,
  showTime,
  type Account,
  type Action,
  type Day,
  type Handler,
  type Notice,
  type Occurrence,
  type Plan,
  type Profile,
  type Request,
  type Revision,
} from "../api/tracking-api";
import { useTrackingRead } from "../model/tracking-read";
import "./care-screens.css";

const statuses = {
  PENDING: "Ожидается",
  OVERDUE: "Просрочено",
  COMPLETED: "Выполнено",
  CANCELLED: "Отменено",
};
const actions: Record<Action, string> = {
  CLAIM: "Взять в работу",
  RELEASE: "Освободить",
  TAKEOVER: "Перенять",
  REPORT: "Подтвердить выполнение",
  CORRECT: "Исправить время",
  RETRACT: "Отозвать отчёт",
  CANCEL: "Отменить событие",
  REOPEN: "Открыть снова",
};
type Refresh = () => Promise<void>;

export default function TrackingPatient({
  account,
  preview,
  demoCaregiverRun,
  profile,
  view,
  routeDate,
  eventId,
  onSelectCalendarDate,
  onOpenEvent,
  navigate,
  request,
  run,
  refreshProfiles,
}: {
  preview: boolean;
  demoCaregiverRun?: Run;
  account: Account;
  profile: Profile;
  view: View;
  routeDate: string;
  eventId: string | null;
  onSelectCalendarDate: (date: string) => void;
  onOpenEvent: (id: string, date: string) => void;
  navigate: (view: View, params?: Record<string, string>) => void;
  request: Request;
  run: Run;
  refreshProfiles: () => Promise<void>;
}) {
  const [taskId, setTaskId] = useState("");
  const closeTask = useCallback(() => setTaskId(""), []);
  const [section, setSection] = useState<"calendar" | "regular">("calendar");
  const [inviteToken, setInviteToken] = useState("");
  const root = `/tracking/patients/${profile.id}`;
  const manager = profile.role === "MANAGER";
  const regular = manager && view === "plan" && section === "regular";
  const calendar = view === "plan" && !regular;
  const dayDate = calendar || view === "event" ? routeDate : "";
  const day = useTrackingRead<Day>(
    request,
    ["home", "today", "plan", "event"].includes(view)
      ? `${root}/day${dayDate ? `?date=${encodeURIComponent(dayDate)}` : ""}`
      : null,
  );
  const plans = useTrackingRead<Plan[]>(
    request,
    regular || (manager && view === "courses") ? `${root}/plans` : null,
  );
  const notices = useTrackingRead<Notice[]>(
    request,
    manager && view === "inbox" ? `${root}/inbox` : null,
  );
  const claims = useTrackingRead<Occurrence[]>(
    request,
    manager && view === "profile" && profile.caregiver
      ? `${root}/claims`
      : null,
  );
  const invitations = useTrackingRead<
    import("../api/tracking-api").Invitation[]
  >(request, manager && view === "profile" ? `${root}/invitations` : null);
  const refresh = async () => {
    await Promise.all([
      day.refresh(),
      plans.refresh(),
      notices.refresh(),
      claims.refresh(),
      invitations.refresh(),
    ]);
  };
  const calendarDate = routeDate || day.data?.today || day.latestData?.today;

  function goTo(slot: { day: string }) {
    setSection("calendar");
    navigate("plan", { date: slot.day });
  }

  const scheduled = day.data?.occurrences.filter(
    (item) => item.status !== "CANCELLED",
  );
  const openedEvent =
    view === "event"
      ? day.data?.occurrences.find((item) => item.id === eventId)
      : undefined;

  return (
    <>
      {view === "home" && (
        <>
          {manager && patientMonitoringEnabled && (
            <button
              className="condition-card"
              onClick={() => navigate("devices")}
            >
              <span className="monitor-eyebrow">АКТУАЛЬНОЕ СОСТОЯНИЕ</span>
              <span className="condition-title">
                <Icon name="activity" />
                <strong>Мониторинг</strong>
                <Icon name="arrow" />
              </span>
              <span className="condition-summary">
                Устройства не подключены
              </span>
            </button>
          )}
          <ReadStatus read={day} label="Загружаем план на сегодня…" />
          {day.data &&
            scheduled &&
            (manager ? (
              <ProgressCard
                day={day.data.today}
                total={scheduled.length}
                completed={
                  scheduled.filter((i) => i.status === "COMPLETED").length
                }
                onOpen={() => navigate("today")}
              />
            ) : profile.role === "CAREGIVER" ? (
              <TaskChecklist day={day.data} select={setTaskId} />
            ) : (
              <PatientSchedule
                preview={preview}
                actor={account.id}
                day={day.data}
                root={root}
                request={request}
                run={run}
                refresh={refresh}
                openDay={() => navigate("today")}
              />
            ))}
          {manager && (
            <HouseholdStock
              {...{ profile, request, run }}
              open={() => navigate("stock")}
            />
          )}
          {profile.role === "PATIENT" && (
            <Button onClick={() => navigate("today")}>
              <Icon name="calendar" />
              Посмотреть план на сегодня
            </Button>
          )}
          {profile.role !== "CAREGIVER" && (
            <Button kind="soft" onClick={() => navigate("doctor")}>
              <Icon name="file" />
              Показать врачу
            </Button>
          )}
          {manager && (
            <div className="tracking-actions">
              <Button kind="soft" onClick={() => navigate("courses")}>
                <Icon name="clipboard" />
                Курсы лечения
              </Button>
              <Button kind="soft" onClick={() => navigate("history")}>
                <Icon name="clock" />
                Журнал
              </Button>
            </div>
          )}
        </>
      )}
      {view === "today" && (
        <>
          <ReadStatus read={day} label="Загружаем план на сегодня…" />
          {day.data && <TaskChecklist day={day.data} select={setTaskId} />}
        </>
      )}
      {(view === "today" || view === "home") &&
        taskId &&
        day.data?.occurrences
          .filter((item) => item.id === taskId)
          .map((item) => (
            <Modal key={item.id} title="Событие" onClose={closeTask}>
              <Task
                preview={preview}
                {...{ item, account, profile, request, root, run, refresh }}
              />
            </Modal>
          ))}
      {view === "stock" && <HouseholdStock {...{ profile, request, run }} />}
      {view === "chat" && (
        <CareChat
          preview={preview}
          demoCaregiverRun={demoCaregiverRun}
          {...{ account, profile, request, run }}
        />
      )}
      {(view === "doctor" || view === "history") && (
        <TrackingReport
          key={view}
          {...{ profile, request }}
          journal={view === "history"}
        />
      )}
      {view === "courses" && (
        <>
          <Heading title="Курсы лечения" subtitle={profile.name} />
          <ReadStatus read={plans} label="Загружаем курсы…" />
          {plans.data?.length === 0 && <Empty title="Курсов пока нет" />}
          {plans.data && plans.data.length > 0 && (
            <div className="card">
              {plans.data.map((plan) => (
                <section key={plan.plan} className="course-card">
                  <h2>{plan.instruction.title}</h2>
                  <p>
                    {fmt(plan.instruction.start)}
                    {plan.instruction.end && " — " + fmt(plan.instruction.end)}
                  </p>
                </section>
              ))}
            </div>
          )}
          <Button
            kind="soft"
            onClick={() => {
              setSection("regular");
              navigate("plan");
            }}
          >
            Открыть регулярные события
          </Button>
        </>
      )}
      {view === "devices" && (
        <>
          <Heading title="Мониторинг" subtitle={profile.name} />
          <SectionCard title="Подключённые устройства">
            <p>Для этого профиля нет подключённых устройств.</p>
          </SectionCard>
          <Button kind="soft" onClick={() => navigate("camera")}>
            <Icon name="camera" />
            Камера
          </Button>
        </>
      )}
      {view === "camera" && (
        <>
          <Heading title="Камера" subtitle={profile.name} />
          <SectionCard title="Камера не подключена">
            <p>Видеозапись недоступна.</p>
          </SectionCard>
        </>
      )}
      {view === "event" && (
        <>
          <ReadStatus read={day} label="Загружаем событие…" />
          {openedEvent ? (
            <Task
              key={openedEvent.id}
              item={openedEvent}
              standalone
              {...{ preview, account, profile, request, root, run, refresh }}
            />
          ) : (
            day.data && (
              <SectionCard title="Событие недоступно">
                <p>В календаре на {fmt(routeDate)} этого события больше нет.</p>
              </SectionCard>
            )
          )}
        </>
      )}
      {view === "plan" && (
        <>
          {manager && (
            <div
              className="segmented plan-sections"
              role="group"
              aria-label="Раздел плана лечения"
            >
              <button
                type="button"
                className={calendar ? "active" : ""}
                aria-pressed={calendar}
                onClick={() => setSection("calendar")}
              >
                Календарь
              </button>
              <button
                type="button"
                className={regular ? "active" : ""}
                aria-pressed={regular}
                onClick={() => setSection("regular")}
              >
                Регулярные события
              </button>
            </div>
          )}
          <ReadStatus read={day} label="Загружаем день…" />
          {calendar && calendarDate && (
            <TrackingCalendar
              date={calendarDate}
              zone={profile.zone}
              selectDate={onSelectCalendarDate}
            />
          )}
          {calendar &&
            day.data &&
            (day.data.occurrences.length ? (
              <div className="tracking-list">
                {day.data.occurrences.map((item) => (
                  <article className="card tracking-task" key={item.id}>
                    <OccurrenceHeading item={item} />
                    <div className="tracking-event-footer">
                      <OccurrenceStatus status={item.status} />
                      <Button
                        kind="white"
                        aria-label={`Открыть ${item.instruction.title}, ${item.slot.time.slice(0, 5)}`}
                        onClick={() => onOpenEvent(item.id, item.slot.day)}
                      >
                        Открыть <Icon name="arrow" />
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <SectionCard title="На этот день ничего не запланировано">
                {manager && (
                  <Button kind="soft" onClick={() => setSection("regular")}>
                    Перейти к регулярным событиям
                  </Button>
                )}
              </SectionCard>
            ))}
          {regular && (
            <>
              <ReadStatus read={plans} label="Загружаем регулярные события…" />
              {day.data && plans.data && (
                <>
                  <TrackingPlans
                    root={root}
                    today={day.data.today}
                    zone={profile.zone}
                    plans={plans.data}
                    request={request}
                    run={run}
                    refresh={refresh}
                  />
                </>
              )}
            </>
          )}
        </>
      )}
      {view === "profile" && (
        <div
          className={
            profile.role === "CAREGIVER"
              ? "user-profile user-profile-caregiver"
              : "user-profile"
          }
        >
          <Heading title="Профиль пользователя" />
          <section className="profile-card profile-identity">
            <span className="profile-portrait" aria-hidden="true">
              {(preview && profile.role === "PATIENT"
                ? profile.name
                : account.displayName
              ).slice(0, 1)}
            </span>
            <h2>
              {preview
                ? profile.role === "PATIENT"
                  ? profile.name
                  : "Просмотр экрана сиделки"
                : account.displayName}
            </h2>
            <span className="profile-role">
              {manager
                ? "Менеджер лечения"
                : profile.role === "PATIENT"
                  ? "Пациент"
                  : "Сиделка"}
            </span>
          </section>
          <SectionCard title="Профиль подопечного">
            {manager ? (
              <form
                className="tracking-form"
                onSubmit={(event) => {
                  const get = fields(event);
                  void run(async () => {
                    await request(root, "PUT", {
                      name: get("name"),
                      zone: get("zone"),
                    });
                    await refreshProfiles();
                    await refresh();
                  });
                }}
              >
                <Field
                  label="Имя подопечного"
                  name="name"
                  defaultValue={profile.name}
                  maxLength={100}
                />
                <Field
                  label="Часовой пояс IANA"
                  name="zone"
                  defaultValue={profile.zone}
                />
                <Button type="submit">Сохранить профиль</Button>
              </form>
            ) : (
              <p>
                {profile.name} · {profile.zone}
              </p>
            )}
            {manager && profile.caregiver && (
              <>
                <ReadStatus read={claims} label="Загружаем задачи помощника…" />
                {claims.data
                  ?.filter(
                    (claim) => claim.handler?.actor === profile.caregiver,
                  )
                  .map((claim) => (
                    <Button
                      kind="soft"
                      key={claim.id}
                      onClick={() => goTo(claim.slot)}
                    >
                      В работе · {claim.instruction.title} · {claim.slot.day}{" "}
                      {claim.slot.time}
                    </Button>
                  ))}
                <Button
                  kind="danger"
                  onClick={() =>
                    void run(async () => {
                      await request(`${root}/caregiver`, "DELETE");
                      await refreshProfiles();
                      await refresh();
                    })
                  }
                >
                  Отозвать доступ помощника
                </Button>
              </>
            )}
          </SectionCard>
          {manager && (
            <SectionCard title="Доступ к профилю">
              <p className="muted">
                Пригласите пациента или помощника по email. Ссылка действует 7
                дней.
              </p>
              <form
                className="tracking-form"
                onSubmit={(event) => {
                  const get = fields(event);
                  void run(async () => {
                    const result = await request<{ token: string }>(
                      `${root}/invitations`,
                      "POST",
                      { role: get("role"), email: get("email") },
                    );
                    setInviteToken(result.token);
                    await invitations.refresh();
                  });
                }}
              >
                <Field
                  label="Email"
                  name="email"
                  type="email"
                  maxLength={254}
                />
                <FormField label="Роль">
                  <select name="role" defaultValue="CAREGIVER">
                    <option value="CAREGIVER">Помощник</option>
                    <option value="PATIENT">Подопечный</option>
                  </select>
                </FormField>
                <Button type="submit">Создать приглашение</Button>
              </form>
              {inviteToken && (
                <div className="tracking-invite-token" role="status">
                  <strong>Токен для передачи приглашённому</strong>
                  <code>{inviteToken}</code>
                  <Button
                    kind="white"
                    onClick={() =>
                      void navigator.clipboard?.writeText(inviteToken)
                    }
                  >
                    <Icon name="copy" /> Скопировать токен
                  </Button>
                </div>
              )}
              <ReadStatus read={invitations} label="Загружаем приглашения…" />
              {invitations.data?.map((invitation) => (
                <p key={invitation.id} className="tracking-invitation">
                  {invitation.email} ·{" "}
                  {invitation.role === "CAREGIVER" ? "помощник" : "подопечный"}{" "}
                  ·{" "}
                  {invitation.state === "PENDING"
                    ? "ожидает принятия"
                    : invitation.state.toLowerCase()}
                </p>
              ))}
            </SectionCard>
          )}
        </div>
      )}
      {manager && view === "inbox" && (
        <>
          <Heading title="Уведомления" subtitle={profile.name} />
          <ReadStatus read={notices} label="Загружаем уведомления…" />
          {notices.data &&
            (notices.data.length === 0 ? (
              <Empty title="Уведомлений пока нет." />
            ) : (
              <ul className="care-notices">
                {notices.data.map((notice) => (
                  <li
                    key={notice.id}
                    className={
                      notice.read
                        ? "notification-card notification-read"
                        : "notification-card"
                    }
                  >
                    <span className="notification-card-icon">
                      <Icon name="bell" />
                    </span>
                    <div>
                      <h2>
                        {notice.kind === "PREVIOUS_DAY"
                          ? "Отчёт за прошлый день"
                          : "Последний отчёт отозван"}
                      </h2>
                      <p>
                        {notice.title} · {fmt(notice.slot.day)},{" "}
                        {notice.slot.time.slice(0, 5)}
                      </p>
                      <p>
                        <time dateTime={notice.recorded}>
                          {showTime(notice.recorded, profile.zone)}
                        </time>
                        {" · "}
                        {notice.read ? "Прочитано" : "Новое"}
                      </p>
                      <button
                        className="notification-action"
                        type="button"
                        onClick={() => goTo(notice.slot)}
                      >
                        Открыть день {notice.slot.day}
                        <Icon name="arrow" />
                      </button>
                      <button
                        className="notification-mark-read"
                        type="button"
                        onClick={() =>
                          void run(async () => {
                            await request(`${root}/inbox/${notice.id}`, "PUT", {
                              requestId: crypto.randomUUID(),
                              read: !notice.read,
                            });
                            await refresh();
                          })
                        }
                      >
                        <Icon name={notice.read ? "undo" : "check"} />
                        {notice.read
                          ? "Отметить непрочитанным"
                          : "Отметить прочитанным"}
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            ))}
        </>
      )}
    </>
  );
}

function ReadStatus({
  read,
  label,
}: {
  read: { data?: unknown; error?: string; retry: () => void };
  label: string;
}) {
  if (read.error) return <ReadProblem error={read.error} retry={read.retry} />;
  return read.data === undefined ? <p role="status">{label}</p> : null;
}

function TrackingCalendar({
  date,
  zone,
  selectDate,
}: {
  date: string;
  zone: string;
  selectDate: (date: string) => void;
}) {
  const start = addDays(date, -((dateObj(date).getDay() + 6) % 7));
  return (
    <>
      <div className="tracking-date">
        <Field
          label={`Дата · ${zone}`}
          name="calendar-date"
          type="date"
          required={false}
          value={date}
          onChange={(event) => selectDate(event.target.value)}
        />
        <Button kind="soft" onClick={() => selectDate("")}>
          Сегодня
        </Button>
      </div>
      <div className="day-wrap" role="group" aria-label="Неделя">
        <button
          type="button"
          className="day-nav"
          aria-label="Предыдущая неделя"
          onClick={() => selectDate(addDays(date, -7))}
        >
          ‹
        </button>
        {Array.from({ length: 7 }, (_, index) => {
          const value = addDays(start, index);
          const day = dateObj(value);
          return (
            <button
              key={value}
              type="button"
              className={`day${value === date ? " active" : ""}`}
              aria-pressed={value === date}
              aria-label={fmt(value)}
              onClick={() => selectDate(value)}
            >
              <span>{day.toLocaleDateString("ru", { weekday: "short" })}</span>
              <b>{day.getDate()}</b>
            </button>
          );
        })}
        <button
          type="button"
          className="day-nav"
          aria-label="Следующая неделя"
          onClick={() => selectDate(addDays(date, 7))}
        >
          ›
        </button>
      </div>
    </>
  );
}

function OccurrenceHeading({
  item,
  standalone = false,
}: {
  item: Occurrence;
  standalone?: boolean;
}) {
  const Title = standalone ? "h1" : "h3";
  return (
    <div className="tracking-task-head">
      <span className="tracking-task-icon">
        <Icon
          name={item.instruction.kind === "MEDICATION" ? "pill" : "activity"}
        />
      </span>
      <div>
        <p>
          <time dateTime={item.slot.scheduled}>
            {standalone && `${fmt(item.slot.day)}, `}
            {item.slot.time.slice(0, 5)}
          </time>
          {" · "}
          {item.instruction.kind === "MEDICATION" ? "Лекарство" : "Процедура"}
        </p>
        <Title>{item.instruction.title}</Title>
      </div>
    </div>
  );
}

function OccurrenceStatus({ status }: { status: Occurrence["status"] }) {
  return (
    <strong className="tracking-status" data-status={status}>
      {statuses[status]}
    </strong>
  );
}

function Task({
  preview,
  item,
  standalone,
  account,
  profile,
  request,
  root,
  run,
  refresh,
}: {
  preview: boolean;
  item: Occurrence;
  standalone?: boolean;
  account: Account;
  profile: Profile;
  request: Request;
  root: string;
  run: Run;
  refresh: Refresh;
}) {
  const [selection, setSelection] = useState<{
    action: Action;
    handler: Handler | null;
    latest: Revision | undefined;
  }>();
  const action = selection?.action;
  const [acknowledged, setAcknowledged] = useState<number>();
  const own = item.reports.find((lineage) => lineage[0].author === account.id);
  const latest = own?.[own.length - 1];
  const handler = item.handler;
  const open = item.status !== "CANCELLED";
  const incomplete = open && item.status !== "COMPLETED";
  const manager = profile.role === "MANAGER";
  const time = (value: string) => showTime(value, profile.zone);

  function send(next: Action, details = {}) {
    void run(async () => {
      try {
        await request(`${root}/occurrences`, "POST", {
          requestId: crypto.randomUUID(),
          day: item.slot.day,
          occurrence: item.id,
          action: next,
          ...details,
        });
        setSelection(undefined);
        setAcknowledged(undefined);
      } catch (failure) {
        if (failure instanceof ApiError && failure.status === 409) {
          setAcknowledged(undefined);
          await refresh();
        }
        throw failure;
      }
      await refresh();
    });
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    const get = fields(event);
    if (!action) return;
    send(action, {
      actual: get("actual") ? new Date(get("actual")).toISOString() : null,
      reason: get("reason") || null,
      expectedHandler: selection?.handler,
      acknowledgment:
        action === "REPORT" && item.completedAt ? acknowledged : undefined,
      author:
        action === "CORRECT" || action === "RETRACT"
          ? selection?.latest?.author
          : undefined,
      reportRevision: selection?.latest?.seq,
    });
  }

  function choose(next: Action) {
    setSelection({ action: next, handler, latest });
    setAcknowledged(undefined);
  }

  function history(revision: Revision) {
    const label =
      revision.action === "RETRACT"
        ? "Отозван"
        : revision.action === "CORRECT"
          ? "Исправлен"
          : "Записан";
    return (
      <li key={revision.seq}>
        {label} {time(revision.recorded)}
        {revision.actual && <> · Выполнено {time(revision.actual)}</>}
        {revision.reason && <> · {revision.reason}</>}
      </li>
    );
  }

  return (
    <article className="card tracking-task">
      <OccurrenceHeading item={item} standalone={standalone} />
      {(item.zone !== profile.zone ||
        showTime(item.slot.scheduled, item.zone).slice(-5) !==
          item.slot.time.slice(0, 5)) && (
        <p>
          Запланировано {showTime(item.slot.scheduled, item.zone)} ({item.zone})
        </p>
      )}
      <p>
        {item.instruction.kind === "MEDICATION"
          ? `Полная доза ${item.instruction.dose} ${item.instruction.unit}`
          : item.instruction.instructions}
      </p>
      <p>
        <OccurrenceStatus status={item.status} />
        {item.completedAt && (
          <> · Уже отмечено выполненным {time(item.completedAt)}</>
        )}
        {handler && (
          <>
            {" "}
            · В работе у {handler.name} с {time(handler.since)}
          </>
        )}
      </p>
      {!preview && (
        <div className="tracking-actions">
          {incomplete && !handler && (
            <Button kind="soft" onClick={() => send("CLAIM")}>
              {actions.CLAIM}
            </Button>
          )}
          {handler?.actor === account.id && (
            <Button
              kind="soft"
              onClick={() => send("RELEASE", { expectedHandler: handler })}
            >
              {actions.RELEASE}
            </Button>
          )}
          {incomplete && handler && handler.actor !== account.id && (
            <Button kind="soft" onClick={() => choose("TAKEOVER")}>
              {actions.TAKEOVER}
            </Button>
          )}
          {open && !own && (
            <Button kind="primary" onClick={() => choose("REPORT")}>
              {actions.REPORT}
            </Button>
          )}
          {latest && latest.action !== "RETRACT" && (
            <>
              <Button kind="soft" onClick={() => choose("CORRECT")}>
                {actions.CORRECT}
              </Button>
              <Button kind="danger" onClick={() => choose("RETRACT")}>
                {actions.RETRACT}
              </Button>
            </>
          )}
          {manager && incomplete && !handler && !item.reports.length && (
            <Button kind="danger" onClick={() => choose("CANCEL")}>
              {actions.CANCEL}
            </Button>
          )}
          {manager && !open && (
            <Button kind="soft" onClick={() => send("REOPEN")}>
              {actions.REOPEN}
            </Button>
          )}
        </div>
      )}
      {action && (
        <form className="tracking-form" key={action} onSubmit={submit}>
          <h4>{actions[action]}</h4>
          {action === "TAKEOVER" && selection?.handler && (
            <p>Текущий исполнитель при выборе · {selection.handler.name}</p>
          )}
          {(action === "REPORT" || action === "CORRECT") && (
            <Field
              label="Фактическое время (часовой пояс устройства)"
              name="actual"
              type="datetime-local"
              required
              max={localInput()}
              defaultValue={localInput(
                action === "CORRECT" && selection?.latest?.actual
                  ? new Date(selection.latest.actual)
                  : new Date(),
              )}
            />
          )}
          {(action === "CORRECT" ||
            action === "RETRACT" ||
            action === "TAKEOVER") && (
            <FormField label="Причина">
              <textarea name="reason" required maxLength={1000} />
            </FormField>
          )}
          {action === "REPORT" && item.completedAt && (
            <label>
              <input
                type="checkbox"
                checked={acknowledged === item.completionRevision}
                onChange={(event) =>
                  setAcknowledged(
                    event.target.checked ? item.completionRevision : undefined,
                  )
                }
              />
              Уже отмечено выполненным {time(item.completedAt)}. Подтверждаю то
              же действие.
            </label>
          )}
          <div className="tracking-actions">
            <Button
              type="submit"
              disabled={
                action === "REPORT" &&
                !!item.completedAt &&
                acknowledged !== item.completionRevision
              }
            >
              Сохранить
            </Button>
            <Button kind="soft" onClick={() => setSelection(undefined)}>
              Закрыть
            </Button>
          </div>
        </form>
      )}
      {item.reports.length > 0 && (
        <details>
          <summary>История отчётов</summary>
          {item.reports.map((lineage) => (
            <div key={lineage[0].seq}>
              <h4>
                {lineage[0].author === account.id
                  ? "Ваш отчёт"
                  : lineage[0].authorName}
              </h4>
              <ol>{lineage.map(history)}</ol>
            </div>
          ))}
        </details>
      )}
    </article>
  );
}
