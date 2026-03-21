import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import analyzeRoute from "./routes/analyze.js";

dotenv.config();

const app = express();
 
app.use(cors());
// Increase JSON limit to handle large resumes
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

// Debug middleware - log ALL requests
app.use((req, res, next) => {
  console.log(`📡 [${new Date().toISOString()}] ${req.method} ${req.path}`);
  console.log(`   Content-Type: ${req.get('content-type')}`);
  if (Object.keys(req.body).length > 0) {
    console.log(`   Body keys: ${Object.keys(req.body).join(', ')}`);
  }
  next();
});

app.use("/analyze", analyzeRoute);

console.log("API KEY:", process.env.OPENAI_API_KEY ? "Loaded" : "Missing");
console.log("MOCK_LLM:", process.env.MOCK_LLM || "Not set");

// Graceful error handling
process.on('uncaughtException', (err) => {
  console.error('❌ UNCAUGHT EXCEPTION:', err.message);
  console.error(err.stack);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('❌ UNHANDLED REJECTION at:', promise, 'reason:', reason);
});

const server = app.listen(8005, () => {
    console.log("✅ Server running on http://localhost:8005");
});

// Handle server errors
server.on('error', (err) => {
  console.error('❌ SERVER ERROR:', err.message);
});