import { Activity, Team, User, Workout } from '../models/index.js';
import mongoose from 'mongoose';

function httpError(status: number, message: string) {
  return Object.assign(new Error(message), { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

export async function listActivities() {
  return Activity.find().lean();
}

export async function createActivity(input: unknown) {
  if (!isRecord(input)) throw httpError(400, 'Invalid activity');
  const { userId, teamId, type, minutes } = input;
  if (
    typeof userId !== 'string'
    || typeof teamId !== 'string'
    || typeof type !== 'string'
    || typeof minutes !== 'number'
    || !Number.isFinite(minutes)
    || minutes <= 0
  ) {
    throw httpError(400, 'Activity requires userId, teamId, type, and positive minutes');
  }
  if (!mongoose.isValidObjectId(userId) || !mongoose.isValidObjectId(teamId)) {
    throw httpError(400, 'Activity references must be valid IDs');
  }
  const [user, team] = await Promise.all([
    User.findById(userId).lean(),
    Team.findById(teamId).lean(),
  ]);
  if (!user) throw httpError(404, 'User not found');
  if (!team) throw httpError(404, 'Team not found');
  return Activity.create({
    user: user._id,
    team: team._id,
    type,
    minutes,
    points: minutes,
    occurredAt: new Date(),
  });
}

export async function listTeams() {
  return Team.find().lean();
}

export async function createTeam(input: unknown) {
  if (!isRecord(input) || typeof input.name !== 'string' || input.name.trim() === '') {
    throw httpError(400, 'Team name is required');
  }
  const mascot = typeof input.mascot === 'string' ? input.mascot : '';
  const memberIds = Array.isArray(input.members)
    ? input.members.filter((id): id is string => typeof id === 'string' && mongoose.isValidObjectId(id))
    : [];
  return Team.create({
    name: input.name.trim(),
    mascot,
    members: memberIds,
  });
}

export async function getLeaderboard() {
  const totals = await Activity.aggregate([
    { $group: { _id: '$team', totalPoints: { $sum: '$points' } } },
  ]);
  const teams = await Team.find({ _id: { $in: totals.map((entry) => entry._id) } }).lean();
  const teamNames = new Map(teams.map((team) => [team._id.toString(), team.name]));
  return totals
    .map((entry) => ({
      teamName: teamNames.get(entry._id.toString()) ?? 'Unknown team',
      totalPoints: entry.totalPoints,
    }))
    .sort((left, right) => right.totalPoints - left.totalPoints)
    .map((entry, index) => ({ ...entry, rank: index + 1 }));
}

export async function suggestWorkouts(userEmail: string) {
  const user = await User.findOne({ email: userEmail }).lean();
  if (!user) throw httpError(404, 'User not found');
  const recentActivity = await Activity.findOne({ user: user._id }).sort({ occurredAt: -1 }).lean();
  const activityFocus: Record<string, string> = {
    run: 'endurance',
    cycle: 'endurance',
    walk: 'mobility',
    strength: 'strength',
  };
  const preferredFocus = activityFocus[recentActivity?.type ?? ''] ?? user.fitnessGoal;
  const workouts = await Workout.find().lean();
  const withReasons = workouts.map((workout) => {
    const matches = workout.focus === preferredFocus;
    const reason = matches
      ? `Recommended for ${recentActivity?.type ?? user.fitnessGoal} activity and your ${preferredFocus} goal`
      : `Alternative workout for ${preferredFocus} training`;
    return { ...workout, reason };
  });
  return withReasons.sort((left, right) => {
    if (left.focus === preferredFocus && right.focus !== preferredFocus) return -1;
    if (right.focus === preferredFocus && left.focus !== preferredFocus) return 1;
    return 0;
  });
}

export { User };
