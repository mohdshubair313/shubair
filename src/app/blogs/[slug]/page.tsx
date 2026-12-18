import { BlogContent } from "@/components/blog/BlogContent";
import { getAllBlogSlugs } from "@/lib/getMdxContent";
import blogSources from "@/content/generated/blog-source.json";
import matter from "gray-matter";
import AttentionBlog from "@/content/generated/AOYN_PAPER.mdx";
import HarnessBlog from "@/content/generated/HarnessEngineering.mdx";
import LangchainBlog from "@/content/generated/langchain-guide.mdx";
import { mdxComponents } from "@/components/mdx-components";
import { Metadata } from "next";
import { notFound } from "next/navigation";

interface BlogPageProps {
  params: Promise<{ slug: string }>;
}
const blogComponents = {
  AOYN_PAPER: AttentionBlog,
  HarnessEngineering: HarnessBlog,
  "langchain-guide": LangchainBlog,
};

function blogData(slug: string) {
  const source = (blogSources as Record<string, string>)[slug];
  if (!source) return null;
  const { content, data } = matter(source);
  const words = content.trim().split(/\s+/).length;
  const toc = Array.from(content.matchAll(/^(#{1,3})\s+(.+)$/gm), ([, hashes, heading]) => {
    const text = heading.replace(/[*_`]/g, "");
    const id = text.toLowerCase().replace(/[^\w\s-]/g, "").replace(/\s+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
    return { id, text, level: hashes.length };
  });
  return { data, toc, readingTime: data.readingTime || `${Math.ceil(words / 200)} min read` };
}

// Generate static params for all blog posts
export async function generateStaticParams() {
  const slugs = getAllBlogSlugs();
  return slugs.map((slug) => ({ slug }));
}

// Generate metadata for each blog post
export async function generateMetadata({
  params,
}: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;

  try {
    const info = blogData(slug);
    if (!info) throw new Error("Unknown article");
    const frontMatter = info.data;
    return {
      title: frontMatter.title,
      description: frontMatter.summary,
      openGraph: {
        title: frontMatter.title,
        description: frontMatter.summary,
        type: "article",
        publishedTime: frontMatter.publishedAt,
        modifiedTime: frontMatter.updatedAt,
      },
    };
  } catch {
    return {
      title: "Blog Post",
      description: "Read this blog post",
    };
  }
}

export default async function BlogPage({ params }: BlogPageProps) {
  const { slug } = await params;

  try {
    const info = blogData(slug);
    const Blog = blogComponents[slug as keyof typeof blogComponents];
    if (!info || !Blog) notFound();
    const { data: frontMatter, toc, readingTime } = info;

    return (
      <BlogContent
        title={frontMatter.title}
        summary={frontMatter.summary}
        publishedAt={frontMatter.publishedAt}
        updatedAt={frontMatter.updatedAt}
        readingTime={readingTime}
        author={frontMatter.author || "Mohd Shubair"}
        tocItems={toc}
      >
        <Blog components={mdxComponents} />
      </BlogContent>
    );
  } catch {
    notFound();
  }
}
