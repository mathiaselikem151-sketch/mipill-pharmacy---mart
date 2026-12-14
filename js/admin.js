const $ = id => document.getElementById(id);
let password = "", role = "", products = [], editing = null;

const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const src = p => /^https?:|^images\//.test(p.image) ? p.image : `images/products/${encodeURIComponent(p.image)}`;

async function api(body) {
  $("status").textContent = "Please wait...";
  const res = await fetch("/api/catalog", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ password, ...body })
  }).catch(() => null);
  const data = await res?.json().catch(() => null);
  if (!res?.ok || !data) {
    $("status").textContent = data?.error || "The admin only works on the online (Vercel) website.";
    return false;
  }
  ({ role, products } = data);
  $("status").textContent = "";
  render();
  return true;
}

function render() {
  const q = $("find").value.toLowerCase();
  $("list").innerHTML = products.filter(p => p.name.toLowerCase().includes(q)).map(p => `
    <div class="admin-row">
      <img src="${esc(src(p))}" alt="">
      <span><b>${esc(p.name)}</b><br>GHC${p.price.toFixed(2)} (${p.category})</span>
      <button class="add-btn" data-edit="${p.id}">Edit</button>
      ${role === "superadmin" ? `<button class="clear-btn" data-del="${p.id}">Remove</button>` : ""}
    </div>`).join("");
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
  password = $("password").value;
  if (!await api({ action: "login" })) return;
  $("login").hidden = true;
  $("panel").hidden = $("logout").hidden = false;
};

$("editor").onsubmit = async e => {
  e.preventDefault();
  const button = e.submitter;
  button.disabled = true;
  try {
    const file = $("photo").files[0];
    const ok = await api({
      action: "save",
      photo: file ? await shrink(file) : null,
      product: { id: editing, name: $("name").value, price: $("price").value, category: $("category").value }
    });
    if (ok) { reset(); $("status").textContent = "Saved."; }
  } catch {
    $("status").textContent = "That picture could not be opened. Use a JPG or PNG.";
  }
  button.disabled = false;
};

$("list").onclick = async e => {
  const { edit, del } = e.target.dataset;
  if (edit) {
    const p = products.find(p => p.id === Number(edit));
    reset();
    editing = p.id;
    $("name").value = p.name;
    $("price").value = p.price;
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

$("find").oninput = render;
$("cancel").onclick = reset;
$("logout").onclick = () => location.reload();
