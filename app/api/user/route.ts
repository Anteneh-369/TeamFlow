import { getUser, getUserWithTeam } from '@/lib/db/queries';

export async function GET() {
  const user = await getUser();

  if (!user) {
    return Response.json(null);
  }

  const userWithTeam = await getUserWithTeam(user.id);

  return Response.json({
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    teamRole: userWithTeam?.teamRole ?? null
  });
}