import { getJson } from '../api/client.js';
import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string; members?: unknown[] };
const load = () => getJson<{ teams?: Team[] }>('/api/teams').then((body) => body.teams ?? []);

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      load={load}
      emptyText="No teams created yet."
      renderItem={(team) => <><strong>{team.name}</strong>{team.mascot && ` (mascot: ${team.mascot})`} · {team.members?.length ?? 0} members</>}
    />
  );
}
