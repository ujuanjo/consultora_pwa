import { Provider } from '@nestjs/common';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import * as path from 'node:path';

export const FirebaseAdminProvider: Provider = {

    provide: 'FIREBASE_ADMIN',

    useFactory: () => {

        const serviceAccountPath = path.resolve(
            process.cwd(),
            'firebase-adminsdk.json',
        );
        
        return getApps().length
            ? getApps()[0]
            : initializeApp({ credential: cert(serviceAccountPath) });
    }
}
