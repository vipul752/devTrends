import axios from "axios";
import Article from "../models/Article.js";

export const fetchDevBlogs = async () => {
  const res = await axios.get("https://dev.to/api/articles?tag=javascript");

  for (const blog of res.data) {
    await Article.updateOne(
      { url: blog.url },
      {
        title: blog.title,
        summary: blog.description,
        url: blog.url,
        image: blog.cover_image,
        source: "Dev.to",
        tags: blog.tag_list,
        publishedAt: blog.published_at,
      },
      { upsert: true },
    );
  }
};
