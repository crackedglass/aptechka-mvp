import { BrandLogo } from "../../../shared/ui/brand-logo";
import { BackButton, Icon } from "../../../shared/ui";
import type { Role } from "../api/tracking-api";
import "./role-screens.css";

export const roleOptions = [
  {
    role: "PATIENT",
    label: "Пациент",
    color: "patient",
    icon: "heart",
    description: "Мой план лечения и напоминания",
  },
  {
    role: "CAREGIVER",
    label: "Сиделка",
    color: "caregiver",
    icon: "shield",
    description: "Отметки приёмов лекарств и ежедневные задачи",
  },
  {
    role: "MANAGER",
    label: "Менеджер лечения",
    color: "manager",
    icon: "calendar",
    description: "Назначения, запасы лекарств и команда ухода",
  },
] as const;

export function RolePicker({
  name,
  manager,
  select,
  onBack,
}: {
  name: string;
  manager: string;
  select: (role: Role) => void;
  onBack?: () => void;
}) {
  return (
    <main className="login-page">
      {onBack && (
        <div className="role-picker-back">
          <BackButton onClick={onBack} />
        </div>
      )}
      <div className="login-brand">
        <BrandLogo />
      </div>
      <div className="login-illustration" aria-hidden="true">
        <div className="login-orbit orbit-one" />
        <div className="login-orbit orbit-two" />
        <span className="login-heart">
          <Icon name="heart" />
        </span>
        <span className="orbit-pill">
          <Icon name="pill" />
        </span>
        <span className="orbit-shield">
          <Icon name="shield" />
        </span>
      </div>
      <div className="login-intro">
        <h1 id="role-picker-title">Выберите, какой экран открыть</h1>
      </div>
      <div
        className="account-list"
        role="group"
        aria-labelledby="role-picker-title"
      >
        {roleOptions.map((option) => (
          <button
            type="button"
            className={`account-card ${option.color}`}
            key={option.role}
            disabled={!name && option.role !== "MANAGER"}
            onClick={() => select(option.role)}
          >
            <span className="account-avatar">
              <Icon name={option.icon} />
            </span>
            <span className="account-copy">
              <strong>{option.label}</strong>
              <span className="account-name">
                {option.role === "MANAGER"
                  ? manager
                  : name
                    ? name + " · просмотр"
                    : "Сначала создайте профиль"}
              </span>
              <span className="account-description">{option.description}</span>
            </span>
            <span className="account-arrow">
              <Icon name="arrow" />
            </span>
          </button>
        ))}
      </div>
      <p className="login-note">
        <Icon name="shield" />
        Гостевой доступ менеджера
      </p>
    </main>
  );
}
