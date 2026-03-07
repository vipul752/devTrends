import axios from "axios";
import * as cheerio from "cheerio";

/**
 * Scrape article content from URL
 * Different sites have different selectors
 */
export async function scrapeArticle(url) {
  try {
    const { data } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36",
      },
      timeout: 10000,
    });

    const $ = cheerio.load(data);

    // Remove unwanted elements
    $("script").remove();
    $("style").remove();
    $("nav").remove();
    $("header").remove();
    $("footer").remove();
    $(".sidebar").remove();
    $(".comments").remove();
    $(".advertisement").remove();
    $('[class*="ad-"]').remove();
    $('[class*="social"]').remove();
    $('[class*="share"]').remove();

    // Try different selectors based on common article structures
    let content = null;

    // Dev.to
    if (url.includes("dev.to")) {
      content = $("#article-body").html();
    }
    // Medium (limited access)
    else if (url.includes("medium.com")) {
      content = $("article").html();
    }
    // FreeCodeCamp
    else if (url.includes("freecodecamp.org")) {
      content = $(".post-content").html() || $("article").html();
    }
    // Hashnode
    else if (url.includes("hashnode")) {
      content = $(".article-content").html() || $("article").html();
    }
    // Generic fallback
    else {
      content =
        $("article").html() ||
        $('[class*="article"]').first().html() ||
        $('[class*="content"]').first().html() ||
        $('[class*="post"]').first().html() ||
        $("main").html();
    }

    // Clean up the content
    if (content) {
      const $content = cheerio.load(content);

      // Remove inline styles
      $content("*").removeAttr("style");

      // Clean up links to be absolute
      $content("a").each((_, el) => {
        const href = $content(el).attr("href");
        if (href && href.startsWith("/")) {
          const urlObj = new URL(url);
          $content(el).attr("href", `${urlObj.origin}${href}`);
        }
      });

      // Clean up images to be absolute
      $content("img").each((_, el) => {
        const src = $content(el).attr("src");
        if (src && src.startsWith("/")) {
          const urlObj = new URL(url);
          $content(el).attr("src", `${urlObj.origin}${src}`);
        }
      });

      content = $content.html();
    }

    return content;
  } catch (err) {
    console.error(`Failed to scrape ${url}:`, err.message);
    return null;
  }
}

/**
 * Extract author from article page
 */
export async function extractAuthor(url) {
  try {
    const { data } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36",
      },
      timeout: 5000,
    });

    const $ = cheerio.load(data);

    // Try different author selectors
    const author =
      $('[rel="author"]').text().trim() ||
      $('[class*="author"]').first().text().trim() ||
      $('meta[name="author"]').attr("content") ||
      $('meta[property="article:author"]').attr("content") ||
      null;

    return author;
  } catch (err) {
    return null;
  }
}
