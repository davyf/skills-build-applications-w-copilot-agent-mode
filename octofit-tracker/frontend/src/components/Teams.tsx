import { CapabilityCard } from './CapabilityCard.js';

type Team = { name: string; mascot?: string; members?: unknown[] };
const select = (body: unknown) => (body as { teams?: Team[] }).teams;

export default function Teams() {
  return (
    <CapabilityCard<Team>
      title="Teams"
      description="Manage teams and members."
      path="/api/teams"
      select={select}
      emptyText="No teams created yet."
      renderItem={(team) => <><strong>{team.name}</strong>{team.mascot && ` (mascot: ${team.mascot})`} · {team.members?.length ?? 0} members</>}
    />
  );
}
