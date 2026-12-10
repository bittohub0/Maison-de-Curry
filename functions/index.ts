/**
 * Firebase Cloud Functions v2 reference templates for Blaze-tier deployments.
 * Deploy via `firebase deploy --only functions` after initializing `functions/package.json`.
 */

/*
import { onDocumentCreated } from 'firebase-functions/v2/firestore';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

initializeApp();
const db = getFirestore('ai-studio-maisondecurry-f4df572b-6c74-4c7b-9e1c-bd4affd4fbdc');

export const onEnquiryCreated = onDocumentCreated('enquiries/{enquiryId}', async (event) => {
  const data = event.data?.data();
  if (!data) return;

  await db.collection('auditLogs').add({
    actorUid: 'system-function',
    actorEmail: 'system@maisondecurry.com',
    action: 'ENQUIRY_RECEIVED',
    collectionName: 'enquiries',
    documentId: event.params.enquiryId,
    summary: `New ${data.enquiryType} enquiry received from ${data.name}`,
    createdAt: FieldValue.serverTimestamp(),
  });
});

export const archiveExpiredEvents = onSchedule('every 24 hours', async () => {
  const nowIso = new Date().toISOString();
  const snap = await db.collection('events').where('status', '==', 'upcoming').get();
  const batch = db.batch();
  snap.docs.forEach((docSnap) => {
    const endDate = docSnap.data().endDate;
    if (endDate && endDate < nowIso) {
      batch.update(docSnap.ref, { status: 'past', updatedAt: FieldValue.serverTimestamp() });
    }
  });
  await batch.commit();
});
*/
export {};
