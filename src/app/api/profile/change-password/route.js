import { NextResponse } from 'next/server';
import { authAdmin } from '@/lib/firebase-admin';
import { getAuth } from "firebase/auth";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { pool } from '@/lib/db';
import { createAuditLog } from '@/lib/audit-log';

async function verifyAuthAndGetEmail(request) {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return { error: 'Unauthorized', status: 401 };
    }
    const idToken = authHeader.split('Bearer ')[1];
    try {
        const decodedToken = await authAdmin.verifyIdToken(idToken);
        return { uid: decodedToken.uid, email: decodedToken.email };
    } catch (error) {
        console.error('API Error:', error);
        if (error.code && error.code.startsWith('auth/')) {
            switch (error.code) {
                case 'auth/id-token-expired':
                    return { error: 'Token expired. Please sign in again.', status: 401 };
                case 'auth/id-token-revoked':
                    return { error: 'Token has been revoked. Please sign in again.', status: 401 };
                case 'auth/invalid-id-token':
                    return { error: 'Invalid token.', status: 401 };
                default:
                    return { error: 'Authentication error.', status: 401 };
            }
        }
        return { error: 'Invalid token', status: 403 };
    }
}


export async function POST(req) {
    const authDetails = await verifyAuthAndGetEmail(req);
    if (authDetails.error) {
        return NextResponse.json({ message: authDetails.error }, { status: authDetails.status });
    }

    const { currentPassword, newPassword } = await req.json();
    if (!currentPassword || !newPassword) {
        return NextResponse.json({ message: 'All password fields are required' }, { status: 400 });
    }

    try {
        // Firebase Admin SDK cannot directly verify a user's password.
        // We must use the client SDK for re-authentication.
        // This is a trade-off for security.
        await signInWithEmailAndPassword(auth, authDetails.email, currentPassword);
        
        // If re-authentication is successful, update the password using the Admin SDK.
        await authAdmin.updateUser(authDetails.uid, {
            password: newPassword,
        });

        const userId = authDetails.uid;
        
        const client = await pool.connect();
        try {
            const userResult = await client.query('SELECT email, organization_id FROM users WHERE id = $1', [userId]);
            const user = userResult.rows[0];

            await createAuditLog({
                actorId: userId,
                actorEmail: user.email,
                organizationId: user.organization_id,
                action: 'user.password.changed',
                details: {}
            });
        } finally {
            client.release();
        }

        return NextResponse.json({ message: 'Password updated successfully' });
    } catch (error) {
        console.error('Password Change Error:', error);
        if (error.code === 'auth/wrong-password' || error.code === 'auth/invalid-credential') {
            return NextResponse.json({ message: 'The current password you entered is incorrect.' }, { status: 401 });
        }
        return NextResponse.json({ message: 'Failed to change password.' }, { status: 500 });
    }
}
