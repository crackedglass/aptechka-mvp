import { CatalogSearch } from "./CatalogSearch";
import { useCallback, useState } from "react";
import { Icon, Modal } from "../../../shared/ui";
import {
  showTime,
  type Account,
  type Profile,
  type Request,
} from "../api/tracking-api";
import { useTrackingRead } from "../model/tracking-read";
import { fields, ReadProblem, type Run } from "./tracking-form";

type Lot = { id: number; name: string; quantity: number; unit: string };
type Message = {
  id: number;
  author: string;
  authorName: string;
  recorded: string;
  text: string;
  demoCaregiver?: boolean;
};
type Props = { profile: Profile; request: Request; run: Run };

export function HouseholdStock({
  profile,
  request,
  run,
  open,
}: Props & { open?: () => void }) {
  const path = `/tracking/patients/${profile.id}/stock`;
  const stock = useTrackingRead<Lot[]>(request, path);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const closeStock = useCallback(() => setAdding(false), []);
  return (
    <section className="stock-overview">
      {open ? (
        <div className="stock-overview-head">
          <div>
            <p className="stock-eyebrow">Запас лекарств</p>
            <h2>Аптечка дома</h2>
          </div>
          <button
            className="icon-btn"
            aria-label="Открыть аптечку"
            onClick={open}
          >
            <Icon name="arrow" />
          </button>
        </div>
      ) : (
        profile.role === "MANAGER" && (
          <div className="page-actions">
            <button
              className="icon-btn"
              aria-label="Добавить лекарство"
              onClick={() => {
                setName("");
                setUnit("");
                setAdding(true);
              }}
            >
              <Icon name="plus" />
            </button>
          </div>
        )
      )}
      {stock.error && <ReadProblem error={stock.error} retry={stock.retry} />}
      {!stock.data && !stock.error && <p role="status">Загружаем запас…</p>}
      {stock.data?.length === 0 && <p>В аптечке пока нет лекарств.</p>}
      <div className="stock-overview-list">
        {(open ? stock.data?.slice(-3) : stock.data)?.map((lot) => (
          <div className="stock-overview-row" key={lot.id}>
            <strong>{lot.name}</strong>
            <span className="stock-overview-qty">
              {lot.quantity} {lot.unit}
            </span>
          </div>
        ))}
      </div>
      {adding && (
        <Modal title="Добавить лекарство" bottomSheet onClose={closeStock}>
          <CatalogSearch
            onSelect={(product) => {
              setName(
                [product.name, product.strength].filter(Boolean).join(" · "),
              );
              setUnit(product.unit);
            }}
          />
          <form
            className="tracking-form"
            onSubmit={(event) => {
              const get = fields(event);
              void run(async () => {
                await request(path, "POST", {
                  requestId: crypto.randomUUID(),
                  name: get("name"),
                  quantity: Number(get("qty")),
                  unit: get("unit"),
                });
                setAdding(false);
                await stock.refresh();
              });
            }}
          >
            <label>
              Название
              <input
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
                maxLength={200}
              />
            </label>
            <label>
              Количество
              <input
                name="qty"
                type="number"
                min="1"
                max="2147483647"
                required
              />
            </label>
            <label>
              Единица измерения
              <input
                name="unit"
                value={unit}
                onChange={(event) => setUnit(event.target.value)}
                placeholder="Например, табл."
                required
                maxLength={60}
              />
            </label>
            <button>Сохранить</button>
          </form>
        </Modal>
      )}
    </section>
  );
}

export function CareChat({
  preview,
  demoCaregiverRun,
  account,
  profile,
  request,
  run,
}: Props & { account: Account; preview: boolean; demoCaregiverRun?: Run }) {
  const path = `/tracking/patients/${profile.id}/chat`;
  const chat = useTrackingRead<Message[]>(request, path);
  const [draft, setDraft] = useState("");
  const currentAuthor = preview ? profile.caregiver : account.id;
  return (
    <>
      {chat.error && <ReadProblem error={chat.error} retry={chat.retry} />}
      <div
        className="chat-thread"
        role="region"
        aria-label={
          profile.role === "MANAGER"
            ? "Чат с сиделкой"
            : "Чат с менеджером лечения"
        }
      >
        {!chat.data && !chat.error && <p role="status">Загружаем сообщения…</p>}
        {chat.data?.length === 0 && (
          <p className="chat-empty">Здесь появятся сообщения команды ухода.</p>
        )}
        {chat.data?.map((msg) => (
          <div
            className={`chat-msg ${(msg.demoCaregiver ? demoCaregiverRun : msg.author === currentAuthor) ? "own" : ""}`}
            key={msg.id}
          >
            <div className="chat-col">
              <span className="chat-sender">{msg.authorName}</span>
              <div className="chat-bubble">
                <p className="chat-text">{msg.text}</p>
                <time className="chat-time">
                  {showTime(msg.recorded, profile.zone)}
                </time>
              </div>
            </div>
          </div>
        ))}
      </div>
      {(!preview || demoCaregiverRun) && (
        <form
          className="chat-composer"
          onSubmit={(e) => {
            e.preventDefault();
            const text = draft.trim();
            if (!text || !chat.data) return;
            void (demoCaregiverRun ?? run)(async () => {
              await request(path, "POST", {
                requestId: crypto.randomUUID(),
                text,
                ...(demoCaregiverRun && { demoCaregiver: true }),
              });
              setDraft("");
              await chat.refresh();
            });
          }}
        >
          <input
            className="chat-input"
            aria-label="Сообщение"
            placeholder="Сообщение"
            value={draft}
            maxLength={2000}
            onChange={(e) => setDraft(e.target.value)}
          />
          <button
            className="chat-send-btn"
            disabled={!draft.trim() || !chat.data}
            aria-label="Отправить"
          >
            <Icon name="send" />
          </button>
        </form>
      )}
    </>
  );
}
