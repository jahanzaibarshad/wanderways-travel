import app from './src/app.js';
import { connectDatabase } from './src/config/database.js';

// Vercel owns the HTTP listener; connect before exposing the API.
await connectDatabase();
export default app;
