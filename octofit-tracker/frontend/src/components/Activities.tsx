import { CapabilityCard } from './CapabilityCard.js';

type Activity = { type: string; minutes: number; points: number };
const select = (body: unknown) => (body as { activities?: Activity[] }).activities;

export default function Activities() {
  return (
    <CapabilityCard<Activity>
      title="Activities"
      description="Track student activity minutes and points."
      path="/api/activities"
      select={select}
      emptyText="No activities recorded yet."
      renderItem={(activity) => <>{activity.type}: {activity.minutes} minutes, {activity.points} points</>}
    />
  );
}
