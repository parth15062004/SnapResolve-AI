# SnapResolve AI

SnapResolve AI turns citizen-uploaded incident photos and GPS context into structured civic reports, spatial clusters, and live dispatch telemetry in one workflow.

## Features

- AI Triage: Uses Gemini-backed image analysis to classify civic issues, generate technical descriptions, and assign severity.
- Spatial Clustering: Groups nearby reports into shared campaigns using GPS-aware clustering logic.
- Real-time Telemetry: Streams report status changes from Pending to Assigned to Resolved so judges can see the dispatch lifecycle.

## Tech Stack

- React
- TypeScript
- Firebase Firestore and Authentication
- Gemini API
- Vite
- Express with tsx for the local backend triage service

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Create a root `.env` file and configure the required variables:

```bash
GEMINI_API_KEY=your_gemini_api_key
VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

3. Start the app:

```bash
npm run dev
```

## Build

For a production check, run:

```bash
npm run build
```

The current Vite and TypeScript setup is compatible with the standard build flow. No production config change is required at this time.

## Notes

- The backend reads `GEMINI_API_KEY` from `process.env`.
- The frontend reads Firebase values from `import.meta.env`.
- No hardcoded service keys should remain in application code.
