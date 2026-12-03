import { CapabilityCard } from './CapabilityCard.js';

type Entry = { teamName: string; totalPoints: number; rank: number };
const select = (body: unknown) => (body as { leaderboard?: Entry[] }).leaderboard;

export default function Leaderboard() {
  return (
    <CapabilityCard<Entry>
      title="Leaderboard"
      description="Compare team point totals."
      path="/api/leaderboard"
      select={select}
      emptyText="No leaderboard scores yet."
      renderItem={(entry) => <>#{entry.rank} {entry.teamName}: {entry.totalPoints} points</>}
    />
  );
}
