import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };
const load = () => getJson<{ activities?: Activity[] }>('/api/activities').then((body) => body.activities ?? []);

export default function Activities() {
  return (
    <CapabilityCard<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      load={load}
      emptyText="No activities recorded yet."
      renderItem={(activity) => <>{activity.type}: {activity.minutes} minutes, {activity.points} points</>}
    />
  );
}
