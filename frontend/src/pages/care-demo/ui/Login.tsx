import { BrandLogo } from "../../../shared/ui/brand-logo";
import { accounts } from "../model/family-care";
import { Icon } from "../../../shared/ui";
import type { AccountId } from "../model/care-records";
export function Login({ onSelect }: { onSelect: (id: AccountId) => void }) {
  return (
    <main className="login-page">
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
        <p className="eyebrow">РЯДОМ, ДАЖЕ НА РАССТОЯНИИ</p>
        <p>Выберите, под каким аккаунтом войти</p>
      </div>
      <div className="account-list" aria-label="Выбор аккаунта">
        {accounts.map((a) => (
          <button
            key={a.id}
            className={`account-card ${a.color}`}
            onClick={() => onSelect(a.id)}
          >
            <span className="account-avatar">
              <Icon name={a.icon} />
            </span>
            <span className="account-copy">
              <strong>{a.role}</strong>
              <span className="account-name">{a.name}</span>
              <span className="account-description">{a.description}</span>
            </span>
            <span className="account-arrow">
              <Icon name="arrow" />
            </span>
          </button>
        ))}
      </div>
      <p className="login-note">
        <Icon name="shield" />
        Вход в один клик, без логина и пароля
      </p>
      <p className="login-footer">План лечения, приёмы и запасы лекарств</p>
    </main>
  );
}
