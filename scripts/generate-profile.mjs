import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectGitHubData } from "./github-data.mjs";
import {
  renderHeroSvg,
  renderPlaygroundSvg,
  renderStatsSvg,
  renderAchievementsSvg,
} from "./svg-templates.mjs";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..");

function buildPicture(name, alt) {
  return `<picture>
  <source media="(prefers-color-scheme: dark)" srcset="./assets/${name}-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="./assets/${name}-light.svg" />
  <img alt="${alt}" src="./assets/${name}-dark.svg" width="100%" />
</picture>`;
}

function buildReadme(data, config) {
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

  const repoLinks = data.featuredRepos
    .map(
      (r) =>
        `<code><a href="${r.url}">${r.name}</a></code> <sub>(${r.language} · ${r.updatedRelative})</sub>`
    )
    .join(" &nbsp;·&nbsp; ");

  return `<div align="center">

${buildPicture("hero", `${data.displayName} — Profile Header`)}

<br/>

${buildPicture("playground", `${config.companions?.catName || "Mochi"} and ${config.companions?.pandaName || "Boba"} Contribution Playground`)}

<br/>

${buildPicture("stats", `${data.displayName} — GitHub Telemetry and Language Breakdown`)}

<br/>

${buildPicture("achievements", `${data.displayName} — Achievements and Recently Active Repositories`)}

<br/>

**Explore Repositories:** ${repoLinks}

<br/>

${links.join("\n")}

<br/>

<sub>Auto-synced with live repository data via <a href="./.github/workflows/update-profile.yml">GitHub Actions</a> · Last updated ${data.generatedAt}</sub>

</div>
`;
}

async function main() {
  const configPath = path.join(ROOT, "profile.config.json");
  const config = JSON.parse(await fs.readFile(configPath, "utf8"));

  console.log(`Collecting live GitHub data for @${process.env.GITHUB_USERNAME || config.username}...`);
  const data = await collectGitHubData(config);

  const assetsDir = path.join(ROOT, "assets");
  await fs.mkdir(assetsDir, { recursive: true });

  const outputs = [
    ["hero-light.svg", renderHeroSvg(data, config, "light")],
    ["hero-dark.svg", renderHeroSvg(data, config, "dark")],
    ["playground-light.svg", renderPlaygroundSvg(data, config, "light")],
    ["playground-dark.svg", renderPlaygroundSvg(data, config, "dark")],
    ["stats-light.svg", renderStatsSvg(data, config, "light")],
    ["stats-dark.svg", renderStatsSvg(data, config, "dark")],
    ["achievements-light.svg", renderAchievementsSvg(data, config, "light")],
    ["achievements-dark.svg", renderAchievementsSvg(data, config, "dark")],
  ];

  await Promise.all(
    outputs.map(([file, content]) => fs.writeFile(path.join(assetsDir, file), content, "utf8"))
  );

  const readmeContent = buildReadme(data, config);
  await fs.writeFile(path.join(ROOT, "README.md"), readmeContent, "utf8");

  console.log(`Generated ${outputs.length} adaptive SVGs and updated README.md.`);
  console.log(`Top languages: ${data.languages.slice(0, 5).map((l) => `${l.name} (${l.percent}%)`).join(", ")}`);
  console.log(`Featured repos: ${data.featuredRepos.map((r) => r.name).join(", ")}`);
}

main().catch((err) => {
  console.error("Failed to generate profile:", err);
  process.exit(1);
});
