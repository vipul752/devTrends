import cron from "node-cron";
import { fetchAllBlogs } from "../services/fetchBlogs.js";

export const startCron = async () => {
  // Fetch immediately on startup
  console.log("Fetching blogs on startup...");
  await fetchAllBlogs();

  // Then fetch every hour
  cron.schedule("0 * * * *", async () => {
    console.log("Scheduled blog fetch...");
    await fetchAllBlogs();
  });
};
