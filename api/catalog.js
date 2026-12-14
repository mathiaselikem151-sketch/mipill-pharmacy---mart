import { get, put } from "@vercel/blob";
import { createHash, createCipheriv, createDecipheriv, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import defaults from "./_defaults.js";

const FILE = "catalog.json";
const USERS = "users.enc";
const sha = s => createHash("sha256").update(String(s)).digest();
const scramble = (password, salt) => scryptSync(String(password), salt, 32).toString("hex");
const same = (a, b) => timingSafeEqual(sha(a), sha(b));

// The Blob store is public, so the user list is encrypted with ADMIN_SECRET before saving.
async function loadUsers() {
  const file = await get(USERS, { access: "public", useCache: false });
  if (!file) return { users: {}, etag: null };
  const raw = Buffer.from(await new Response(file.stream).text(), "base64");
  const d = createDecipheriv("aes-256-gcm", sha(process.env.ADMIN_SECRET), raw.subarray(0, 12));
  d.setAuthTag(raw.subarray(12, 28));
  return { users: JSON.parse(Buffer.concat([d.update(raw.subarray(28)), d.final()])), etag: file.blob.etag };
}

const options = (etag, contentType) => ({
  access: "public", contentType, cacheControlMaxAge: 60,
  ...(etag ? { allowOverwrite: true, ifMatch: etag } : {})
});

async function saveUsers(users, etag) {
  const iv = randomBytes(12);
  const c = createCipheriv("aes-256-gcm", sha(process.env.ADMIN_SECRET), iv);
  const data = Buffer.concat([c.update(JSON.stringify(users)), c.final()]);
  await put(USERS, Buffer.concat([iv, c.getAuthTag(), data]).toString("base64"), options(etag, "text/plain"));
}

const setSecret = (password, temporary) => {
  const salt = randomBytes(16).toString("hex");
  return { salt, hash: scramble(password, salt), temporary };
};

async function load() {
  const file = await get(FILE, { access: "public", useCache: false });
  if (!file) return { products: defaults, etag: null };
  return { products: await new Response(file.stream).json(), etag: file.blob.etag };
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  const fail = (code, error) => res.status(code).json({ error });
  try {
        if (req.query?.check !== undefined) return res.json({
      environment: process.env.VERCEL_ENV,
      superPasswordFound: !!process.env.ADMIN_SUPER_PASSWORD?.trim(),
      secretFound: !!process.env.ADMIN_SECRET
    });
    if (req.method === "GET") return res.json({ products: (await load()).products });
    if (req.method !== "POST") return fail(405, "Not allowed");

    const { action, product, id, photo, newPassword, target } = req.body || {};
    const name = String(req.body?.name || "").trim().toLowerCase();
    const password = String(req.body?.password || "").trim();
    const boss = process.env.ADMIN_SUPER_PASSWORD?.trim();
    if (!boss || !process.env.ADMIN_SECRET)
      return fail(500, "Setup incomplete: add ADMIN_SUPER_PASSWORD and ADMIN_SECRET in Vercel, then redeploy.");

    const { users, etag: usersTag } = await loadUsers();
    const me = Object.hasOwn(users, name) ? users[name] : null;
    let role = null;
    if (name === "superadmin") role = same(password, boss) ? "superadmin" : null;
    else if (me && same(scramble(password, me.salt), me.hash)) role = "worker";
    if (!role) {
      await new Promise(r => setTimeout(r, 1000)); // slows down password guessing
      return fail(401, "Wrong name or password");
    }

    // A new worker must swap the one-time code for their own password first
    if (me?.temporary && role === "worker") {
      if (action !== "setPassword") return res.json({ needPassword: true });
      if (String(newPassword || "").trim().length < 8) return fail(400, "Use at least 8 characters");
      users[name] = setSecret(String(newPassword).trim(), false);
      await saveUsers(users, usersTag);
      return res.json({ passwordSet: true });
    }

    if (["addUser", "removeUser"].includes(action)) {
      if (role !== "superadmin") return fail(403, "Only the superadmin can manage users");
      const who = String(target || "").trim().toLowerCase();
      if (!/^[a-z0-9]{2,20}$/.test(who) || who === "superadmin" || who === "constructor")
        return fail(400, "Use 2 to 20 letters or numbers, no spaces");
      let code;
      if (action === "removeUser") delete users[who];
      else {
        code = randomBytes(5).toString("hex"); // also used to reset a forgotten password
        users[who] = setSecret(code, true);
      }
      await saveUsers(users, usersTag);
      return res.json({ users: Object.keys(users), code, who });
    }

    let { products, etag } = await load();
    if (action === "login") return res.json({ role, products, users: role === "superadmin" ? Object.keys(users) : [] });

    if (action === "delete") {
      if (role !== "superadmin") return fail(403, "Only the superadmin can remove items");
      products = products.filter(p => p.id !== id);
    } else if (action === "save") {
      const title = String(product?.name || "").trim().slice(0, 80);
      const price = Math.round(Number(product?.price) * 100) / 100;
      const category = product?.category === "pharmacy" ? "pharmacy" : "mart";
      if (!title || !(price >= 0)) return fail(400, "Enter a name and a valid price");

      const old = products.find(p => p.id === product.id);
      if (product.id && !old) return fail(404, "That item was removed. Reload the page.");
      let image = old?.image || "images/placeholder.jpg";
      if (photo) {
        const data = /^data:image\/jpeg;base64,(.+)$/.exec(photo)?.[1];
        if (!data) return fail(400, "That picture could not be read");
        image = (await put("items/photo.jpg", Buffer.from(data, "base64"),
          { access: "public", addRandomSuffix: true, contentType: "image/jpeg" })).url;
      }
      const item = { id: old?.id || Date.now(), name: title, price, category, image };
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
