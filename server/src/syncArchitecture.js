/**
 * ============================================================
 *  syncArchitecture.js — Architecture Viewer data DB me daalo
 * ============================================================
 *  `npm run seed` sirf KHAALI database me data daalta hai. Agar projects pehle se
 *  DB me hain (jaise aapke Atlas me), to unme architecture data jodne ke liye ye script:
 *
 *    npm run arch:sync            → sirf un personal projects me jinka architecture khaali hai
 *    npm run arch:sync -- --force → sab match hone wale projects me overwrite (admin edits mit jaayenge!)
 *
 *  Match GitHub URL se hota hai (src/data/architectures.js ki keys).
 * ============================================================
 */
import mongoose from "mongoose";
import { connectDB } from "./config/db.js";
import { Project } from "./models/content.js";
import { architectures } from "../../src/data/architectures.js";

const force = process.argv.includes("--force");

await connectDB();
let updated = 0;
for (const [github, architecture] of Object.entries(architectures)) {
  const filter = { github, category: "personal", ...(force ? {} : { architecture: null }) };
  const res = await Project.updateMany(filter, { $set: { architecture } });
  if (res.modifiedCount) console.log(`✔ ${github.split("/").pop()} → architecture added`);
  updated += res.modifiedCount;
}
console.log(updated ? `\n🏗️  ${updated} project(s) updated` : "Kuch update nahi hua (pehle se data hai — overwrite ke liye --force)");
await mongoose.disconnect();
