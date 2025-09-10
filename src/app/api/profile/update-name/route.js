import { NextResponse } from 'next/server';
import { pool } from '@/lib/db';
import { authAdmin } from '@/lib/firebase-admin';

async function verifyAuth(request) {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return { error: 'Unauthorized', status: 401 };
    }
    const idToken = authHeader.split('Bearer ')[1];
    try {
        const decodedToken = await authAdmin.verifyIdToken(idToken);
        return { uid: decodedToken.uid };
    } catch (error) {
        return { error: 'Invalid token', status: 403 };
    }
}

export async function POST(req) {
    const auth = await verifyAuth(req);
    if (auth.error) {
        return NextResponse.json({ message: auth.error }, { status: auth.status });
    }

    const { fullName } = await req.json();
    if (!fullName) {
        return NextResponse.json({ message: 'Full name is required' }, { status: 400 });
    }

    const client = await pool.connect();
    try {
        await client.query('UPDATE users SET full_name = $1 WHERE id = $2', [fullName, auth.uid]);
        await authAdmin.updateUser(auth.uid, { displayName: fullName });
        
        return NextResponse.json({ message: 'Profile updated successfully' });
    } catch (error) {
        console.error('API Error:', error);
        return NextResponse.json({ message: 'Failed to update profile' }, { status: 500 });
    } finally {
        client.release();
    }
}
