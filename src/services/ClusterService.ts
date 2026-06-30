// src/services/ClusterService.ts
import { db } from '../firebase';
import { collection, getDocs, doc, updateDoc } from 'firebase/firestore';
import { GPSCoordinates, Report } from '../types';

export function formatDynamicLocation(coords: GPSCoordinates | null | undefined): string {
  if (!coords || typeof coords.latitude !== 'number' || typeof coords.longitude !== 'number') {
    return 'Coordinates pending';
  }

  return `Coordinates: ${coords.latitude.toFixed(6)}, ${coords.longitude.toFixed(6)}`;
}

/**
 * Calculates the distance between two GPS coordinates in meters using the Haversine formula.
 */
function getDistanceInMeters(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth's radius in meters
  const phi1 = (lat1 * Math.PI) / 180;
  const phi2 = (lat2 * Math.PI) / 180;
  const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
  const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

  const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) *
            Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c;
}

/**
 * Generates a clean, camel-case campaign hashtag based on the municipal ward name.
 */
export function generateCampaignHashtag(wardName: string): string {
  if (!wardName) return '#FixPuneRoads';

  if (wardName.toLowerCase().startsWith('coordinates:')) {
    const coordinateMatch = wardName.match(/coordinates:\s*([-0-9.]+),\s*([-0-9.]+)/i);
    if (coordinateMatch) {
      const latTag = coordinateMatch[1].replace('-', 'Neg').replace(/\./g, 'p');
      const lngTag = coordinateMatch[2].replace('-', 'Neg').replace(/\./g, 'p');
      return `#FixLat${latTag}Lng${lngTag}`;
    }

    return '#FixCoordinates';
  }
  
  // Split by spaces, hyphens, slashes, or commas
  const parts = wardName.split(/[\s\-\,\/]+/);
  const meaningfulWords = parts.filter(word => {
    const w = word.toLowerCase().trim();
    // Exclude common generic administrative words
    return (
      w !== '' &&
      w !== 'ward' &&
      w !== 'zone' &&
      w !== 'corporation' &&
      w !== 'municipal' &&
      w !== 'pmc' &&
      w !== 'pcmc' &&
      w !== 'office' &&
      w !== 'district' &&
      /^[a-zA-Z]+$/.test(w)
    );
  });
  
  if (meaningfulWords.length > 0) {
    const camelCase = meaningfulWords
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join('');
    return `#Fix${camelCase}`;
  }
  
  return '#FixPuneRoads';
}

export class ClusterService {
  /**
   * Scans Firestore reports to find if any report exists within 50 meters.
   * If yes, joins that cluster/campaign. If no, starts a new cluster.
   */
  static async findOrCreateCluster(
    coords: GPSCoordinates,
    locationLabel: string
  ): Promise<{ clusterId: string; campaignHashtag: string; isClustered: boolean }> {
    try {
      const reportsSnapshot = await getDocs(collection(db, 'reports'));
      const existingReports: Report[] = [];
      
      reportsSnapshot.forEach(docSnap => {
        existingReports.push({ id: docSnap.id, ...docSnap.data() } as Report);
      });

      // Look for a report within 50 meters
      const neighboringReport = existingReports.find(report => {
        if (!report.gps || typeof report.gps.latitude !== 'number' || typeof report.gps.longitude !== 'number') {
          return false;
        }
        const dist = getDistanceInMeters(
          coords.latitude,
          coords.longitude,
          report.gps.latitude,
          report.gps.longitude
        );
        return dist <= 50; // Within 50 meters
      });

      if (neighboringReport) {
        let clusterId = neighboringReport.clusterId;
        let campaignHashtag = neighboringReport.campaignHashtag;

        // If the neighboring report didn't have cluster info, establish it retrospectively
        if (!clusterId) {
          clusterId = `cluster-${Math.random().toString(36).substring(2, 9)}`;
          campaignHashtag = neighboringReport.campaignHashtag || generateCampaignHashtag(locationLabel);
          
          // Retrospectively update the neighbor to form the group
          try {
            const neighborRef = doc(db, 'reports', neighboringReport.id!);
            await updateDoc(neighborRef, {
              clusterId,
              campaignHashtag,
              isClustered: true
            });
          } catch (err) {
            console.error("Failed to retrospectively update neighboring report cluster status:", err);
          }
        }

        return {
          clusterId: clusterId!,
          campaignHashtag: campaignHashtag!,
          isClustered: true
        };
      }

      // No neighbor found within 50m, start a new distinct cluster/hashtag
      const newClusterId = `cluster-${Math.random().toString(36).substring(2, 9)}`;
      const newHashtag = generateCampaignHashtag(locationLabel);

      return {
        clusterId: newClusterId,
        campaignHashtag: newHashtag,
        isClustered: false // Single for now, becomes clustered when someone joins
      };
    } catch (error) {
      console.error("Error in ClusterService scanning:", error);
      // Fail-safe default
      return {
        clusterId: `cluster-fail-${Math.random().toString(36).substring(2, 5)}`,
        campaignHashtag: generateCampaignHashtag(locationLabel),
        isClustered: false
      };
    }
  }
}
