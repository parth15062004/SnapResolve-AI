import 'dotenv/config';

// server.ts
import express from 'express';
import path from 'path';
import fs from 'fs';
import cors from 'cors';
import multer from 'multer';
import { createServer as createViteServer } from 'vite';
import { TriageService } from './server/triageService.js';

// Ensure uploads directory exists
const UPLOADS_DIR = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Initialize Services
  const triageService = new TriageService();

  // Middleware
  app.use(cors());
  app.use(express.json());

  // Static serving for uploaded files
  app.use('/uploads', express.static(UPLOADS_DIR));

  // Configure Multer for local disk storage of uploaded report images
  const storage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, UPLOADS_DIR);
    },
    filename: (req, file, cb) => {
      const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
      const ext = path.extname(file.originalname) || '.jpg';
      cb(null, 'report-' + uniqueSuffix + ext);
    }
  });
  const upload = multer({ storage: storage });

  // API Endpoints
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', service: 'SnapResolve AI Backend' });
  });

  /**
   * Endpoint to triage civic issue reports.
   * Receives an image file, description, and GPS coordinates to process through Gemini 3.5 Flash.
   */
  app.post('/api/report', upload.single('image'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: 'Image file is required.' });
      }

      const description = req.body.description || '';
      const latitude = parseFloat(req.body.latitude) || 18.5204; // Default Pune Latitude
      const longitude = parseFloat(req.body.longitude) || 73.8567; // Default Pune Longitude

      // Read file buffer for Gemini API
      const filePath = req.file.path;
      const fileBuffer = fs.readFileSync(filePath);
      const mimeType = req.file.mimetype;

      // Call triage service with image, description and coordinates
      const triageResult = await triageService.triageIssue(
        fileBuffer,
        mimeType,
        description,
        latitude,
        longitude
      );

      // Construct final report payload
      // Provide relative URL to access the uploaded image
      const imageUrl = `/uploads/${req.file.filename}`;

      res.status(200).json({
        success: true,
        imageUrl: imageUrl,
        triage: triageResult
      });
    } catch (error: any) {
      console.error('Error handling report endpoint:', error);
      res.status(500).json({
        error: 'Failed to process report image.',
        details: error?.message || String(error)
      });
    }
  });

  // Serve Frontend
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.info(`[SnapResolve AI] Server running on http://localhost:${PORT}`);
  });
}

startServer();
