import type { FormEvent } from "react";
import { Button } from "../../../shared/ui";

export const roles = {
  MANAGER: "Менеджер",
  CAREGIVER: "Помощник",
  PATIENT: "Подопечный",
};
export type Run = (action: () => Promise<void>) => Promise<void>;

export function fields(event: FormEvent<HTMLFormElement>) {
  event.preventDefault();
  const data = new FormData(event.currentTarget);
  return (name: string) => String(data.get(name) ?? "").trim();
}

export function ReadProblem({
  error,
  retry,
}: {
  error: string;
  retry: () => void;
}) {
  return (
    <div className="tracking-error">
      <p role="alert">{error}</p>
      <Button kind="white" onClick={retry}>
        Повторить
      </Button>
    </div>
  );
}
