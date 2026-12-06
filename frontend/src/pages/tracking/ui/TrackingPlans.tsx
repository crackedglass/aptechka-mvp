import { BackButton, Button, Icon, Modal } from "../../../shared/ui";
import { fmt } from "../../../shared/lib/calendar-date";
import { MedicationPlanIntake } from "./MedicationPlanIntake";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { fields, type Run } from "./tracking-form";
import {
  ApiError,
  localInput,
  showTime,
  type Instruction,
  type Plan,
  type Preview,
  type Request,
} from "../api/tracking-api";

const week = [
  ["MONDAY", "Пн"],
  ["TUESDAY", "Вт"],
  ["WEDNESDAY", "Ср"],
  ["THURSDAY", "Чт"],
  ["FRIDAY", "Пт"],
  ["SATURDAY", "Сб"],
  ["SUNDAY", "Вс"],
];

export default function TrackingPlans({
  root,
  today,
  zone,
  plans,
  request,
  run,
  refresh,
}: {
  root: string;
  today: string;
  zone: string;
  plans: Plan[];
  request: Request;
  run: Run;
  refresh: () => Promise<void>;
}) {
  const [adding, setAdding] = useState<"choose" | "catalog" | null>(null);
  const closeAdd = useCallback(() => setAdding(null), []);
  const [editing, setEditing] = useState<Plan | "new" | null>(null);
  const [preview, setPreview] = useState<{
    planId: string;
    title: string;
    view: Preview;
    draft: Instruction | null;
    stop: boolean;
  }>();
  const confirmationRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (preview) confirmationRef.current?.focus();
  }, [preview]);
  const [kind, setKind] = useState<Instruction["kind"]>("MEDICATION");
  const [repeating, setRepeating] = useState(false);
  const original =
    editing && editing !== "new" ? editing.instruction : undefined;

  function edit(plan: Plan | "new") {
    const initial = plan === "new" ? undefined : plan.instruction;
    setKind(initial?.kind ?? "MEDICATION");
    setRepeating(Boolean(initial?.weekdays.length));
    setPreview(undefined);
    setEditing(plan);
  }

  async function previewChange(
    plan: Plan,
    effective: string,
    draft: Instruction | null,
    stop: boolean,
  ) {
    setPreview(undefined);
    const view = await request<Preview>(
      `${root}/plans/${plan.plan}/preview?effective=${encodeURIComponent(effective)}`,
    );
    if (view.version !== plan.version) {
      setEditing(null);
      await refresh();
      throw new Error("План изменился. Откройте его снова.");
    }
    setPreview({
      planId: plan.plan,
      title: plan.instruction.title,
      view,
      draft,
      stop,
    });
  }

  function submit(event: FormEvent<HTMLFormElement>, stop: boolean) {
    const get = fields(event);
    const draft: Instruction | null = stop
      ? null
      : {
          kind,
          title: get("title"),
          dose: kind === "MEDICATION" ? Number(get("dose")) : null,
          unit: kind === "MEDICATION" ? get("unit") : null,
          instructions: kind === "PROCEDURE" ? get("instructions") : null,
          start: get("start"),
          end: repeating ? get("end") || null : null,
          weekdays: repeating
            ? week.filter(([day]) => get(day)).map(([day]) => day)
            : [],
          times: get("times")
            .split(",")
            .map((time) => time.trim()),
        };
    const effective = get("effective");
    void run(async () => {
      if (repeating && draft && !draft.weekdays.length)
        throw new Error("Выберите хотя бы один день недели");
      if (editing === "new") {
        await request(`${root}/plans`, "POST", {
          requestId: crypto.randomUUID(),
          instruction: draft,
        });
        setEditing(null);
        await refresh();
      } else if (editing) {
        if (!effective) throw new Error("Укажите время применения");
        await previewChange(
          editing,
          new Date(effective).toISOString(),
          draft,
          stop,
        );
      }
    });
  }

  function save() {
    if (!preview) return;
    void run(async () => {
      try {
        await request(`${root}/plans`, "POST", {
          requestId: crypto.randomUUID(),
          plan: preview.planId,
          version: preview.view.version,
          effective: preview.view.effective,
          instruction: preview.draft,
          stop: preview.stop,
        });
      } catch (error) {
        if (!editing && error instanceof ApiError && error.status === 409) {
          setPreview(undefined);
          await refresh();
        }
        throw error;
      }
      setPreview(undefined);
      setEditing(null);
      await refresh();
    });
  }

  const confirmation = preview && (
    <section
      className="tracking-preview"
      ref={confirmationRef}
      tabIndex={-1}
      aria-labelledby="plan-confirmation"
    >
      <h3 id="plan-confirmation">
        {preview.stop ? `Удалить «${preview.title}»?` : "Изменение плана"}
      </h3>
      <p>
        Действует с {showTime(preview.view.effective, zone)} ({zone}).
      </p>
      {preview.stop && (
        <p>
          Будущие повторения прекратятся. История и события в работе сохранятся.
        </p>
      )}
      {preview.view.claimed.map((item) => (
        <p key={item.id}>
          В работе · {item.slot.day} {item.slot.time} · {item.handler?.name}
        </p>
      ))}
      {preview.view.reported.map((item) => (
        <p key={item.id}>
          Отчёт сохранится · {item.slot.day} {item.slot.time}
        </p>
      ))}
      <div className="tracking-actions">
        <Button kind={preview.stop ? "danger" : "primary"} onClick={save}>
          {preview.stop ? "Подтвердить удаление" : "Подтвердить изменение"}
        </Button>
        <Button kind="white" onClick={() => setPreview(undefined)}>
          Отмена
        </Button>
      </div>
    </section>
  );

  return (
    <div className="regular-plan stack">
      {!editing && (
        <>
          <div className="page-actions">
            <button
              className="icon-btn"
              type="button"
              aria-label="Добавить событие"
              onClick={() => {
                setPreview(undefined);
                setAdding("choose");
              }}
            >
              <Icon name="plus" />
            </button>
          </div>
          {(["MEDICATION", "PROCEDURE"] as const).map((type) => {
            const rows = plans.filter((plan) => plan.instruction.kind === type);
            return (
              <section key={type}>
                <h2>
                  <Icon name={type === "MEDICATION" ? "pill" : "activity"} />
                  {type === "MEDICATION" ? "Приёмы лекарств" : "Процедуры"}
                </h2>
                <div className="stack space regular-event-list">
                  {!rows.length && <p>Пока нет назначений.</p>}
                  {rows.map((plan) => (
                    <article
                      className="card regular-event-card"
                      key={plan.plan}
                    >
                      <button
                        className="regular-event-summary"
                        type="button"
                        onClick={() => edit(plan)}
                      >
                        <strong>{plan.instruction.title}</strong>
                        <span>
                          {fmt(plan.instruction.start)}
                          {plan.instruction.end &&
                            " — " + fmt(plan.instruction.end)}
                        </span>
                      </button>
                      <button
                        className="icon-btn regular-event-delete"
                        type="button"
                        aria-label={`Удалить ${plan.instruction.title}`}
                        aria-expanded={preview?.planId === plan.plan}
                        onClick={() => {
                          if (preview?.planId === plan.plan) {
                            setPreview(undefined);
                          } else {
                            void run(() =>
                              previewChange(
                                plan,
                                new Date().toISOString(),
                                null,
                                true,
                              ),
                            );
                          }
                        }}
                      >
                        <Icon name="trash" />
                      </button>
                      {preview?.planId === plan.plan && confirmation}
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </>
      )}
      {adding && (
        <Modal title="Добавить событие" bottomSheet onClose={closeAdd}>
          {adding === "choose" ? (
            <div className="stack">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => {
                  setAdding(null);
                  edit("new");
                }}
              >
                Вручную
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => setAdding("catalog")}
              >
                Лекарства из каталога
              </button>
            </div>
          ) : (
            <MedicationPlanIntake {...{ today, root, request, run, refresh }} />
          )}
        </Modal>
      )}
      {editing && (
        <form
          key={editing === "new" ? editing : editing.plan}
          className="tracking-form"
          onChange={() => setPreview(undefined)}
          onSubmit={(event) =>
            submit(
              event,
              (event.nativeEvent as SubmitEvent).submitter?.getAttribute(
                "value",
              ) === "stop",
            )
          }
        >
          <BackButton
            onClick={() => {
              setEditing(null);
              setPreview(undefined);
            }}
          />
          <h2>
            {editing === "new" ? "Добавить событие" : "Редактирование события"}
          </h2>
          <label>
            Вид
            <select
              value={kind}
              onChange={(event) =>
                setKind(event.target.value as Instruction["kind"])
              }
            >
              <option value="MEDICATION">Лекарство</option>
              <option value="PROCEDURE">Процедура</option>
            </select>
          </label>
          <label>
            Название
            <input
              name="title"
              defaultValue={original?.title}
              required
              maxLength={200}
            />
          </label>
          {kind === "MEDICATION" ? (
            <>
              <label>
                Полная доза
                <input
                  name="dose"
                  type="number"
                  step="any"
                  defaultValue={original?.dose ?? undefined}
                  required
                />
              </label>
              <label>
                Единица измерения
                <input
                  name="unit"
                  defaultValue={original?.unit ?? undefined}
                  required
                  maxLength={60}
                />
              </label>
            </>
          ) : (
            <label>
              Инструкция
              <textarea
                name="instructions"
                defaultValue={original?.instructions ?? undefined}
                required
                maxLength={4000}
              />
            </label>
          )}
          <label>
            Начало
            <input
              name="start"
              type="date"
              defaultValue={original?.start ?? today}
              required
            />
          </label>
          <label>
            <input
              type="checkbox"
              checked={repeating}
              onChange={(event) => setRepeating(event.target.checked)}
            />{" "}
            Повторять по дням недели
          </label>
          {repeating && (
            <>
              <div className="tracking-actions">
                {week.map(([day, label]) => (
                  <label key={day}>
                    <input
                      name={day}
                      type="checkbox"
                      defaultChecked={original?.weekdays.includes(day)}
                    />{" "}
                    {label}
                  </label>
                ))}
              </div>
              <label>
                Конец
                <input
                  name="end"
                  type="date"
                  defaultValue={original?.end ?? undefined}
                />
              </label>
            </>
          )}
          <label>
            Время подопечного{repeating && " (ЧЧ:ММ через запятую)"}
            <input
              name="times"
              type={repeating ? "text" : "time"}
              defaultValue={
                original?.times.map((time) => time.slice(0, 5)).join(", ") ??
                "09:00"
              }
              required
            />
          </label>
          {editing !== "new" && (
            <label>
              Применить с (часовой пояс устройства)
              <input
                name="effective"
                type="datetime-local"
                defaultValue={localInput()}
                required
              />
            </label>
          )}
          <div className="tracking-actions">
            <button>
              {editing === "new" ? "Создать" : "Предварительный просмотр"}
            </button>
            {editing !== "new" && (
              <button value="stop" formNoValidate>
                Просмотр остановки плана
              </button>
            )}
          </div>
        </form>
      )}
      {editing && confirmation}
    </div>
  );
}
