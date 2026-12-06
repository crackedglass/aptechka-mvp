import { addDays } from "../../../shared/lib/calendar-date";
import { CatalogSearch } from "./CatalogSearch";
import { useState } from "react";
import type { CatalogProduct } from "../../../entities/medication-catalog";
import type { Request } from "../api/tracking-api";
import { Button, FormField, Icon } from "../../../shared/ui";
import { type Run } from "./tracking-form";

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
    <section className="stack medication-plan-intake">
      <h3>Добавить лекарства в план</h3>
      <p>
        Найдите препарат в каталоге или внесите данные вручную. Проверьте схему
        приёма перед сохранением.
      </p>
      <CatalogSearch onSelect={addCatalogProduct} />
      <Button
        kind="soft"
        onClick={() => setDrafts((current) => [...current, blank()])}
      >
        <Icon name="plus" /> Добавить вручную
      </Button>
      {drafts.length > 0 && (
        <>
          <FormField label="Название назначения">
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
            />
          </FormField>
          <FormField label="Начало курса">
            <input
              type="date"
              value={start}
              onChange={(event) => setStart(event.target.value)}
              required
            />
          </FormField>
          {drafts.map((draft, index) => (
            <fieldset className="review-med stack" key={index}>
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
                <FormField
                  key={field}
                  label={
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
                >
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
                </FormField>
              ))}
              <Button
                kind="white"
                onClick={() =>
                  setDrafts((current) => current.filter((_, i) => i !== index))
                }
              >
                <Icon name="trash" /> Убрать препарат
              </Button>
            </fieldset>
          ))}
          <Button onClick={save}>Проверил(а), сохранить планы</Button>
        </>
      )}
      {error && (
        <p className="tracking-error" role="alert">
          {error}
        </p>
      )}
    </section>
  );
}
