import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectGitHubData } from "./github-data.mjs";
import { renderBannerSvg, renderTrophiesSvg } from "./svg-templates.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

const SKILLICON_MAP = {
  TypeScript: "ts",
  JavaScript: "js",
  Python: "python",
  Blade: "laravel",
  PHP: "php",
  Vue: "vue",
  Dart: "flutter",
  HTML: "html",
  CSS: "css",
  "C++": "cpp",
  Dockerfile: "docker",
  React: "react",
  "Next.js": "nextjs",
  "Node.js": "nodejs",
  PostgreSQL: "postgres",
  MySQL: "mysql",
  "Tailwind CSS": "tailwind",
  Tailwind: "tailwind",
  Git: "git",
  Figma: "figma",
};

function buildPicture(darkSrc, lightSrc, alt) {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${darkSrc}" />
  <source media="(prefers-color-scheme: light)" srcset="${lightSrc}" />
  <img alt="${alt}" src="${darkSrc}" width="100%" />
</picture>`;
}

function buildSkillIcons(data, config) {
  const ordered = [];
  const seen = new Set();
  const pushKey = (name) => {
    const id = SKILLICON_MAP[name];
    if (id && !seen.has(id)) {
      seen.add(id);
      ordered.push(id);
    }
  };

  for (const lang of data.languages) pushKey(lang.name);
  for (const tech of config.techStack || []) pushKey(tech);
  pushKey("Git");
  pushKey("Figma");

  const ids = ordered.slice(0, 14).join(",");
  const darkUrl = `https://skillicons.dev/icons?i=${ids}&theme=dark&perline=14`;
  const lightUrl = `https://skillicons.dev/icons?i=${ids}&theme=light&perline=14`;

  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="${darkUrl}" />
  <source media="(prefers-color-scheme: light)" srcset="${lightUrl}" />
  <img alt="Tech Stack" src="${darkUrl}" />
</picture>`;
}

function buildProjectRows(repos) {
  const cells = repos.slice(0, 4).map((r) => {
    const desc = r.description.replace(/\|/g, "\\|");
    return `**[<kbd>${r.name}</kbd>](${r.url})**<br/><sub>\`${r.language}\` · updated ${r.updatedRelative}</sub><br/>${desc}`;
  });
  while (cells.length < 4) cells.push("");
  return `| | |
| :--- | :--- |
| ${cells[0]} | ${cells[1]} |
| ${cells[2]} | ${cells[3]} |`;
}

function buildReadme(data, config, hasPacman) {
  const links = [];
  if (config.links?.github) {
    links.push(
      `<a href="${config.links.github}"><img src="https://img.shields.io/badge/GitHub-181717?style=for-the-badge&logo=github&logoColor=white" alt="GitHub" /></a>`
    );
  }
  if (config.links?.linkedin) {
    links.push(
      `<a href="${config.links.linkedin}"><img src="https://img.shields.io/badge/LinkedIn-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white" alt="LinkedIn" /></a>`
    );
  }
  if (config.links?.email) {
    links.push(
      `<a href="mailto:${config.links.email}"><img src="https://img.shields.io/badge/Email-E06324?style=for-the-badge&logo=gmail&logoColor=white" alt="Email" /></a>`
    );
  }
  if (config.links?.website) {
    links.push(
      `<a href="${config.links.website}"><img src="https://img.shields.io/badge/Website-1F2328?style=for-the-badge&logo=safari&logoColor=white" alt="Website" /></a>`
    );
  }

  const arcadeSection = hasPacman
    ? `
### 🕹️ Contribution Arcade

<div align="center">

${buildPicture(
  "./assets/pacman-contribution-graph-dark.svg",
  "./assets/pacman-contribution-graph.svg",
  "Pac-Man eating contribution graph"
)}

</div>
`
    : "";

  return `<div align="center">

${buildPicture(
  "./assets/banner-dark.svg",
  "./assets/banner-light.svg",
  `${data.displayName} — Pixel Studio with ${config.companions?.catName || "Mochi"} & ${config.companions?.pandaName || "Boba"}`
)}

<br/>

**${data.role}** based in **${data.location}** — ${data.bio}

<br/>

${buildSkillIcons(data, config)}

</div>

---
${arcadeSection}
### 🏆 Achievements & Milestones

<div align="center">

${buildPicture(
  "./assets/trophies-dark.svg",
  "./assets/trophies-light.svg",
  `${data.displayName} — Dynamic Achievements`
)}

</div>

---

### 🚀 Recently Active Builds

${buildProjectRows(data.featuredRepos)}

<br/>

<div align="center">

${links.join("\n")}

<br/>

<sub>Synced automatically with live repository data via <a href="./.github/workflows/update-profile.yml">GitHub Actions</a> · ${data.generatedAt}</sub>

</div>
`;
}

async function fileExists(p) {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

async function main() {
  const configPath = path.join(ROOT, "profile.config.json");
  const config = JSON.parse(await fs.readFile(configPath, "utf8"));

  console.log(`Collecting live GitHub data for @${process.env.GITHUB_USERNAME || config.username}...`);
  const data = await collectGitHubData(config);

  const assetsDir = path.join(ROOT, "assets");
  await fs.mkdir(assetsDir, { recursive: true });

  // Remove legacy bento SVGs if present
  const legacyFiles = [
    "hero-light.svg",
    "hero-dark.svg",
    "playground-light.svg",
    "playground-dark.svg",
    "stats-light.svg",
    "stats-dark.svg",
    "achievements-light.svg",
    "achievements-dark.svg",
  ];
  await Promise.all(legacyFiles.map((f) => fs.rm(path.join(assetsDir, f), { force: true })));

  const outputs = [
    ["banner-light.svg", renderBannerSvg(data, config, "light")],
    ["banner-dark.svg", renderBannerSvg(data, config, "dark")],
    ["trophies-light.svg", renderTrophiesSvg(data, config, "light")],
    ["trophies-dark.svg", renderTrophiesSvg(data, config, "dark")],
  ];

  await Promise.all(
    outputs.map(([file, content]) => fs.writeFile(path.join(assetsDir, file), content, "utf8"))
  );

  const hasPacman = await fileExists(path.join(assetsDir, "pacman-contribution-graph-dark.svg"));
  const readmeContent = buildReadme(data, config, hasPacman);
  await fs.writeFile(path.join(ROOT, "README.md"), readmeContent, "utf8");

  console.log(`Generated ${outputs.length} pixel SVGs and updated README.md (pacman=${hasPacman}).`);
}

main().catch((err) => {
  console.error("Failed to generate profile:", err);
  process.exit(1);
});
