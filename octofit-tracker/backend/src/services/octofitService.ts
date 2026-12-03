import { isObjectIdOrHexString } from 'mongoose';
import { Activity, Team, User, Workout } from '../models/index.js';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  const { userId, teamId, type, minutes } = (input ?? {}) as Record<string, unknown>;
  if (typeof userId !== 'string' || !isObjectIdOrHexString(userId)) throw httpError(400, 'userId must be a valid ID');
  if (typeof teamId !== 'string' || !isObjectIdOrHexString(teamId)) throw httpError(400, 'teamId must be a valid ID');
  if (typeof type !== 'string' || type.trim() === '') throw httpError(400, 'type is required');
  if (typeof minutes !== 'number' || !Number.isInteger(minutes) || minutes <= 0) throw httpError(400, 'minutes must be a positive whole number');

  const [userExists, teamExists] = await Promise.all([User.exists({ _id: userId }), Team.exists({ _id: teamId })]);
  if (!userExists) throw httpError(404, 'User not found');
  if (!teamExists) throw httpError(404, 'Team not found');

  const activity = await Activity.create({
    user: userId,
    team: teamId,
    type: type.trim(),
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
  return activity.toObject();
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  const { name, mascot, members = [] } = (input ?? {}) as Record<string, unknown>;
  if (typeof name !== 'string' || name.trim() === '') throw httpError(400, 'name is required');
  if (typeof mascot !== 'string' || mascot.trim() === '') throw httpError(400, 'mascot is required');
  if (!Array.isArray(members) || !members.every((id) => typeof id === 'string' && isObjectIdOrHexString(id))) {
    throw httpError(400, 'members must be an array of valid user IDs');
  }

  const memberIds = [...new Set(members as string[])];
  if ((await User.countDocuments({ _id: { $in: memberIds } })) !== memberIds.length) {
    throw httpError(404, 'One or more members were not found');
  }

  const team = await Team.create({ name: name.trim(), mascot: mascot.trim(), members: memberIds });
  return team.toObject();
}

export async function getLeaderboard() {
  const totals = await Team.aggregate<{ teamId: unknown; teamName: string; totalPoints: number }>([
    { $lookup: { from: Activity.collection.name, localField: '_id', foreignField: 'team', as: 'activities' } },
    { $project: { _id: 0, teamId: '$_id', teamName: '$name', totalPoints: { $sum: '$activities.points' } } },
    { $sort: { totalPoints: -1, teamName: 1 } },
  ]);
  return totals.map((entry, index) => ({ ...entry, rank: index + 1 }));
}

const activityFocus: Record<string, string> = {
  run: 'endurance',
  walk: 'endurance',
  cycle: 'endurance',
  swim: 'endurance',
  strength: 'strength',
  yoga: 'mobility',
  stretch: 'mobility',
};

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail.trim() }).lean();
  if (!user) throw httpError(404, 'User not found');

  const recentActivities = await Activity.find({ user: user._id }).sort({ occurredAt: -1 }).limit(10).lean();
  const minutesByFocus = new Map<string, { minutes: number; activityType: string }>();
  for (const activity of recentActivities) {
    const focus = activityFocus[activity.type?.toLowerCase() ?? ''];
    if (!focus) continue;
    const current = minutesByFocus.get(focus);
    minutesByFocus.set(focus, {
      minutes: (current?.minutes ?? 0) + (activity.minutes ?? 0),
      activityType: current?.activityType ?? activity.type ?? 'activity',
    });
  }

  const [recentFocus, recentPattern] = [...minutesByFocus].sort(([, a], [, b]) => b.minutes - a.minutes)[0] ?? [];
  const targetFocus = recentFocus ?? user.fitnessGoal;
  const matchReason = recentPattern
    ? `Matches your recent ${recentPattern.activityType} activity (${recentFocus} focus).`
    : `Matches your ${user.fitnessGoal} fitness goal.`;

  const workouts = await Workout.find().sort({ title: 1 }).lean();
  return workouts
    .map((workout) => {
      const matches = workout.focus === targetFocus;
      return { ...workout, reason: matches ? matchReason : `Adds variety with ${workout.focus} training.`, matches };
    })
    .sort((a, b) => Number(b.matches) - Number(a.matches))
    .map(({ matches: _matches, ...suggestion }) => suggestion);
}

export { User };
