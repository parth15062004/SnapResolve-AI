// src/services/MockGateway.ts
import { db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';

export class MockGateway {
  /**
   * Submits a grievance ticket to the simulated municipal government gateway.
   * Returns a promise resolving to a unique Grievance ID immediately,
   * then registers async timeouts to automatically step through the resolution lifecycle in the background.
   */
  static submitGrievance(reportId: string): Promise<string> {
    const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
    const grievanceId = `GRV-2026-${randomSuffix}`;

    // 1. Stage 1 (Immediate submission): Report is committed as 'Pending'

    // 2. Stage 2 (Submitted -> In-Progress / Assigned) after 15 seconds
    setTimeout(async () => {
      try {
        const reportRef = doc(db, 'reports', reportId);
        await updateDoc(reportRef, {
          status: 'Assigned'
        });
      } catch (error) {
        console.error("[MOCK GATEWAY] Error simulating transition to Assigned:", error);
      }
    }, 15000);

    // 3. Stage 3 (In-Progress -> Resolved) after 30 seconds
    setTimeout(async () => {
      try {
        const reportRef = doc(db, 'reports', reportId);
        // Generate a random resolution duration in hours for demo aggregation purposes (e.g. 4 to 36 hours)
        const randomResolutionHours = Math.floor(4 + Math.random() * 32);
        await updateDoc(reportRef, {
          status: 'Resolved',
          resolutionTimeHours: randomResolutionHours
        });
      } catch (error) {
        console.error("[MOCK GATEWAY] Error simulating transition to Resolved:", error);
      }
    }, 30000);

    return Promise.resolve(grievanceId);
  }
}
