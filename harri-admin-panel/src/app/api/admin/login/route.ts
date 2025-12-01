import { NextResponse } from 'next/server';
import { readUsers, writeUsers, verifyPassword, hashPassword, signToken } from '../utils';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, password } = body;
    if (!email || !password) {
      return NextResponse.json({ message: 'Email and password are required' }, { status: 400 });
    }

    const users = await readUsers();
    const user = users.find((u: any) => String(u.email).toLowerCase() === String(email).toLowerCase());
    if (!user) {
      return NextResponse.json({ message: 'Admin not found' }, { status: 404 });
    }

    const ok = verifyPassword(password, user.password_hash);
    if (!ok) {
      return NextResponse.json({ message: 'Invalid credentials' }, { status: 401 });
    }

    // If password was stored in plain text, re-hash it and persist
    if (!user.password_hash.includes(':')) {
      user.password_hash = hashPassword(password);
      await writeUsers(users);
    }

    // update last_login
    user.last_login = new Date().toISOString();
    await writeUsers(users);

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    const res = {
      token,
      _id: user.id,
      name: user.full_name || user.username,
      phone: user.phone || '',
      email: user.email,
      image: user.image || '',
      role: user.role || 'Admin',
    };

    return NextResponse.json(res);
  } catch (err: any) {
    return NextResponse.json({ message: 'Server error', error: String(err) }, { status: 500 });
  }
}
