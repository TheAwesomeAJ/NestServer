import { Octokit } from "octokit";
import fs from "fs";
import dotenv from "dotenv";

dotenv.config();
const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });

export async function uploadToGitHub(filePath) {
  const content = fs.readFileSync(filePath, "utf8");
  const fileName = filePath.split("/").pop();
  const repo = process.env.GITHUB_REPO;

  const base64Content = Buffer.from(content).toString("base64");

  await octokit.request("PUT /repos/{owner}/{repo}/contents/{path}", {
    owner: repo.split("/")[0],
    repo: repo.split("/")[1],
    path: fileName,
    message: `Add export ${fileName}`,
    content: base64Content,
  });

  return fileName;
}