import cron from "node-cron";
import { fetchDevBlogs } from "../services/fetchBlogs.js";

export const startCron = async () => {
  // Fetch immediately on startup
  console.log("Fetching blogs on startup...");
  await fetchDevBlogs();

  // Then fetch every hour
  cron.schedule("0 * * * *", async () => {
    console.log("Fetching blogs...");
    await fetchDevBlogs();
  });
};
