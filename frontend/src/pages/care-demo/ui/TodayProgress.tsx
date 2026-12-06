import { ProgressCard } from "../../../shared/ui";
import { todayProgress } from "../model/today-progress";
import type { State } from "../model/care-records";

export function TodayProgress({
  state,
  onOpen,
}: {
  state: State;
  onOpen: () => void;
}) {
  const { total, completed, remaining } = todayProgress(state);
  return (
    <ProgressCard
      day={state.day}
      total={total}
      completed={completed}
      onOpen={onOpen}
      remainingLabel={`Осталось выполнить: ${remaining}. Лекарства, процедуры, визиты и уход.`}
    />
  );
}
