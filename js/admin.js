const $ = id => document.getElementById(id);
let username = "", password = "", role = "", users = [], products = [], editing = null;

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const src = p => /^https?:|^data:|^images\//.test(p.image) ? p.image : `images/products/${encodeURIComponent(p.image)}`;

async function api(body) {
  $("status").textContent = "Please wait...";
  const res = await fetch("/api/catalog", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name: username, password, ...body })
  }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok || !data) {
    $("status").textContent = data?.error || "The admin only works on the online (Vercel) website.";
    return false;
  }
  role = data.role || role;
  products = data.products || products;
  users = data.users || users;
  $("status").textContent = "";
  render();
  return data;
}

function render() {
  $("userForm").hidden = role !== "superadmin";
  $("users").innerHTML = users.map(u => `
    <div class="admin-row">
      <span>${esc(u)}</span>
      <button type="button" class="add-btn" data-reset="${esc(u)}">Reset password</button>
      <button type="button" class="clear-btn" data-remove="${esc(u)}">Remove</button>
    </div>`).join("");
  const q = $("find").value.toLowerCase();
  const sections = [["pharmacy", "Pharmacy"], ["mart", "Mart"]].map(([key, title]) => ({
    key, title,
    items: products.filter(p => p.category === key && p.name.toLowerCase().includes(q))
  }));
  const row = p => `
    <div class="admin-row">
      <img src="${esc(src(p))}" alt="">
      <span><b>${esc(p.name)}</b><br>GHC${p.price.toFixed(2)}${p.discount ? `, ${p.discount}% off` : ""}</span>
      <button class="add-btn" data-edit="${p.id}">Edit</button>
      <button class="clear-btn" data-del="${p.id}">Remove</button>
    </div>`;
  $("list").innerHTML = `<div class="jump">${sections.map(s =>
      `<button type="button" class="add-btn" data-jump="${s.key}">${s.title} (${s.items.length})</button>`).join("")}</div>` +
    sections.map(s => `<h3 id="sec-${s.key}">${s.title}</h3>${s.items.map(row).join("") || "<p>No items here.</p>"}`).join("");
}

function reset() {
  editing = null;
  $("editor").reset();
  $("formTitle").textContent = "Add item";
}

// Shrinks phone photos before upload so the shop stays fast
async function shrink(file) {
  const img = await createImageBitmap(file);
  const scale = Math.min(1, 700 / Math.max(img.width, img.height));
  const canvas = document.createElement("canvas");
  canvas.width = img.width * scale;
  canvas.height = img.height * scale;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", 0.82);
}

$("login").onsubmit = async e => {
  e.preventDefault();
  username = $("username").value.trim().toLowerCase();
  password = $("password").value.trim();
  const data = await api({ action: "login" });
  if (!data) return;
  $("login").hidden = true;
  $("create").hidden = !data.needPassword;
  $("panel").hidden = !!data.needPassword;
  $("logout").hidden = false;
};

$("create").onsubmit = async e => {
  e.preventDefault();
  const chosen = $("newPassword").value.trim();
  if (chosen !== $("repeat").value.trim()) return $("status").textContent = "The two passwords do not match.";
  if (!await api({ action: "setPassword", newPassword: chosen })) return;
  password = chosen;
  if (!await api({ action: "login" })) return;
  $("create").hidden = true;
  $("panel").hidden = false;
};

async function manage(action, target) {
  const data = await api({ action, target });
  if (!data) return;
  $("code").textContent = data.code ? `Give ${data.who} this one-time code (shown only now): ${data.code}` : "";
  $("userForm").reset();
}

$("userForm").onsubmit = e => {
  e.preventDefault();
  const who = $("worker").value.trim().toLowerCase();
  if (users.includes(who)) return $("status").textContent = "That name exists. Use Reset password.";
  manage("addUser", who);
};

$("users").onclick = e => {
  const { reset: who, remove } = e.target.dataset;
  if (!who && !remove) return;
  // Ask with a second tap before changing someone's access
  if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = "Tap again"; return; }
  manage(who ? "addUser" : "removeUser", who || remove);
};

$("editor").onsubmit = async e => {
  e.preventDefault();
  const button = e.submitter;
  button.disabled = true;
  try {
    const file = $("camera").files[0] || $("photo").files[0];
    const ok = await api({
      action: "save",
      photo: file ? await shrink(file) : null,
      product: { id: editing, name: $("name").value, price: $("price").value, discount: $("discount").value, category: $("category").value }
    });
    if (ok) { reset(); $("status").textContent = "Saved."; }
  } catch {
    $("status").textContent = "That picture could not be opened. Use a JPG or PNG.";
  }
  button.disabled = false;
};

$("list").onclick = async e => {
  const { edit, del, jump } = e.target.dataset;
  if (jump) $(`sec-${jump}`).scrollIntoView({ behavior: "smooth" });
  if (edit) {
    const p = products.find(p => p.id === Number(edit));
    reset();
    editing = p.id;
    $("name").value = p.name;
    $("price").value = p.price;
    $("discount").value = p.discount || 0;
    $("category").value = p.category;
    $("formTitle").textContent = "Edit item";
    $("editor").scrollIntoView({ behavior: "smooth" });
  }
  if (del) {
    // Ask with a second tap before removing
    if (!e.target.dataset.sure) { e.target.dataset.sure = 1; e.target.textContent = "Tap again"; return; }
    if (await api({ action: "delete", id: Number(del) })) { reset(); $("status").textContent = "Removed."; }
  }
};

// Only the most recently chosen picture is used
$("photo").onchange = () => $("camera").value = "";
$("camera").onchange = () => $("photo").value = "";
$("find").oninput = render;
$("cancel").onclick = reset;
$("logout").onclick = () => location.reload();
