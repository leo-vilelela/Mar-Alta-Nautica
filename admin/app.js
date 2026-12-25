const API_BASE = window.MARE_ALTA_API_BASE || "https://mare-alta-api-j6cp.kymus.app";
const PARTS_URL = `${API_BASE}/api/parts`;
const IMAGES_URL = `${API_BASE}/api/images`;
const VERIFY_URL = `${API_BASE}/api/admin/verify`;
const TOKEN_KEY = "mareAltaAdminToken";

let token = sessionStorage.getItem(TOKEN_KEY) || "";
let parts = [];
let currentImageUrl = "";

const $ = (id) => document.getElementById(id);

function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function imageSrc(image) {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/")) return `${API_BASE}${image}`;
  return image;
}

function authHeaders(extra = {}) {
  return { ...extra, "X-Admin-Token": token };
}

function showStatus(message, isError = false) {
  const el = $("status");
  el.textContent = message;
  el.classList.toggle("error", isError);
}

function showPanel() {
  $("loginPanel").hidden = true;
  $("adminPanel").hidden = false;
  $("logoutBtn").hidden = false;
  loadParts();
}

function showLogin(error = "") {
  $("loginPanel").hidden = false;
  $("adminPanel").hidden = true;
  $("logoutBtn").hidden = true;
  $("loginError").textContent = error;
  $("tokenInput").value = "";
}

function setPreview(src, label) {
  const img = $("imagePreview");
  if (src) {
    img.src = src;
    img.hidden = false;
  } else {
    img.removeAttribute("src");
    img.hidden = true;
  }
  $("imageName").textContent = label;
}

async function verifyToken(candidate) {
  const response = await fetch(VERIFY_URL, { headers: { "X-Admin-Token": candidate } });
  return response.ok;
}

async function loadParts() {
  const list = $("list");
  list.innerHTML = `<p class="empty">Carregando...</p>`;
  try {
    const response = await fetch(PARTS_URL, { headers: { Accept: "application/json" } });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    parts = await response.json();
    $("count").textContent = parts.length;
    renderList();
  } catch (error) {
    list.innerHTML = `<p class="empty">Não foi possível carregar as peças.</p>`;
    showStatus(`Erro ao carregar: ${error.message}`, true);
  }
}

function renderList() {
  const list = $("list");
  if (parts.length === 0) {
    list.innerHTML = `<p class="empty">Nenhuma peça cadastrada.</p>`;
    return;
  }
  list.innerHTML = parts
    .map((part) => `
      <div class="item">
        <img src="${esc(imageSrc(part.image_url))}" alt="" />
        <div class="item-info">
          <strong>${esc(part.name)}</strong>
          <span>${esc(part.code)} · ${esc(part.category)}</span>
        </div>
        <div class="item-actions">
          <button type="button" class="btn-edit" data-edit="${esc(part.id)}">Editar</button>
          <button type="button" class="btn-danger" data-delete="${esc(part.id)}">Excluir</button>
        </div>
      </div>
    `)
    .join("");
}

function resetForm() {
  $("partForm").reset();
  $("partId").value = "";
  currentImageUrl = "";
  $("formTitle").textContent = "Nova peça";
  $("saveBtn").textContent = "Salvar peça";
  setPreview("", "Nenhuma imagem selecionada");
}

