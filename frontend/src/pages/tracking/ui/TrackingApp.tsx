import { RolePicker, roleOptions } from "./RolePicker";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { isMonitoringView, patientMonitoringEnabled } from "../../../shared/config/patient-monitoring";
import { BrandLogo } from "../../../shared/ui/brand-logo";
import { BackButton, Heading, Icon } from "../../../shared/ui";
import { dateObj, iso } from "../../../shared/lib/calendar-date";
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
  | "event"
  | "devices"
  | "camera";

function currentView(name: string): View {
  if (!patientMonitoringEnabled && isMonitoringView(name)) return "home";
  switch (name) {
    case "today":
    case "plan":
    case "profile":
    case "stock":
    case "chat":
    case "doctor":
    case "history":
    case "courses":
    case "event":
    case "devices":
    case "camera":
    case "inbox":
      return name;
    default:
      return "home";
  }
}

function viewHash(view: View, params?: Record<string, string>) {
  const query = params && new URLSearchParams(params).toString();
  return query ? `#${view}?${query}` : `#${view}`;
}

export default function TrackingApp() {
  const [hash, setHash] = useState(() => window.location.hash);
  const [viewName, query] = hash.slice(1).split("?", 2);
  const view = currentView(viewName);
  const params = new URLSearchParams(query);
  const patient =
    view === "plan" || view === "event" ? params.get("patient") : null;
  const dateParam = params.get("date") ?? "";
  const routeDate =
    /^\d{4}-\d{2}-\d{2}$/.test(dateParam) && iso(dateObj(dateParam)) === dateParam
      ? dateParam
      : "";
  const eventId = view === "event" ? params.get("id") : null;
  const [creating, setCreating] = useState(false);
  const [choosingRole, setChoosingRole] = useState(false);
  const [layout, setLayout] = useState<{ id: string; role: Role } | null>(null);
  const [selected, setSelected] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const operation = useRef(false);
  const calendarDates = useRef(new Map<string, string>());
  const main = useRef<HTMLElement>(null);
  const request = useMemo(() => trackingClient(), []);
  const identity = useTrackingRead<Account>(request, "/me", false);
  const account = identity.data;
  const patients = useTrackingRead<Profile[]>(
    request,
    account ? "/tracking/patients" : null,
  );
  const profiles = patients.data;
  const routeProfile = profiles?.find((item) => item.id === patient);
  const profile =
    view === "event"
      ? routeProfile
      : routeProfile ?? profiles?.find((item) => item.id === selected) ?? profiles?.[0];
  const displayRole =
    profile?.role === "MANAGER" && layout?.id === profile.id
      ? layout.role
      : profile?.role;
  const preview = Boolean(profile && displayRole !== profile.role);
  const demoCaregiver =
    preview && displayRole === "CAREGIVER" && account?.email === "guest@local";
  const activeView =
    (["inbox", "courses", "history", "devices", "camera"].includes(view) &&
      displayRole !== "MANAGER") ||
    (["stock", "chat"].includes(view) && displayRole === "PATIENT")
      ? "home"
      : view;

  const updateView = useCallback(() => {
    setHash(window.location.hash);
    setError("");
    main.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, []);

  useEffect(() => {
    window.addEventListener("hashchange", updateView);
    return () => window.removeEventListener("hashchange", updateView);
  }, [updateView]);

  function navigate(next: View, params?: Record<string, string>) {
    if (profile && routeDate && (view === "plan" || view === "event")) {
      calendarDates.current.set(profile.id, routeDate);
    }
    const savedDate = next === "plan" && profile ? calendarDates.current.get(profile.id) : "";
    const target = viewHash(next, params ?? (savedDate ? { date: savedDate } : undefined));
    if (window.location.hash === target) return;
    if (routeProfile) setSelected(routeProfile.id);
    window.history.pushState({ trackingNavigation: true }, "", target);
    updateView();
  }

  function selectCalendarDate(date: string) {
    const next = viewHash("plan", {
      ...(patient ? { patient } : {}),
      ...(date ? { date } : {}),
    });
    if (window.location.hash === next) return;
    if (profile) calendarDates.current.set(profile.id, date);
    window.history.replaceState(window.history.state, "", next);
    setHash(next);
    setError("");
  }

  function openEvent(id: string, date: string) {
    if (!profile) return;
    const calendar = { patient: profile.id, date };
    window.history.replaceState(window.history.state, "", viewHash("plan", calendar));
    navigate("event", { ...calendar, id });
  }

  function goBack() {
    if (window.history.state?.trackingNavigation === true) {
      window.history.back();
      return;
    }
    const parent =
      activeView === "camera" ? "devices" : activeView === "event" ? "plan" : "home";
    const calendar =
      activeView === "event" && profile && routeDate
        ? { patient: profile.id, date: routeDate }
        : undefined;
    window.history.replaceState(null, "", viewHash(parent, calendar));
    updateView();
  }

  const execute: Run = async (action) => {
    if (operation.current) return;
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
  const run: Run = async (action) => {
    if (!preview) await execute(action);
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
  const showNavbar = Boolean(profile && displayRole !== "PATIENT");
  const showBack =
    activeView !== "home" &&
    (!showNavbar || !tabs.some(({ id }) => id === activeView));

  if (account && profiles?.length === 0 && !creating && view !== "event") {
    return (
      <RolePicker
        name=""
        manager={account.displayName}
        select={() => setCreating(true)}
      />
    );
  }
  if (
    account &&
    profile?.role === "MANAGER" &&
    (choosingRole || layout?.id !== profile.id)
  ) {
    return (
      <RolePicker
        name={profile.name}
        manager={account.displayName}
        select={(role) => {
          setLayout({ id: profile.id, role });
          if (choosingRole) navigate("home");
          setChoosingRole(false);
        }}
        onBack={choosingRole ? () => setChoosingRole(false) : undefined}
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
                onClick={() => setChoosingRole(true)}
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
            {demoCaregiver && activeView === "chat" ? "Демо" : "Просмотр"} ·{" "}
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
            {(profile || activeView === "event") && showBack && (
              <BackButton onClick={goBack} />
            )}
            {!profile && creating && activeView !== "event" && (
              <BackButton onClick={() => setCreating(false)} />
            )}
            {profiles.length > 1 && activeView !== "event" && (
              <label className="tracking-picker">
                Подопечный
                <select
                  value={profile?.id}
                  onChange={(event) => {
                    setError("");
                    const patientId = event.target.value;
                    setSelected(patientId);
                    if (patient && view === "plan") {
                      window.history.replaceState(
                        window.history.state,
                        "",
                        viewHash("plan", routeDate ? { date: routeDate } : undefined),
                      );
                      updateView();
                    }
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
            {activeView === "event" && (!profile || !routeDate || !eventId) ? (
              <Heading title="Событие недоступно" />
            ) : profile ? (
              <TrackingPatient
                key={profile.id + displayRole}
                account={account}
                profile={{ ...profile, role: displayRole ?? profile.role }}
                preview={preview}
                demoCaregiverRun={demoCaregiver ? execute : undefined}
                view={activeView}
                routeDate={routeDate}
                eventId={eventId}
                onSelectCalendarDate={selectCalendarDate}
                onOpenEvent={openEvent}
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
      {showNavbar && (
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
