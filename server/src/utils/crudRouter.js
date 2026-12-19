/**
 * ============================================================
 *  utils/crudRouter.js — Ek function, poora CRUD API
 * ============================================================
 *  CRUD = Create, Read, Update, Delete.
 *  Projects, Skills, Experience... sab ke liye same 4 routes chahiye the.
 *  Har ek ke liye alag file likhne ki bajay ye "factory" function hai:
 *    createCrudRouter(Project) → /api/projects ke saare routes ready
 *
 *  Routes (sab admin-only, requireAuth ke peeche):
 *    GET    /        → saare items (order ke hisaab se)
 *    POST   /        → naya item banao
 *    PUT    /:id     → item update karo
 *    DELETE /:id     → item delete karo
 * ============================================================
 */
import { Router } from "express";
import { requireAuth } from "../middleware/auth.js";

// Ye fields client kabhi khud set nahi kar sakta (database khud sambhalta hai)
const PROTECTED_FIELDS = ["_id", "__v", "createdAt", "updatedAt"];

function cleanBody(body = {}) {
  const copy = { ...body };
  PROTECTED_FIELDS.forEach((f) => delete copy[f]);
  return copy;
}

export function createCrudRouter(Model) {
  const router = Router();
  router.use(requireAuth); // Is router ke saare routes ke liye login zaroori

  // READ — saari list
  router.get("/", async (req, res) => {
    const items = await Model.find().sort({ order: 1, createdAt: 1 });
    res.json(items);
  });

  // CREATE — naya item. Mongoose schema validation khud chalta hai
  router.post("/", async (req, res) => {
    const item = await Model.create(cleanBody(req.body));
    res.status(201).json(item);
  });

  // UPDATE — `returnDocument: "after"` → updated document wapas milta hai
  // `runValidators: true` → update pe bhi schema rules check hon
  router.put("/:id", async (req, res) => {
    const item = await Model.findByIdAndUpdate(req.params.id, cleanBody(req.body), {
      returnDocument: "after", // update ke baad wala (naya) document wapas do
      runValidators: true,
    });
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json(item);
  });

  // DELETE
  router.delete("/:id", async (req, res) => {
    const item = await Model.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ message: "Item not found" });
    res.json({ message: "Deleted", id: item._id });
  });

  return router;
}
