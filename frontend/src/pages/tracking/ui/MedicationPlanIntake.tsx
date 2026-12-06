import { addDays } from "../../../shared/lib/calendar-date";
import { CatalogSearch } from "./CatalogSearch";
import { useState } from "react";
import type { CatalogProduct } from "../../../entities/medication-catalog";
import type { Request } from "../api/tracking-api";
import { Panel, type Run } from "./tracking-form";

type Draft = {
  name: string;
  strength: string;
  form: string;
  dose: string;
  unit: string;
  days: string;
  times: string;
  note: string;
};

const blank = (): Draft => ({
  name: "",
  strength: "",
  form: "",
  dose: "",
  unit: "табл.",
  days: "",
  times: "",
  note: "",
});

export function MedicationPlanIntake({
  today,
  root,
  request,
  run,
  refresh,
}: {
  today: string;
  root: string;
  request: Request;
  run: Run;
  refresh: () => Promise<void>;
}) {
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [start, setStart] = useState(today);
  const [title, setTitle] = useState("Новое назначение");
  const [error, setError] = useState("");
  function addCatalogProduct(product: CatalogProduct) {
    setDrafts((current) => [
      ...current,
      {
        name: product.name,
        strength: product.strength,
        form: product.form,
        dose: "",
        unit: product.unit || "табл.",
        days: "",
        times: "",
        note: "",
      },
    ]);
  }

  function update(index: number, field: keyof Draft, value: string) {
    setDrafts((current) =>
      current.map((draft, i) =>
        i === index ? { ...draft, [field]: value } : draft,
      ),
    );
  }

  function save() {
    if (!drafts.length) {
      setError("Добавьте препарат из каталога или заполните поля вручную.");
      return;
    }
    if (
      !start ||
      !title.trim() ||
      drafts.some(
        (draft) =>
          !draft.name.trim() ||
          !draft.dose ||
          Number(draft.dose) <= 0 ||
          !draft.days ||
          !Number.isInteger(Number(draft.days)) ||
          Number(draft.days) < 1 ||
          Number(draft.days) > 90 ||
          !draft.times.trim(),
      )
    ) {
      setError(
        "Проверьте название назначения, дозу, длительность (1–90 дней) и время каждого препарата.",
      );
      return;
    }
    setError("");
    void run(async () => {
      for (const draft of drafts) {
        const end = addDays(start, Number(draft.days) - 1);
        await request(`${root}/plans`, "POST", {
          requestId: crypto.randomUUID(),
          instruction: {
            kind: "MEDICATION",
            title: `${title.trim()}: ${draft.name.trim()}${draft.strength ? ` · ${draft.strength}` : ""}`,
            dose: Number(draft.dose),
            unit: draft.unit.trim(),
            instructions: draft.note.trim() || null,
            start,
            end,
            weekdays: [
              "MONDAY",
              "TUESDAY",
              "WEDNESDAY",
              "THURSDAY",
              "FRIDAY",
              "SATURDAY",
              "SUNDAY",
            ],
            times: draft.times.split(",").map((time) => time.trim()),
          },
        });
        setDrafts((current) => current.filter((item) => item !== draft));
      }
      await refresh();
    });
  }

  return (
    <Panel title="Добавить лекарства в план">
      <p>
        Найдите препарат в каталоге или внесите данные вручную. Проверьте схему
        приёма перед сохранением.
      </p>
      <CatalogSearch onSelect={addCatalogProduct} />
      <button
        type="button"
        onClick={() => setDrafts((current) => [...current, blank()])}
      >
        Добавить вручную
      </button>
      {drafts.length > 0 && (
        <>
          <label className="tracking-form">
            Название назначения
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </label>
          <label className="tracking-form">
            Начало курса
            <input
              type="date"
              value={start}
              onChange={(event) => setStart(event.target.value)}
              required
            />
          </label>
          {drafts.map((draft, index) => (
            <fieldset className="tracking-form" key={index}>
              <legend>Препарат {index + 1}</legend>
              {(
                [
                  "name",
                  "strength",
                  "form",
                  "unit",
                  "dose",
                  "days",
                  "times",
                  "note",
                ] as const
              ).map((field) => (
                <label key={field}>
                  {
                    {
                      name: "Название",
                      strength: "Дозировка",
                      form: "Форма",
                      unit: "Единица дозы",
                      dose: "Доза за приём",
                      days: "Дней",
                      times: "Время приёма (08:00, 20:00)",
                      note: "Примечание",
                    }[field]
                  }
                  {field === "note" ? (
                    <textarea
                      value={draft[field]}
                      onChange={(event) =>
                        update(index, field, event.target.value)
                      }
                    />
                  ) : (
                    <input
                      type={
                        field === "dose" || field === "days" ? "number" : "text"
                      }
                      min={
                        field === "dose"
                          ? "0.01"
                          : field === "days"
                            ? "1"
                            : undefined
                      }
                      max={field === "days" ? "90" : undefined}
                      step={field === "dose" ? "any" : undefined}
                      value={draft[field]}
                      onChange={(event) =>
                        update(index, field, event.target.value)
                      }
                    />
                  )}
                </label>
              ))}
              <button
                type="button"
                onClick={() =>
                  setDrafts((current) => current.filter((_, i) => i !== index))
                }
              >
                Убрать препарат
              </button>
            </fieldset>
          ))}
          <button type="button" onClick={save}>
            Проверил(а), сохранить планы
          </button>
        </>
      )}
      {error && (
        <p className="tracking-error" role="alert">
          {error}
        </p>
      )}
    </Panel>
  );
}
