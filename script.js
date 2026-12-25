const WHATSAPP_NUMBER = "5511951767478";

const API_BASE_URL = window.MARE_ALTA_API_BASE || "https://mare-alta-api-j6cp.kymus.app";
const API_PARTS_URL = `${API_BASE_URL}/api/parts`;

function imageSrc(image) {
  if (!image) return "";
  if (/^https?:\/\//i.test(image)) return image;
  if (image.startsWith("/")) return `${API_BASE_URL}${image}`;
  return image;
}

let parts = [];

const partsGrid = document.getElementById("partsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const modal = document.getElementById("partModal");

function buildWhatsappLink(partName, partCode) {
  const text = `Olá! Tenho interesse na peça: ${partName} (${partCode}). Poderia confirmar a disponibilidade?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
}

function normalizeSpecs(specs) {
  if (Array.isArray(specs)) return specs;
  if (typeof specs === "string") {
    try {
      const parsed = JSON.parse(specs);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

function normalizePart(row) {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    code: row.code,
    image: row.image_url ?? row.image,
    shortDesc: row.short_desc ?? row.shortDesc,
    description: row.description,
    specs: normalizeSpecs(row.specs)
  };
}

async function loadParts() {
  partsGrid.innerHTML = `<p style="color:#94a3b8; grid-column:1/-1; text-align:center;">Carregando catálogo...</p>`;

  try {
    const response = await fetch(API_PARTS_URL, {
      headers: { Accept: "application/json" }
    });
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    const rows = Array.isArray(data) ? data : data.parts || [];
    parts = rows.map(normalizePart);
    renderParts();
  } catch (error) {
    console.error("Erro ao buscar peças no banco:", error);
    partsGrid.innerHTML = `<p style="color:#f87171; grid-column:1/-1; text-align:center;">Não foi possível carregar o catálogo no momento.</p>`;
  }
}

function renderParts() {
  const term = searchInput.value.toLowerCase().trim();
  const category = categoryFilter.value;

  const filtered = parts.filter((part) => {
    const matchesCategory = category === "todas" || part.category === category;
    const matchesTerm =
      part.name.toLowerCase().includes(term) ||
      part.code.toLowerCase().includes(term) ||
      part.description.toLowerCase().includes(term);
    return matchesCategory && matchesTerm;
  });

  if (filtered.length === 0) {
    partsGrid.innerHTML = `<p style="color:#94a3b8; grid-column:1/-1; text-align:center;">Nenhuma peça encontrada com esse filtro.</p>`;
    return;
  }

  partsGrid.innerHTML = filtered
    .map(
      (part) => `
      <article class="card">
        <img src="${imageSrc(part.image)}" alt="${part.name}" />
        <div class="card-body">
          <span class="badge">${part.category}</span>
          <h3>${part.name}</h3>
          <p class="code">${part.code}</p>
          <p class="card-desc">${part.shortDesc}</p>
          <div class="card-actions">
            <button class="btn-outline" onclick="openModal(${part.id})">Detalhes</button>
            <a href="${buildWhatsappLink(part.name, part.code)}" target="_blank" rel="noopener" class="btn-whatsapp">WhatsApp</a>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function openModal(id) {
  const part = parts.find((p) => p.id === id);
  if (!part) return;

  document.getElementById("modalImg").src = imageSrc(part.image);
  document.getElementById("modalImg").alt = part.name;
  document.getElementById("modalCategory").textContent = part.category;
  document.getElementById("modalTitle").textContent = part.name;
  document.getElementById("modalCode").textContent = part.code;
  document.getElementById("modalDescription").textContent = part.description;

  const specsList = document.getElementById("modalSpecs");
  specsList.innerHTML = part.specs.map((spec) => `<li>${spec}</li>`).join("");

  document.getElementById("modalWhatsapp").href = buildWhatsappLink(part.name, part.code);
  modal.classList.add("open");
  modal.setAttribute("aria-hidden", "false");
}

function closeModal() {
  modal.classList.remove("open");
  modal.setAttribute("aria-hidden", "true");
}

searchInput.addEventListener("input", renderParts);
categoryFilter.addEventListener("change", renderParts);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeModal();
});

loadParts();