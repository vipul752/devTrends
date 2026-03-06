import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import userRouter from "./routes/userRoutes.js";
import articleRouter from "./routes/articleRoutes.js";
import bookmarkRouter from "./routes/bookmarkRoutes.js";

import { connectMongo } from "./config/mongo.js";
import { startCron } from "./jobs/cronJobs.js";
import { connectPostgres } from "./config/postgres.js";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

app.use("/users", userRouter);
app.use("/articles", articleRouter);
app.use("/bookmarks", bookmarkRouter);

const startServer = async () => {
  await connectMongo();
  await connectPostgres();
  await startCron();

  app.listen(3000, () => {
    console.log("Server running on port 3000");
  });
};

startServer();
