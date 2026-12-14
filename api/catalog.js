import { get, put } from "@vercel/blob";
import { createHash, timingSafeEqual } from "node:crypto";
import defaults from "./_defaults.js";

const FILE = "catalog.json";
const hash = s => createHash("sha256").update(String(s)).digest();

// Passwords live in Vercel's Environment Variables, never in the website code.
function roleFor(password) {
  const match = secret => secret && timingSafeEqual(hash(password), hash(secret));
  if (match(process.env.ADMIN_SUPER_PASSWORD)) return "superadmin";
  if (match(process.env.ADMIN_WORKER_PASSWORD)) return "worker";
  return null;
}

async function load() {
  const file = await get(FILE, { access: "public", useCache: false });
  if (!file) return { products: defaults, etag: null };
  return { products: await new Response(file.stream).json(), etag: file.blob.etag };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const fail = (code, error) => res.status(code).json({ error });
  try {
    if (req.method === "GET") return res.json({ products: (await load()).products });
    if (req.method !== "POST") return fail(405, "Not allowed");

    const { password, action, product, id, photo } = req.body || {};
    const role = roleFor(password);
    if (!role) {
      await new Promise(r => setTimeout(r, 1000)); // slows down password guessing
      return fail(401, "Wrong password");
    }

    let { products, etag } = await load();
    if (action === "login") return res.json({ role, products });

    if (action === "delete") {
      if (role !== "superadmin") return fail(403, "Only the superadmin can remove items");
      products = products.filter(p => p.id !== id);
    } else if (action === "save") {
      const name = String(product?.name || "").trim().slice(0, 80);
      const price = Math.round(Number(product?.price) * 100) / 100;
      const category = product?.category === "pharmacy" ? "pharmacy" : "mart";
      if (!name || !(price >= 0)) return fail(400, "Enter a name and a valid price");

      const old = products.find(p => p.id === product.id);
      if (product.id && !old) return fail(404, "That item was removed. Reload the page.");
      let image = old?.image || "images/placeholder.jpg";
      if (photo) {
        const data = /^data:image\/jpeg;base64,(.+)$/.exec(photo)?.[1];
        if (!data) return fail(400, "That picture could not be read");
        image = (await put("items/photo.jpg", Buffer.from(data, "base64"),
          { access: "public", addRandomSuffix: true, contentType: "image/jpeg" })).url;
      }
      const item = { id: old?.id || Date.now(), name, price, category, image };
      products = old ? products.map(p => p.id === item.id ? item : p) : [...products, item];
    } else return fail(400, "Unknown action");

    // ifMatch stops two people from silently overwriting each other's changes
    await put(FILE, JSON.stringify(products), {
      access: "public", contentType: "application/json", cacheControlMaxAge: 60,
      ...(etag ? { allowOverwrite: true, ifMatch: etag } : {})
    });
    return res.json({ role, products });
  } catch (err) {
    console.error(err);
    return fail(500, "Could not save or load. Check the Blob store is connected, then try again.");
  }
}
