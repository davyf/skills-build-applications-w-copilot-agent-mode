import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Entry = { teamName: string; totalPoints: number; rank: number };
const load = () => getJson<{ leaderboard?: Entry[] }>('/api/leaderboard').then((body) => body.leaderboard ?? []);

export default function Leaderboard() {
  return (
    <CapabilityCard<Entry>
      title="Leaderboard"
      description="Compare team point totals."
      load={load}
      emptyText="No leaderboard scores yet."
      renderItem={(entry) => <>#{entry.rank} {entry.teamName}: {entry.totalPoints} points</>}
    />
  );
}