function editPart(id) {
  const part = parts.find((p) => String(p.id) === String(id));
  if (!part) return;
  $("partId").value = part.id;
  $("name").value = part.name ?? "";
  $("code").value = part.code ?? "";
  $("category").value = part.category ?? "";
  $("shortDesc").value = part.short_desc ?? "";
  $("description").value = part.description ?? "";
  $("specs").value = Array.isArray(part.specs) ? part.specs.join("\n") : "";
  currentImageUrl = part.image_url ?? "";
  setPreview(imageSrc(currentImageUrl), currentImageUrl);
  $("formTitle").textContent = "Editar peça";
  $("saveBtn").textContent = "Atualizar peça";
  $("partForm").scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deletePart(id) {
  const part = parts.find((p) => String(p.id) === String(id));
  if (!window.confirm(`Excluir a peça "${part ? part.name : id}"?`)) return;
  try {
    const response = await fetch(`${PARTS_URL}/${id}`, {
      method: "DELETE",
      headers: authHeaders(),
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    showStatus("Peça excluída.");
    if ($("partId").value === String(id)) resetForm();
    await loadParts();
  } catch (error) {
    showStatus(`Erro ao excluir: ${error.message}`, true);
  }
}

$("loginForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  const candidate = $("tokenInput").value.trim();
  $("loginError").textContent = "";
  try {
    if (!(await verifyToken(candidate))) {
      $("loginError").textContent = "Token inválido.";
      return;
    }
    token = candidate;
    sessionStorage.setItem(TOKEN_KEY, token);
    showPanel();
  } catch {
    $("loginError").textContent = "Não foi possível validar o token na API.";
  }
});

$("logoutBtn").addEventListener("click", () => {
  token = "";
  sessionStorage.removeItem(TOKEN_KEY);
  resetForm();
  parts = [];
  showLogin();
});

$("newBtn").addEventListener("click", () => {
  resetForm();
  $("partForm").scrollIntoView({ behavior: "smooth", block: "start" });
});

$("cancelBtn").addEventListener("click", resetForm);

$("imageFile").addEventListener("change", () => {
  const file = $("imageFile").files[0];
  if (!file) {
    setPreview(imageSrc(currentImageUrl), currentImageUrl || "Nenhuma imagem selecionada");
    return;
  }
  const reader = new FileReader();
  reader.onload = () => setPreview(String(reader.result || ""), `${file.name} (será enviada ao salvar)`);
  reader.onerror = () => setPreview("", `${file.name} (será enviada ao salvar)`);
  reader.readAsDataURL(file);
});

$("list").addEventListener("click", (event) => {
  const editButton = event.target.closest("[data-edit]");
  if (editButton) return editPart(editButton.dataset.edit);
  const deleteButton = event.target.closest("[data-delete]");
  if (deleteButton) return deletePart(deleteButton.dataset.delete);
});

$("partForm").addEventListener("submit", async (event) => {
  event.preventDefault();
  showStatus("");
  $("saveBtn").disabled = true;
  try {
    const file = $("imageFile").files[0];
    if (file) {
      const formData = new FormData();
      formData.append("file", file);
      const uploadResponse = await fetch(IMAGES_URL, {
        method: "POST",
        headers: authHeaders(),
        body: formData,
      });
      if (!uploadResponse.ok) {
        const body = await uploadResponse.json().catch(() => ({}));
        throw new Error(body.error || `Falha no upload (HTTP ${uploadResponse.status})`);
      }
      const uploaded = await uploadResponse.json();
      currentImageUrl = uploaded.url;
    }

    if (!currentImageUrl) {
      throw new Error("Selecione uma imagem para a peça.");
    }

    const payload = {
      name: $("name").value.trim(),
      code: $("code").value.trim(),
      category: $("category").value.trim(),
      image_url: currentImageUrl,
      short_desc: $("shortDesc").value.trim(),
      description: $("description").value.trim(),
      specs: $("specs").value.split("\n").map((s) => s.trim()).filter(Boolean),
    };

    const id = $("partId").value;
    const response = await fetch(id ? `${PARTS_URL}/${id}` : PARTS_URL, {
      method: id ? "PUT" : "POST",
      headers: authHeaders({ "Content-Type": "application/json" }),
      body: JSON.stringify(payload),
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      throw new Error(body.error || body.message || `HTTP ${response.status}`);
    }

    showStatus(id ? "Peça atualizada com sucesso." : "Peça criada com sucesso.");
    resetForm();
    await loadParts();
  } catch (error) {
    showStatus(error.message, true);
  } finally {
    $("saveBtn").disabled = false;
  }
});

$("apiLabel").textContent = `API: ${API_BASE}`;
if (token) {
  verifyToken(token)
    .then((ok) => (ok ? showPanel() : showLogin("Sua sessão expirou. Informe o token novamente.")))
    .catch(() => showLogin());
} else {
  showLogin();
}
