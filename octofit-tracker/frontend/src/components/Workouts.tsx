import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Suggestion = { title: string; reason: string };
const demoUserEmail = 'mona@example.com';
const load = () => getJson<{ suggestions?: Suggestion[] }>(`/api/workouts/suggestions/${encodeURIComponent(demoUserEmail)}`).then((body) => body.suggestions ?? []);

export default function Workouts() {
  return (
    <CapabilityCard<Suggestion>
      title="Workout suggestions"
      description={`Recommend workouts from activity patterns for ${demoUserEmail}.`}
      load={load}
      emptyText="No workout suggestions yet."
      renderItem={(suggestion) => <><strong>{suggestion.title}</strong> — {suggestion.reason}</>}
    />
  );
}
