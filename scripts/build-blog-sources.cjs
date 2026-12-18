const fs = require('node:fs');
const path = require('node:path');

const sourceDir = path.join(__dirname, '..', 'src', 'content', 'blogs');
const outputPath = path.join(__dirname, '..', 'src', 'content', 'generated', 'blog-source.json');
const sources = Object.fromEntries(
  fs.readdirSync(sourceDir)
    .filter((name) => name.endsWith('.mdx'))
    .map((name) => [name.slice(0, -4), fs.readFileSync(path.join(sourceDir, name), 'utf8')]),
);
fs.writeFileSync(outputPath, JSON.stringify(sources));
const matter = require('gray-matter');
for (const [slug, source] of Object.entries(sources)) {
  fs.writeFileSync(path.join(__dirname, '..', 'src', 'content', 'generated', `${slug}.mdx`), matter(source).content);
}
