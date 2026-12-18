import { compileMDX } from "next-mdx-remote/rsc";
import matter from "gray-matter";
import blogSources from "@/content/generated/blog-source.json";
import { mdxComponents } from "@/components/mdx-components";
import rehypeSlug from "rehype-slug";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import remarkGfm from "remark-gfm";
import { createBlogMarkupPlugin, type TOCItem } from "@/lib/blog-markup";
export type { TOCItem } from "@/lib/blog-markup";

// Calculate reading time
function calculateReadingTime(content: string): string {
  const wordsPerMinute = 200;
  const words = content.trim().split(/\s+/).length;
  const minutes = Math.ceil(words / wordsPerMinute);
  return `${minutes} min read`;
}

export async function getMdxContent(slug: string) {
  const source = (blogSources as Record<string, string>)[slug];
  if (!source) throw new Error(`Unknown blog: ${slug}`);
  const { content, data } = matter(source);

  const toc: TOCItem[] = [];

  // Calculate reading time
  const readingTime = calculateReadingTime(content);

  const { content: mdxSource } = await compileMDX({
    source: content,
    options: {
      parseFrontmatter: false,
      mdxOptions: {
        remarkPlugins: [remarkGfm],
        rehypePlugins: [
          rehypeSlug,
          createBlogMarkupPlugin(toc),
          [
            rehypeAutolinkHeadings,
            {
              behavior: "wrap",
              properties: {
                className: ["anchor-link"],
              },
            },
          ],
        ],
      },
    },
    components: mdxComponents,
  });

  return {
    frontMatter: {
      title: data.title || "Untitled",
      summary: data.summary || "",
      publishedAt: data.publishedAt || new Date().toISOString(),
      updatedAt: data.updatedAt as string | undefined,
      author: data.author,
      readingTime: data.readingTime || readingTime,
    },
    mdxSource,
    toc,
  };
}

// Get all blog slugs for static generation
export function getAllBlogSlugs(): string[] {
  return Object.keys(blogSources);
}

// Get all blogs for listing
export function getAllBlogs() {
  const blogs = Object.entries(blogSources).map(([slug, source]) => {
    const { data } = matter(source);

    return {
      slug,
      title: data.title || "Untitled",
      summary: data.summary || "No summary available",
      publishedAt: data.publishedAt || new Date().toISOString(),
    };
  });

  // Sort by date (newest first)
  blogs.sort(
    (a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
  );

  return blogs;
}
