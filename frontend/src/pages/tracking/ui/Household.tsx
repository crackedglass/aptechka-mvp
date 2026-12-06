import { CatalogSearch } from "./CatalogSearch";
import { useCallback, useState } from "react";
import {
  Button,
  Empty,
  Field,
  Heading,
  Icon,
  IconButton,
  Modal,
} from "../../../shared/ui";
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
  const stockStatus = stock.error ? (
    <ReadProblem error={stock.error} retry={stock.retry} />
  ) : !stock.data ? (
    <p role="status">Загружаем запас…</p>
  ) : null;

  if (open) {
    return (
      <section className="stock-overview" aria-label="Аптечка дома">
        <div className="stock-overview-head">
          <div>
            <p className="stock-eyebrow">Запас лекарств</p>
            <h2>Аптечка дома</h2>
          </div>
          <IconButton
            icon="arrow"
            aria-label="Открыть аптечку"
            onClick={open}
          />
        </div>
        {stockStatus}
        {stock.data?.length === 0 && <p>В аптечке пока нет лекарств.</p>}
        <div className="stock-overview-list">
          {stock.data?.slice(-3).map((lot) => (
            <div className="stock-overview-row" key={lot.id}>
              <strong>{lot.name}</strong>
              <strong className="stock-overview-qty">
                {lot.quantity} {lot.unit}
              </strong>
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <>
      <Heading
        title="Домашняя аптечка"
        action={
          profile.role === "MANAGER" && (
            <IconButton
              icon="plus"
              aria-label="Добавить лекарство"
              onClick={() => {
                setName("");
                setUnit("");
                setAdding(true);
              }}
            />
          )
        }
      />
      {stockStatus}
      {stock.data?.length === 0 && (
        <Empty title="В аптечке пока нет лекарств." />
      )}
      {stock.data && stock.data.length > 0 && (
        <div className="pharmacy-inventory">
          {stock.data.map((lot) => (
            <article key={lot.id} className="pharmacy-item">
              <div className="pharmacy-item-header">
                <span className="med-icon">
                  <Icon name="pill" />
                </span>
                <h2 className="grow">{lot.name}</h2>
                <div className="pharmacy-total">
                  <strong>{lot.quantity}</strong>
                  <small>{lot.unit}</small>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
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
            <Field
              label="Название"
              name="name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              maxLength={200}
            />
            <Field
              label="Количество"
              name="qty"
              type="number"
              min="1"
              max="2147483647"
            />
            <Field
              label="Единица измерения"
              name="unit"
              value={unit}
              onChange={(event) => setUnit(event.target.value)}
              placeholder="Например, табл."
              maxLength={60}
            />
            <Button type="submit">Сохранить</Button>
          </form>
        </Modal>
      )}
    </>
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
  const title =
    profile.role === "MANAGER" ? "Чат с сиделкой" : "Чат с менеджером лечения";
  return (
    <div className="chat-page">
      <Heading title={title} />
      {chat.error && <ReadProblem error={chat.error} retry={chat.retry} />}
      <div className="chat-thread" role="region" aria-label={title}>
        {!chat.data && !chat.error && <p role="status">Загружаем сообщения…</p>}
        {chat.data?.length === 0 && (
          <p className="chat-empty">Здесь появятся сообщения команды ухода.</p>
        )}
        {chat.data?.map((msg) => {
          const own = msg.demoCaregiver
            ? Boolean(demoCaregiverRun)
            : msg.author === currentAuthor;
          return (
            <div className={own ? "chat-msg own" : "chat-msg"} key={msg.id}>
              {!own && (
                <span className="chat-avatar" aria-hidden="true">
                  {msg.authorName.slice(0, 1)}
                </span>
              )}
              <div className="chat-col">
                <span className="chat-sender">{msg.authorName}</span>
                <div className="chat-bubble">
                  <p className="chat-text">{msg.text}</p>
                  <time className="chat-time" dateTime={msg.recorded}>
                    {showTime(msg.recorded, profile.zone)}
                  </time>
                </div>
              </div>
            </div>
          );
        })}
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
    </div>
  );
}
