import { PrismaClient } from "@prisma/client";
import fs from "fs";
import crypto from "crypto";
import dotenv from "dotenv";
import { uploadToGitHub } from "./github.js";
import { uploadToDrive } from "./drive.js";

dotenv.config();
const prisma = new PrismaClient();

const sanitize = (tx) => ({
  id: tx.id,
  created: tx.created,
  amount: tx.amount,
  currency: tx.currency,
  fee: tx.fee,
  status: tx.status,
  customerHash: crypto.createHash("sha256").update(tx.customerId).digest("hex"),
  metadata: tx.metadata,
});

async function runExport() {
  const txs = await prisma.transaction.findMany();
  const sanitized = txs.map(sanitize);

  const now = new Date();
  const month = now.toISOString().slice(0, 7);

  // Save local files
  const sanitizedPath = `./exports/${month}.json`;
  const rawPath = `./exports/${month}-raw.json`;
  fs.writeFileSync(sanitizedPath, JSON.stringify(sanitized, null, 2));
  fs.writeFileSync(rawPath, JSON.stringify(txs, null, 2));

  // Upload
  const githubFile = await uploadToGitHub(sanitizedPath);
  const driveFile = await uploadToDrive(rawPath);

  // Compute checksum
  const checksum = crypto.createHash("sha256").update(JSON.stringify(txs)).digest("hex");

  // Log export
  await prisma.exportLog.create({
    data: {
      periodStart: new Date(now.getFullYear(), now.getMonth(), 1),
      periodEnd: now,
      status: "success",
      githubFile,
      driveFile,
      checksum,
    },
  });

  console.log("Export successful!");
  process.exit(0);
}

runExport();