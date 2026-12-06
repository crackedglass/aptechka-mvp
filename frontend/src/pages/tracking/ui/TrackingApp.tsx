import { RolePicker, roleOptions } from "./RolePicker";
import { useEffect, useMemo, useRef, useState } from "react";
import { BrandLogo } from "../../../shared/ui/brand-logo";
import { Heading, Icon } from "../../../shared/ui";
import {
  trackingClient,
  type Account,
  type Profile,
  type Role,
} from "../api/tracking-api";
import { fields, Panel, ReadProblem, roles, type Run } from "./tracking-form";
import TrackingPatient from "./TrackingPatient";
import { useTrackingRead } from "../model/tracking-read";
import "./tracking.css";

export type View =
  | "home"
  | "today"
  | "plan"
  | "profile"
  | "inbox"
  | "stock"
  | "chat"
  | "doctor"
  | "history"
  | "courses"
  | "devices"
  | "camera";

function currentView(): View {
  const hash = window.location.hash.slice(1);
  switch (hash) {
    case "today":
    case "plan":
    case "profile":
    case "stock":
    case "chat":
    case "doctor":
    case "history":
    case "courses":
    case "devices":
    case "camera":
    case "inbox":
      return hash;
    default:
      return "home";
  }
}

export default function TrackingApp() {
  const [view, setView] = useState(currentView);
  const [creating, setCreating] = useState(false);
  const [layout, setLayout] = useState<{ id: string; role: Role } | null>(null);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const operation = useRef(false);
  const main = useRef<HTMLElement>(null);
  const request = useMemo(() => trackingClient(), []);
  const identity = useTrackingRead<Account>(request, "/me", false);
  const account = identity.data;
  const patients = useTrackingRead<Profile[]>(
    request,
    account ? "/tracking/patients" : null,
  );
  const profiles = patients.data;
  const profile =
    profiles?.find((item) => item.id === selected) ?? profiles?.[0];
  const displayRole =
    profile?.role === "MANAGER" && layout?.id === profile.id
      ? layout.role
      : profile?.role;
  const preview = Boolean(profile && displayRole !== profile.role);
  const activeView =
    (["inbox", "courses", "history", "devices", "camera"].includes(view) &&
      displayRole !== "MANAGER") ||
    (["stock", "chat"].includes(view) && displayRole === "PATIENT")
      ? "home"
      : view;

  useEffect(() => {
    const onHash = () => {
      const next = currentView();
      setView(next);
      setError("");
      main.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  function navigate(next: View) {
    if (window.location.hash !== `#${next}`) window.location.hash = next;
  }

  const run: Run = async (action) => {
    if (operation.current || preview) return;
    operation.current = true;
    setBusy(true);
    setError("");
    try {
      await action();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : "Ошибка запроса");
    } finally {
      operation.current = false;
      setBusy(false);
    }
  };

  const refreshProfiles = patients.refresh;
  const accountName = account?.displayName;
  const startupError = identity.error || patients.error;
  const tabs = [
    { id: "home", label: "Обзор", icon: "home" },
    { id: "plan", label: "План", icon: "calendar" },
    { id: "stock", label: "Аптечка", icon: "box" },
    { id: "chat", label: "Чат", icon: "chat" },
  ] as const;

  if (account && profiles?.length === 0 && !creating) {
    return (
      <RolePicker
        name=""
        manager={account.displayName}
        select={() => setCreating(true)}
      />
    );
  }
  if (account && profile?.role === "MANAGER" && layout?.id !== profile.id) {
    return (
      <RolePicker
        name={profile.name}
        manager={account.displayName}
        select={(role) => setLayout({ id: profile.id, role })}
      />
    );
  }

  return (
    <div className="app tracking-app">
      <header id="header">
        <div className="between">
          <a className="brand" href="#home">
            <BrandLogo />
          </a>
          <div className="header-account-actions">
            {displayRole === "MANAGER" && (
              <button
                className="icon-btn"
                aria-label="Уведомления"
                onClick={() => navigate("inbox")}
              >
                <Icon name="bell" />
              </button>
            )}
            {profile?.role === "MANAGER" && (
              <button
                className="icon-btn"
                aria-label="Выбрать экран"
                disabled={busy}
                onClick={() => {
                  setLayout(null);
                  navigate("home");
                }}
              >
                <Icon name="users" />
              </button>
            )}
            {accountName && (
              <button
                type="button"
                className="profile-btn"
                aria-label={`Открыть профиль: ${accountName}`}
                aria-current={activeView === "profile" ? "page" : undefined}
                title={accountName}
                onClick={() => navigate("profile")}
              >
                <span className="avatar" aria-hidden="true">
                  {accountName
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((part) => part[0])
                    .join("")
                    .toLocaleUpperCase("ru")}
                </span>
              </button>
            )}
          </div>
        </div>
      </header>
      <main id="main" ref={main} tabIndex={-1}>
        {preview && (
          <p className="tracking-preview-note">
            Просмотр ·{" "}
            {roleOptions.find((option) => option.role === displayRole)?.label}
          </p>
        )}
        {startupError && (
          <ReadProblem
            error={startupError}
            retry={identity.error ? identity.retry : patients.retry}
          />
        )}
        {error && (
          <p className="tracking-error" role="alert">
            {error}
          </p>
        )}
        {!profiles && !startupError && <p role="status">Загружаем профили…</p>}
        {account && profiles && (
          <fieldset disabled={busy} className="tracking-workspace">
            {profiles.length > 1 && (
              <label className="tracking-picker">
                Подопечный
                <select
                  value={profile?.id}
                  onChange={(event) => {
                    setError("");
                    setSelected(event.target.value);
                  }}
                >
                  {profiles.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name} · {roles[item.role]}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {profile ? (
              <TrackingPatient
                key={profile.id + displayRole}
                account={account}
                profile={{ ...profile, role: displayRole ?? profile.role }}
                preview={preview}
                view={activeView}
                navigate={navigate}
                request={request}
                run={run}
                refreshProfiles={refreshProfiles}
              />
            ) : (
              <>
                <Heading
                  title={activeView === "profile" ? "Профиль" : "Обзор"}
                />
                <Panel title="Создать профиль подопечного">
                  <p>
                    Добавьте профиль, чтобы составить план лекарств и процедур.
                  </p>
                  <form
                    className="tracking-form"
                    onSubmit={(event) => {
                      const get = fields(event);
                      void run(async () => {
                        const created = await request<Profile>(
                          "/tracking/patients",
                          "POST",
                          { name: get("name"), zone: get("zone") },
                        );
                        setLayout({ id: created.id, role: "MANAGER" });
                        setSelected(created.id);
                        await refreshProfiles();
                      });
                    }}
                  >
                    <label>
                      Имя подопечного
                      <input name="name" maxLength={100} required />
                    </label>
                    <label>
                      Часовой пояс IANA
                      <input
                        name="zone"
                        defaultValue={
                          Intl.DateTimeFormat().resolvedOptions().timeZone
                        }
                        required
                      />
                    </label>
                    <button>Создать профиль</button>
                  </form>
                </Panel>
              </>
            )}
          </fieldset>
        )}
      </main>
      {profile && displayRole !== "PATIENT" && (
        <nav id="nav" aria-label="Основная навигация">
          {tabs.map(({ id, label, icon }) => {
            const active =
              activeView === id || (id === "home" && activeView === "today");
            return (
              <button
                key={id}
                type="button"
                className={active ? "active" : ""}
                aria-label={label}
                aria-current={active ? "page" : undefined}
                onClick={() => navigate(id)}
              >
                <Icon name={icon} />
                <span>{label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </div>
  );
}
