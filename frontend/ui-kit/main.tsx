import { useCallback, useState } from "react";
import { createRoot } from "react-dom/client";
import { iso } from "../src/shared/lib/calendar-date";
import {
  Button,
  Empty,
  Field,
  FormField,
  IconButton,
  Modal,
  ProgressCard,
  SectionCard,
  SwipeToConfirm,
} from "../src/shared/ui";
import { BrandLogo } from "../src/shared/ui/brand-logo";
import "../src/shared/ui/kit.css";
import "./preview.css";

const palette = [
  ["--green", "Акцент"],
  ["--ink", "Текст"],
  ["--muted", "Подписи"],
  ["--light", "Выделение"],
  ["--line", "Границы"],
  ["--bg", "Фон"],
  ["--success", "Успех"],
  ["--danger", "Ошибка"],
] as const;

const buttonExamples = [
  ["primary", "Основная"],
  ["soft", "Вторичная"],
  ["white", "С обводкой"],
  ["danger", "Опасное действие"],
] as const;

function Showcase() {
  const [dialog, setDialog] = useState<"component" | "progress" | null>(null);
  const [example, setExample] = useState("");
  const [completed, setCompleted] = useState(2);
  const [confirmed, setConfirmed] = useState(false);
  const close = useCallback(() => setDialog(null), []);

  function inspect(code: string) {
    setExample(code);
    setDialog("component");
  }

  return (
    <main className="kit-showcase">
      <header className="kit-heading">
        <BrandLogo />
        <h1>UI kit</h1>
      </header>

      <div className="kit-grid">
        <SectionCard title="Палитра">
          <ul className="kit-palette">
            {palette.map(([token, label]) => (
              <li key={token}>
                <span
                  aria-hidden="true"
                  style={{ backgroundColor: `var(${token})` }}
                />
                <div>
                  {label}
                  <code>{token}</code>
                </div>
              </li>
            ))}
          </ul>
        </SectionCard>

        <SectionCard title="Кнопки">
          <div className="kit-buttons">
            {buttonExamples.map(([kind, label]) => (
              <Button
                key={kind}
                kind={kind}
                onClick={() =>
                  inspect(`<Button kind="${kind}">${label}</Button>`)
                }
              >
                {label}
              </Button>
            ))}
            <Button disabled>Недоступна</Button>
            <IconButton
              icon="info"
              aria-label="Пример IconButton"
              onClick={() =>
                inspect('<IconButton icon="info" aria-label="Информация" />')
              }
            />
          </div>
        </SectionCard>

        <SectionCard title="Поля формы">
          <Field
            label="Название события"
            name="title"
            placeholder="Например, утренняя процедура"
            required={false}
          />
          <FormField label="Вид события">
            <select defaultValue="procedure">
              <option value="procedure">Процедура</option>
              <option value="medication">Лекарство</option>
            </select>
          </FormField>
        </SectionCard>

        <section className="kit-progress" aria-labelledby="progress-heading">
          <h2 id="progress-heading">Карточка прогресса</h2>
          <ProgressCard
            day={iso()}
            total={3}
            completed={completed}
            onOpen={() => setDialog("progress")}
          />
        </section>

        <SectionCard title="Подтверждение свайпом">
          <SwipeToConfirm
            key={String(confirmed)}
            completed={confirmed}
            label="Подтвердить выполнение"
            ariaLabel="Подтвердить выполнение"
            hint="Проведите вправо или нажмите Enter"
            completedLabel="Выполнено"
            completedHint="Выполнение подтверждено"
            onComplete={() => setConfirmed(true)}
          />
          {confirmed && (
            <Button kind="white" onClick={() => setConfirmed(false)}>
              Повторить пример
            </Button>
          )}
        </SectionCard>

        <SectionCard title="Пустое состояние">
          <Empty title="На этот день ничего не запланировано" />
        </SectionCard>

        <SectionCard title="Модальное окно">
          <Button
            kind="soft"
            onClick={() =>
              inspect(
                '<Modal title="Пример" bottomSheet onClose={close}>…</Modal>',
              )
            }
          >
            Открыть окно
          </Button>
        </SectionCard>
      </div>

      {dialog === "component" && (
        <Modal title="Пример компонента" bottomSheet onClose={close}>
          <pre className="kit-code">
            <code>{example}</code>
          </pre>
          <Button onClick={close}>Готово</Button>
        </Modal>
      )}

      {dialog === "progress" && (
        <Modal title="План лечения на сегодня" bottomSheet onClose={close}>
          <FormField label="Выполнено событий">
            <select
              value={completed}
              onChange={(event) => setCompleted(Number(event.target.value))}
            >
              {[0, 1, 2, 3].map((value) => (
                <option key={value} value={value}>
                  {value} из 3
                </option>
              ))}
            </select>
          </FormField>
          <Button onClick={close}>Готово</Button>
        </Modal>
      )}
    </main>
  );
}

createRoot(document.getElementById("root")!).render(<Showcase />);
