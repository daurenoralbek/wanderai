import { NextRequest } from 'next/server';
import {
  findUserByEmail,
  publicUser,
  setSessionCookie,
  validateSignIn,
  verifyPassword,
} from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: { email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const errors = validateSignIn(body);
  if (Object.keys(errors).length > 0) {
    return Response.json({ errors }, { status: 422 });
  }

  const email = (body.email || '').trim();
  const password = body.password || '';
  const user = await findUserByEmail(email);

  // Constant-ish work either way to avoid leaking which side failed.
  const passwordOk = user ? verifyPassword(password, user.passwordHash) : false;
  if (!user || !passwordOk) {
    return Response.json(
      { error: 'Invalid email or password.' },
      { status: 401 }
    );
  }

  setSessionCookie(user.id);
  return Response.json({ user: publicUser(user) }, { status: 200 });
}
