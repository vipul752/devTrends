import express from "express";

const articleRouter = express.Router();

import { getArticles } from "../controllers/articleController.js";

articleRouter.get("/", getArticles);

export default articleRouter;
