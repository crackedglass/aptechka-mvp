import { Icon } from "./components";

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <button type="button" className="icon-btn back-button" aria-label="Назад" onClick={onClick}>
      <Icon name="back" />
    </button>
  );
}
