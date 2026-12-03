import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = { title: string; reason: string };
const demoUserEmail = 'mona@example.com';
const select = (body: unknown) => (body as { suggestions?: Suggestion[] }).suggestions;

export default function Workouts() {
  return (
    <CapabilityCard<Suggestion>
      title="Workout suggestions"
      description={`Recommend workouts from activity patterns for ${demoUserEmail}.`}
      path={`/api/workouts/suggestions/${encodeURIComponent(demoUserEmail)}`}
      select={select}
      emptyText="No workout suggestions yet."
      renderItem={(suggestion) => <><strong>{suggestion.title}</strong> — {suggestion.reason}</>}
    />
  );
}
