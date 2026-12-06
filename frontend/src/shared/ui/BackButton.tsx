import { IconButton } from "./components";

export function BackButton({ onClick }: { onClick: () => void }) {
  return (
    <IconButton
      icon="back"
      className="back-button"
      aria-label="Назад"
      onClick={onClick}
    />
  );
}
