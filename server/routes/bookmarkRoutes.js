import express from "express";

const bookmarkRouter = express.Router();

import {
  addBookmark,
  getBookmarks,
} from "../controllers/bookmarkController.js";

bookmarkRouter.post("/", addBookmark);
bookmarkRouter.get("/:userId", getBookmarks);

export default bookmarkRouter;
