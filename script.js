const WHATSAPP_NUMBER = "5511951767478";

const parts = [
  {
    id: 1,
    name: "Hélice em Aço Inox 3 Pás",
    category: "Propulsão",
    code: "REF: HEL-INOX-3P-19",
    image: "images/helice.jpg",
    shortDesc: "Hélice náutica de alta resistência em aço inoxidável polido, projetada para excelente aceleração e estabilidade em cruzeiro.",
    description: "Fabricada em aço inoxidável marítimo de alta densidade, esta hélice de 3 pás oferece menor flexão sob carga quando comparada às hélices de alumínio, proporcionando melhor desempenho em retomadas, economia de combustível em velocidade de cruzeiro e maior resistência à corrosão em água salgada.",
    specs: [
      "Material: Aço inoxidável marítimo polido",
      "Número de pás: 3 pás",
      "Aplicação: Motores de popa de média e alta potência (verificar passo e estriado)",
      "Cubo: Compatível com sistema de bucha/absorção de impacto",
      "Uso indicado: Água doce e salgada"
    ]
  },
  {
    id: 2,
    name: "Kit Rotor de Bomba d'Água Completo",
    category: "Arrefecimento",
    code: "REF: ROT-IMP-KIT01",
    image: "images/rotor.jpg",
    shortDesc: "Conjunto completo para reposição da bomba d'água com rotor em borracha nitrílica, placa em aço inox, juntas e anéis de vedação.",
    description: "Kit essencial para manter o fluxo adequado de arrefecimento do motor de popa. O rotor flexível garante pressão constante de água desde a marcha lenta até a rotação máxima, acompanhado de placa de desgaste em inox e juntas de vedação de encaixe preciso.",
    specs: [
      "Componentes inclusos: Rotor, placa em aço inox, juntas, o-ring e parafusos",
      "Material do rotor: Borracha nitrílica resistente ao calor e abrasão",
      "Bucha interna: Latão usinado",
      "Função: Circulação contínua de água no sistema de arrefecimento"
    ]
  },
  {
    id: 3,
    name: "Filtro de Combustível Separador de Água",
    category: "Alimentação",
    code: "REF: FLT-SEP-S3213",
    image: "images/filtro.jpg",
    shortDesc: "Conjunto separador de água e impurezas com elemento filtrante de 10 micras, copo transparente e válvula de dreno inferior.",
    description: "Desenvolvido para proteger sistemas de injeção eletrônica e carburadores contra água condensada no tanque e partículas sólidas presentes no combustível. Possui copo coletor transparente que facilita a inspeção visual e válvula inferior para drenagem rápida.",
    specs: [
      "Filtragem: 10 micras",
      "Copo coletor: Acrílico transparente com dreno",
      "Conexões: Espigões em latão incluídos no conjunto",
      "Cabeçote: Alumínio com pintura anticorrosiva",
      "Compatibilidade: Linhas de combustível de motores de popa e centro-rabeta"
    ]
  },
  {
    id: 4,
    name: "Bobina de Ignição Náutica com Cabo",
    category: "Ignição",
    code: "REF: BOB-IGN-7MM",
    image: "images/bobina.jpg",
    shortDesc: "Bobina de ignição encapsulada contra umidade e maresia, acompanhada de cabo de alta tensão 7mm e cachimbo de vela.",
    description: "Componente de reposição elétrica projetado para suportar o ambiente marítimo severo. Seu corpo selado evita infiltrações de umidade e salinidade, entregando centelha forte e estável para partidas seguras e funcionamento regular do motor.",
    specs: [
      "Cabo: 7mm marine high tension core (resistor)",
      "Cachimbo: Vedação emborrachada de alta temperatura",
      "Isolamento: Corpo resinado resistente à umidade e vibração",
      "Aplicação: Motores de popa 2 tempos e 4 tempos (confirmar código pelo modelo do motor)"
    ]
  }
];

const partsGrid = document.getElementById("partsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const modal = document.getElementById("partModal");

function buildWhatsappLink(partName, partCode) {
  const text = `Olá! Tenho interesse na peça: ${partName} (${partCode}). Poderia confirmar a disponibilidade?`;
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`;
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
        <img src="${part.image}" alt="${part.name}" />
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

  document.getElementById("modalImg").src = part.image;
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

renderParts();