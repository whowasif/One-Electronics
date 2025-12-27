import { NextResponse } from 'next/server';
import { readUsers, writeUsers, hashPassword, signToken } from '../utils';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, password } = body;
    if (!email || !password || !name) {
      return NextResponse.json({ message: 'Name, email and password are required' }, { status: 400 });
    }

    const users = await readUsers();
    const exists = users.find((u: any) => String(u.email).toLowerCase() === String(email).toLowerCase());
    if (exists) {
      return NextResponse.json({ message: 'Admin already exists with this email' }, { status: 409 });
    }

    const id = Date.now().toString();
    const user = {
      id,
      username: name.replace(/\s+/g, '').toLowerCase(),
      email,
      phone: '',
      image: '',
      password_hash: hashPassword(password),
      full_name: name,
      role: 'Admin',
      is_active: true,
      last_login: new Date().toISOString(),
      created_at: new Date().toISOString(),
    };

    users.push(user);
    await writeUsers(users);

    const token = signToken({ id: user.id, email: user.email, role: user.role });

    const res = {
      token,
      _id: user.id,
      name: user.full_name,
      phone: user.phone ?? '',
      email: user.email,
      image: user.image ?? '',
      role: user.role,
    };

    return NextResponse.json(res);
  } catch (err: any) {
    return NextResponse.json({ message: 'Server error', error: String(err) }, { status: 500 });
  }
}
