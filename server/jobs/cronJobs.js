import cron from "node-cron";
import { fetchAllBlogs } from "../services/fetchBlogs.js";
import { updateAllScores } from "../services/scoringService.js";

let isRunning = false;

const runFetch = async () => {
  if (isRunning) {
    console.log("Fetch already running. Skipping...");
    return;
  }

  try {
    isRunning = true;
    console.log("Starting blog fetch...");

    const start = Date.now();

    await fetchAllBlogs();

    // Update scores after fetching new articles
    await updateAllScores();

    const duration = ((Date.now() - start) / 1000).toFixed(2);
    console.log(`Blog fetch completed in ${duration}s`);
  } catch (error) {
    console.error("Blog fetch failed:", error.message);
  } finally {
    isRunning = false;
  }
};

// Update scores every 30 minutes (separate from fetch)
const runScoreUpdate = async () => {
  try {
    console.log("Running periodic score update...");
    await updateAllScores();
  } catch (error) {
    console.error("Score update failed:", error.message);
  }
};

export const startCron = () => {
  console.log("Starting cron scheduler...");

  // Run once on startup (non-blocking)
  runFetch();

  // Fetch new articles every hour at minute 0
  cron.schedule("0 * * * *", runFetch, {
    scheduled: true,
    timezone: "UTC",
  });

  // Update scores every 30 minutes
  cron.schedule("*/30 * * * *", runScoreUpdate, {
    scheduled: true,
    timezone: "UTC",
  });
};
