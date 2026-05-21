import { NextRequest } from 'next/server';
import {
  createUser,
  findUserByEmail,
  publicUser,
  setSessionCookie,
  validateSignUp,
} from '@/lib/auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  let body: { name?: string; email?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return Response.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  const errors = validateSignUp(body);
  if (Object.keys(errors).length > 0) {
    return Response.json({ errors }, { status: 422 });
  }

  const email = (body.email || '').trim();
  if (await findUserByEmail(email)) {
    return Response.json(
      { errors: { email: 'An account with this email already exists.' } },
      { status: 409 }
    );
  }

  try {
    const user = await createUser({
      name: (body.name || '').trim(),
      email,
      password: body.password || '',
    });
    setSessionCookie(user.id);
    return Response.json({ user: publicUser(user) }, { status: 201 });
  } catch (err: any) {
    return Response.json(
      { error: err?.message || 'Sign up failed' },
      { status: 500 }
    );
  }
}
