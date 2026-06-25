let albumAtual = null;
let estrutura = [];

let idiomaAtual = "pt";

const colecaoDiv = document.getElementById("colecao");
const searchInput = document.getElementById("search");
const albumSelect = document.getElementById("albumSelect");
const albumInfo = document.getElementById("albumInfo");
const languageSelect =
  document.getElementById("languageSelect");

const toggleStats = document.getElementById("toggleStats");
const statsContent = document.getElementById("statsContent");

const exportarPdfBtn =
  document.getElementById("exportarPdfBtn");

let quantidades =
  JSON.parse(localStorage.getItem("figurinhas")) || {};

let totalFigurinhas = 0;

// ─── Mapa sigla → código ISO para flagcdn.com ───────────────────────────────
const BANDEIRAS_ISO = {
  MEX: "mx", RSA: "za", KOR: "kr", CZE: "cz", CAN: "ca",
  BIH: "ba", QAT: "qa", SUI: "ch", BRA: "br", MAR: "ma",
  HAI: "ht", SCO: "gb-sct", USA: "us", PAR: "py", AUS: "au",
  IRQ: "iq", GER: "de", CUW: "cw", CIV: "ci", ECU: "ec",
  NED: "nl", JPN: "jp", SWE: "se", TUN: "tn", BEL: "be",
  EGY: "eg", IRN: "ir", NZL: "nz", ESP: "es", CPV: "cv",
  KSA: "sa", URU: "uy", FRA: "fr", SEN: "sn", TUR: "tr",
  NOR: "no", ARG: "ar", ALG: "dz", AUT: "at", JOR: "jo",
  POR: "pt", COD: "cd", UZB: "uz", COL: "co", ENG: "gb-eng",
  CRO: "hr", GHA: "gh", PAN: "pa"
};

// Cache de base64 das bandeiras já carregadas
const _flagCache = {};

/**
 * Carrega a bandeira de uma sigla como base64 (via flagcdn.com).
 * Retorna null se não houver mapeamento ou falhar o carregamento.
 */
function carregarBandeiraPdf(sigla) {
  if (_flagCache[sigla] !== undefined) {
    return Promise.resolve(_flagCache[sigla]);
  }

  const iso = BANDEIRAS_ISO[sigla];
  if (!iso) {
    _flagCache[sigla] = null;
    return Promise.resolve(null);
  }

  return new Promise(resolve => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = img.width;
        canvas.height = img.height;
        canvas.getContext("2d").drawImage(img, 0, 0);
        const base64 = canvas.toDataURL("image/png");
        _flagCache[sigla] = base64;
        resolve(base64);
      } catch {
        _flagCache[sigla] = null;
        resolve(null);
      }
    };
    img.onerror = () => {
      _flagCache[sigla] = null;
      resolve(null);
    };
    img.src = `https://flagcdn.com/w40/${iso}.png`;
  });
}

// ────────────────────────────────────────────────────────────────────────────

function mostrarToast(msg, tipo = "sucesso") {
  document.querySelectorAll(".toast").forEach(t => t.remove());

  const toast = document.createElement("div");
  toast.className = `toast ${tipo}`;
  toast.innerText = msg;
  document.body.appendChild(toast);

  setTimeout(() => toast.remove(), 3200);
}

let mostrarSomenteFaltantes = false;

const traducoes = {
  pt: {
    idioma: "Idioma:",
    album: "Álbum:",
    tenho: "Tenho",
    naoTenho: "Não tenho",
    repetida: "Repetida",
    possuidas: "Possuídas",
    faltando: "Faltando",
    repetidas: "Repetidas",
    pesquisar: "Pesquisar por país, código ou grupo...",
    todosGrupos: "Todos os grupos",
    mostrarFaltantes: "Mostrar só faltantes",
    mostrarTodos: "Mostrar todos",
    exportarBackup: "Exportar backup",
    importarBackup: "Importar backup",
    figurinhasNoAlbum: "figurinhas no álbum",
    estatisticas: "Estatísticas",
    verEstatisticas: "Ver estatísticas",
    ocultarEstatisticas: "Ocultar estatísticas",
    maisAvancado: "Mais avançado",
    maisAtrasado: "Mais atrasado",
    exportado: "Exportado",
    modo: "Modo",
    pdfTodas: "Todas",
    pdfFaltantes: "Faltantes",
    pdfPossuidas: "Possuídas",
    pdfRepetidas: "Repetidas",
    exportarPdf: "Exportar PDF",
    somenteFaltantes: "Só faltantes",
    somenteRepetidas: "Só repetidas",
    somentePossuidas: "Só possuídas",
    backupImportado: "Backup importado com sucesso!",
    arquivoInvalido: "Arquivo inválido.",
    arquivoInvalidoApp: "Arquivo inválido para este app.",
    pdfTitulo: "ÁLBUM 2026",
    pdfSubtitulo: "Lista de Figurinhas",
    pdfPagina: "Página",
    pdfDe: "de",
    pdfModo: "Modo",
    pdfTotalExibido: "Total exibido",
    pdfPaginaInicial: "Especiais",
    pdfExtras: "Extras",
    pdfHistoricos: "Históricos",
    pdfCromosEspeciais: "Cromos especiais",
    pdfEquipes: "Equipes",
    pdfTodasArquivo: "todas",
    pdfFaltantesArquivo: "faltantes",
    pdfPossuidasArquivo: "possuidas",
    pdfRepetidasArquivo: "repetidas",
    carregandoBandeiras: "⏳ Carregando bandeiras..."
  },

  en: {
    idioma: "Language:",
    album: "Album:",
    tenho: "Owned",
    naoTenho: "Missing",
    repetida: "Duplicate",
    possuidas: "Owned",
    faltando: "Missing",
    repetidas: "Duplicates",
    pesquisar: "Search by country, code or group...",
    todosGrupos: "All groups",
    mostrarFaltantes: "Show missing only",
    mostrarTodos: "Show all",
    exportarBackup: "Export backup",
    importarBackup: "Import backup",
    figurinhasNoAlbum: "stickers in the album",
    estatisticas: "Statistics",
    verEstatisticas: "View statistics",
    ocultarEstatisticas: "Hide statistics",
    maisAvancado: "Most advanced",
    maisAtrasado: "Most behind",
    exportado: "Exported",
    modo: "Mode",
    pdfTodas: "All",
    pdfFaltantes: "Missing",
    pdfPossuidas: "Owned",
    pdfRepetidas: "Duplicates",
    exportarPdf: "Export PDF",
    somenteFaltantes: "Missing only",
    somenteRepetidas: "Duplicates only",
    somentePossuidas: "Owned only",
    backupImportado: "Backup imported successfully!",
    arquivoInvalido: "Invalid file.",
    arquivoInvalidoApp: "Invalid file for this app.",
    pdfTitulo: "ALBUM 2026",
    pdfSubtitulo: "Sticker Checklist",
    pdfPagina: "Page",
    pdfDe: "of",
    pdfModo: "Mode",
    pdfTotalExibido: "Total displayed",
    pdfPaginaInicial: "Specials",
    pdfExtras: "Extras",
    pdfHistoricos: "Historical",
    pdfCromosEspeciais: "Special stickers",
    pdfEquipes: "Teams",
    pdfTodasArquivo: "all",
    pdfFaltantesArquivo: "missing",
    pdfPossuidasArquivo: "owned",
    pdfRepetidasArquivo: "duplicates",
    carregandoBandeiras: "⏳ Loading flags..."
  },

  fr: {
    idioma: "Langue :",
    album: "Album :",
    tenho: "Possédée",
    naoTenho: "Manquante",
    repetida: "Doublon",
    possuidas: "Possédées",
    faltando: "Manquantes",
    repetidas: "Doublons",
    pesquisar: "Rechercher par pays, code ou groupe...",
    todosGrupos: "Tous les groupes",
    mostrarFaltantes: "Afficher seulement les manquantes",
    mostrarTodos: "Afficher tout",
    exportarBackup: "Exporter la sauvegarde",
    importarBackup: "Importer la sauvegarde",
    figurinhasNoAlbum: "vignettes dans l'album",
    estatisticas: "Statistiques",
    verEstatisticas: "Voir les statistiques",
    ocultarEstatisticas: "Masquer les statistiques",
    maisAvancado: "Le plus avancé",
    maisAtrasado: "Le plus en retard",
    exportado: "Exporté",
    modo: "Mode",
    pdfTodas: "Toutes",
    pdfFaltantes: "Manquantes",
    pdfPossuidas: "Possédées",
    pdfRepetidas: "Doublons",
    exportarPdf: "Exporter PDF",
    somenteFaltantes: "Seulement manquantes",
    somenteRepetidas: "Seulement doublons",
    somentePossuidas: "Seulement possédées",
    backupImportado: "Sauvegarde importée avec succès !",
    arquivoInvalido: "Fichier invalide.",
    arquivoInvalidoApp: "Fichier invalide pour cette application.",
    pdfTitulo: "ALBUM 2026",
    pdfSubtitulo: "Liste de Vignettes",
    pdfPagina: "Page",
    pdfDe: "sur",
    pdfModo: "Mode",
    pdfTotalExibido: "Total affiché",
    pdfPaginaInicial: "Spéciales",
    pdfExtras: "Extras",
    pdfHistoricos: "Historiques",
    pdfCromosEspeciais: "Vignettes spéciales",
    pdfEquipes: "Équipes",
    pdfTodasArquivo: "toutes",
    pdfFaltantesArquivo: "manquantes",
    pdfPossuidasArquivo: "possedees",
    pdfRepetidasArquivo: "doublons",
    carregandoBandeiras: "⏳ Chargement des drapeaux..."
  },

  es: {
    idioma: "Idioma:",
    album: "Álbum:",
    tenho: "Tengo",
    naoTenho: "No tengo",
    repetida: "Repetida",
    possuidas: "Obtenidas",
    faltando: "Faltantes",
    repetidas: "Repetidas",
    pesquisar: "Buscar por país, código o grupo...",
    todosGrupos: "Todos los grupos",
    mostrarFaltantes: "Mostrar solo faltantes",
    mostrarTodos: "Mostrar todo",
    exportarBackup: "Exportar copia",
    importarBackup: "Importar copia",
    figurinhasNoAlbum: "cromos en el álbum",
    estatisticas: "Estadísticas",
    verEstatisticas: "Ver estadísticas",
    ocultarEstatisticas: "Ocultar estadísticas",
    maisAvancado: "Más avanzado",
    maisAtrasado: "Más atrasado",
    exportado: "Exportado",
    modo: "Mode",
    pdfTodas: "Todas",
    pdfFaltantes: "Faltantes",
    pdfPossuidas: "Obtenidas",
    pdfRepetidas: "Repetidas",
    exportarPdf: "Exportar PDF",
    somenteFaltantes: "Solo faltantes",
    somenteRepetidas: "Solo repetidas",
    somentePossuidas: "Solo obtenidas",
    backupImportado: "¡Copia importada con éxito!",
    arquivoInvalido: "Archivo inválido.",
    arquivoInvalidoApp: "Archivo inválido para esta aplicación.",
    pdfTitulo: "ÁLBUM 2026",
    pdfSubtitulo: "Lista de Cromos",
    pdfPagina: "Página",
    pdfDe: "de",
    pdfModo: "Modo",
    pdfTotalExibido: "Total mostrado",
    pdfPaginaInicial: "Especiales",
    pdfExtras: "Extras",
    pdfHistoricos: "Históricos",
    pdfCromosEspeciais: "Cromos especiales",
    pdfEquipes: "Equipos",
    pdfTodasArquivo: "todas",
    pdfFaltantesArquivo: "faltantes",
    pdfPossuidasArquivo: "obtenidas",
    pdfRepetidasArquivo: "repetidas",
    carregandoBandeiras: "⏳ Cargando banderas..."
  }
};

function gerarCodigo(sigla, numero) {
  if (sigla === "CC") return `CC${numero}`;
  if (numero === 0) return `${sigla}-00`;
  return `${sigla}-${numero}`;
}

function salvar() {
  localStorage.setItem("figurinhas", JSON.stringify(quantidades));
}

function alterarQuantidade(codigo, valor) {
  if (!quantidades[codigo]) quantidades[codigo] = 0;
  quantidades[codigo] += valor;
  if (quantidades[codigo] < 0) quantidades[codigo] = 0;
  vibrar();
  salvar();
  renderizar();
}

function vibrar() {
  if (navigator.vibrate) navigator.vibrate(30);
}

function backupEhValido(dados) {
  if (!dados || typeof dados !== "object" || Array.isArray(dados)) return false;
  const chaves = Object.keys(dados);
  if (chaves.length === 0) return false;
  return chaves.every(chave => {
    const valor = dados[chave];
    const chaveValida =
      /^[A-Z]{3}-\d+$/.test(chave) || /^CC\d+$/.test(chave);
    const valorValido = Number.isInteger(valor) && valor >= 0;
    return chaveValida && valorValido;
  });
}

function atualizarStats() {
  let possuidas = 0;
  let repetidas = 0;

  Object.values(quantidades).forEach(qtd => {
    if (qtd > 0) possuidas++;
    if (qtd > 1) repetidas += qtd - 1;
  });

  const faltando = totalFigurinhas - possuidas;
  const porcentagem = ((possuidas / totalFigurinhas) * 100).toFixed(1);

  document.getElementById("totalPossuidas").innerText = possuidas;
  document.getElementById("faltando").innerText = faltando;
  document.getElementById("repetidas").innerText = repetidas;
  document.getElementById("progressoTexto").innerText =
    `${possuidas} / ${totalFigurinhas} (${porcentagem}%)`;
  document.getElementById("progressBar").style.width = `${porcentagem}%`;
}

const groupNav = document.getElementById("groupNav");

function preencherFiltroGrupos() {
  const t = traducoes[idiomaAtual];

  groupFilter.innerHTML = `<option value="todos">${t.todosGrupos}</option>`;

  estrutura.forEach((grupo, index) => {
    const nomeGrupo = grupo.grupo?.[idiomaAtual] || grupo.grupo;
    const option = document.createElement("option");
    option.value = String(index);
    option.innerText = nomeGrupo;
    groupFilter.appendChild(option);
  });
}

function renderizarNavbarGrupos() {
  groupNav.innerHTML = "";

  estrutura.forEach((grupo, index) => {
    const nomeGrupo = grupo.grupo?.[idiomaAtual] || grupo.grupo;

    let emoji = "⚽";
    if (nomeGrupo.toLowerCase().includes("inicial") ||
        nomeGrupo.toLowerCase().includes("home")) emoji = "🏠";
    if (nomeGrupo.toLowerCase().includes("history") ||
        nomeGrupo.toLowerCase().includes("histoire") ||
        nomeGrupo.toLowerCase().includes("historia")) emoji = "⭐";
    if (nomeGrupo.toLowerCase().includes("coca")) emoji = "🥤";

    const btn = document.createElement("button");
    btn.innerText = `${emoji} ${nomeGrupo}`;
    btn.addEventListener("click", () => {
      const destino = document.getElementById(`grupo-${index}`);
      if (destino) destino.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    btn.style.background = corDoGrupo(index);
    groupNav.appendChild(btn);
  });
}

function calcularTotalSecao(secao) {
  const inicio = secao.inicio ?? 1;
  const fim = secao.fim ?? 20;
  return fim - inicio + 1;
}

function calcularPossuidasSecao(secao) {
  let possuidas = 0;
  const inicio = secao.inicio ?? 1;
  const fim = secao.fim ?? 20;
  for (let i = inicio; i <= fim; i++) {
    const codigo = gerarCodigo(secao.sigla, i);
    if ((quantidades[codigo] || 0) > 0) possuidas++;
  }
  return possuidas;
}

function renderizarEstatisticas() {
  const t = traducoes[idiomaAtual];
  let html = `<h2>📊 ${t.estatisticas}</h2>`;
  let secoesRanking = [];

  estrutura.forEach(grupo => {
    const nomeGrupo = grupo.grupo?.[idiomaAtual] || grupo.grupo;
    let totalGrupo = 0;
    let possuidasGrupo = 0;
    let secoesHtml = "";

    grupo.secoes.forEach(secao => {
      const nomeSecao = secao.nome?.[idiomaAtual] || secao.nome;
      const totalSecao = calcularTotalSecao(secao);
      const possuidasSecao = calcularPossuidasSecao(secao);
      totalGrupo += totalSecao;
      possuidasGrupo += possuidasSecao;
      const porcentagemSecao =
        totalSecao === 0 ? 0 : Math.round((possuidasSecao / totalSecao) * 100);

      secoesRanking.push({
        nome: `${secao.bandeira || ""} ${nomeSecao}`,
        porcentagem: porcentagemSecao
      });

      secoesHtml += `
        <div class="stats-row">
          <div class="stats-label">
            <span>${secao.bandeira || ""} ${nomeSecao}</span>
            <span>${possuidasSecao}/${totalSecao} (${porcentagemSecao}%)</span>
          </div>
          <div class="stats-bar-bg">
            <div class="stats-bar-fill" style="width: ${porcentagemSecao}%"></div>
          </div>
        </div>
      `;
    });

    const porcentagemGrupo =
      totalGrupo === 0 ? 0 : Math.round((possuidasGrupo / totalGrupo) * 100);

    html += `
      <details class="stats-group" open>
        <summary>⚽ ${nomeGrupo} — ${possuidasGrupo}/${totalGrupo} (${porcentagemGrupo}%)</summary>
        <div class="stats-bar-bg group-progress">
          <div class="stats-bar-fill" style="width: ${porcentagemGrupo}%"></div>
        </div>
        <div class="stats-sections">${secoesHtml}</div>
      </details>
    `;
  });

  if (secoesRanking.length > 0) {
    const maisAvancado = [...secoesRanking].sort((a, b) => b.porcentagem - a.porcentagem)[0];
    const maisAtrasado = [...secoesRanking].sort((a, b) => a.porcentagem - b.porcentagem)[0];
    html = `
      <div class="stats-highlights">
        <div>🔥 <strong>${t.maisAvancado}:</strong> ${maisAvancado.nome} (${maisAvancado.porcentagem}%)</div>
        <div>😵 <strong>${t.maisAtrasado}:</strong> ${maisAtrasado.nome} (${maisAtrasado.porcentagem}%)</div>
      </div>
    ` + html;
  }

  statsContent.innerHTML = html;
}

function corDoGrupo(index) {
  const cores = [
    "#d4af37", "#007d46", "#c84637",
    "#2400c6", "#7837a0", "#0078a0"
  ];
  return cores[index % cores.length];
}

function renderizar() {
  colecaoDiv.innerHTML = "";
  totalFigurinhas = 0;

  const termo = searchInput.value.toLowerCase();
  const grupoSelecionado = groupFilter.value;

  estrutura.forEach((grupo, indexGrupo) => {
    if (grupoSelecionado !== "todos" && grupoSelecionado !== String(indexGrupo)) return;

    const grupoDiv = document.createElement("div");
    grupoDiv.id = `grupo-${indexGrupo}`;
    grupoDiv.className = "grupo";
    grupoDiv.style.setProperty("--group-color", corDoGrupo(indexGrupo));

    const tituloGrupo = document.createElement("h2");
    tituloGrupo.innerText = grupo.grupo?.[idiomaAtual] || grupo.grupo;
    tituloGrupo.addEventListener("click", () => grupoDiv.classList.toggle("fechado"));
    grupoDiv.appendChild(tituloGrupo);

    let grupoTemResultado = false;

    grupo.secoes.forEach(pais => {
      const inicio = pais.inicio ?? 1;
      const fim = pais.fim ?? 20;

      const paisDiv = document.createElement("div");
      paisDiv.className = "pais";

      const tituloPais = document.createElement("h3");
      const nomePais = pais.nome?.[idiomaAtual] || pais.nome;

      let totalPais = 0;
      let possuidasPais = 0;
      for (let i = inicio; i <= fim; i++) {
        totalPais++;
        const codigo = gerarCodigo(pais.sigla, i);
        if ((quantidades[codigo] || 0) > 0) possuidasPais++;
      }

      const faltam = totalPais - possuidasPais;
      let textoFaltando = "";
      if (faltam === 0) {
        textoFaltando = idiomaAtual === "pt" ? "Completo ✓"
          : idiomaAtual === "en" ? "Complete ✓"
          : idiomaAtual === "fr" ? "Complété ✓" : "Completo ✓";
      } else {
        textoFaltando = idiomaAtual === "pt" ? `Faltam ${faltam}`
          : idiomaAtual === "en" ? `${faltam} missing`
          : idiomaAtual === "fr" ? `${faltam} manquantes` : `Faltan ${faltam}`;
      }

      tituloPais.innerHTML = `
        <span>${pais.bandeira || ""} ${nomePais}</span>
        <span class="pais-faltando-inline">· ${textoFaltando}</span>
      `;

      const figurinhasDiv = document.createElement("div");
      figurinhasDiv.className = "figurinhas";

      let paisTemResultado = false;

      for (let i = inicio; i <= fim; i++) {
        totalFigurinhas++;
        const codigo = gerarCodigo(pais.sigla, i);

        let detalhes =
          pais.figurinhas?.[codigo] ||
          pais.regras?.[String(i)] ||
          pais.regrasPadrao || {};

        if (!detalhes.nomePopular && i === 1 && pais.sigla !== "FWC" && pais.sigla !== "CC") {
          detalhes = {
            nomePopular: { pt: "Brasão", en: "Crest", fr: "Écusson", es: "Escudo" },
            tipo: { pt: "Especial", en: "Special", fr: "Spéciale", es: "Especial" }
          };
        }
        if (!detalhes.nomePopular && i === 13 && pais.sigla !== "FWC" && pais.sigla !== "CC") {
          detalhes = {
            nomePopular: { pt: "Time", en: "Team", fr: "Équipe", es: "Equipo" },
            tipo: { pt: "Equipe", en: "Team", fr: "Équipe", es: "Equipo" }
          };
        }

        const nomeGrupo = grupo.grupo?.[idiomaAtual] || grupo.grupo;
        const nomePopular = detalhes.nomePopular?.[idiomaAtual] || detalhes.nomePopular || "";
        const tipo = detalhes.tipo?.[idiomaAtual] || detalhes.tipo || "";
        const busca = `${codigo} ${nomePais} ${nomeGrupo} ${nomePopular} ${tipo}`.toLowerCase();

        if (!busca.includes(termo)) continue;

        paisTemResultado = true;
        grupoTemResultado = true;

        const quantidadeAtual = quantidades[codigo] || 0;
        if (mostrarSomenteFaltantes && quantidadeAtual > 0) continue;

        const figurinha = document.createElement("div");

        let estadoClasse = "nao-tenho";
        let statusTexto = traducoes[idiomaAtual].naoTenho;
        if (quantidadeAtual === 1) { estadoClasse = "tenho"; statusTexto = traducoes[idiomaAtual].tenho; }
        if (quantidadeAtual > 1) { estadoClasse = "repetida"; statusTexto = traducoes[idiomaAtual].repetida; }

        let classeTipo = "";
        const tipoAtual = (detalhes.tipo?.[idiomaAtual] || detalhes.tipo || "")
          .toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const grupoAtual = (grupo.grupo?.[idiomaAtual] || grupo.grupo || "")
          .toString().normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
        const siglaAtual = (pais.sigla || "").toUpperCase();
        const ehCoca = siglaAtual === "CC" || grupoAtual.includes("coca");
        const ehEspecial = !ehCoca && (tipoAtual.includes("especial") || tipoAtual.includes("special") || tipoAtual.includes("speciale"));
        const ehEquipe = tipoAtual.includes("equipe") || tipoAtual.includes("team") || tipoAtual.includes("equipo");

        if (ehEspecial) classeTipo = "especial";
        if (ehEquipe) classeTipo = "equipe";
        if (ehCoca) classeTipo = "coca";

        figurinha.className = `figurinha ${estadoClasse} ${classeTipo}`;
        figurinha.addEventListener("click", () => alterarQuantidade(codigo, 1));

        figurinha.innerHTML = `
          <div class="codigo">${codigo}</div>
          ${detalhes.nomePopular ? `<div class="nome-figurinha">${detalhes.nomePopular?.[idiomaAtual] || detalhes.nomePopular}</div>` : ""}
          ${detalhes.nomePopular && !["especial", "equipe", "coca"].includes(classeTipo) ? `
            <div class="tipo-figurinha">${detalhes.tipo?.[idiomaAtual] || detalhes.tipo || pais.nome?.[idiomaAtual] || pais.nome}</div>
          ` : ""}
          <div class="status">${statusTexto}</div>
          <div class="controles">
            <button onclick="event.stopPropagation(); alterarQuantidade('${codigo}', -1)">-</button>
            <span class="quantidade">${quantidadeAtual}</span>
            <button onclick="event.stopPropagation(); alterarQuantidade('${codigo}', 1)">+</button>
          </div>
        `;

        figurinhasDiv.appendChild(figurinha);
      }

      if (paisTemResultado) {
        paisDiv.appendChild(tituloPais);
        paisDiv.appendChild(figurinhasDiv);
        grupoDiv.appendChild(paisDiv);
      }
    });

    if (grupoTemResultado) colecaoDiv.appendChild(grupoDiv);
  });

  atualizarStats();
  renderizarEstatisticas();
}

document.getElementById("toggleFaltantes").addEventListener("click", () => {
  mostrarSomenteFaltantes = !mostrarSomenteFaltantes;
  document.getElementById("toggleFaltantes").classList.toggle("active", mostrarSomenteFaltantes);
  atualizarTextosInterface();
  renderizar();
});

document.getElementById("exportarBtn").addEventListener("click", () => {
  const dados = JSON.stringify(quantidades, null, 2);
  const blob = new Blob([dados], { type: "application/json" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "backup-figurinhas-copa-2026.json";
  link.click();
  URL.revokeObjectURL(link.href);
});

document.getElementById("importarInput").addEventListener("change", event => {
  const arquivo = event.target.files[0];
  if (!arquivo) return;

  const leitor = new FileReader();
  leitor.onload = e => {
    const t = traducoes[idiomaAtual];
    try {
      const dadosImportados = JSON.parse(e.target.result);
      if (!backupEhValido(dadosImportados)) {
        mostrarToast(t.arquivoInvalidoApp, "erro");
        event.target.value = "";
        return;
      }
      quantidades = dadosImportados;
      salvar();
      renderizar();
      mostrarToast(t.backupImportado);
      event.target.value = "";
    } catch {
      mostrarToast(t.arquivoInvalido, "erro");
      event.target.value = "";
    }
  };
  leitor.readAsText(arquivo);
});

function atualizarTextosInterface() {
  const t = traducoes[idiomaAtual];

  document.querySelector("label[for='languageSelect']").innerText = `🌍 ${t.idioma}`;
  document.querySelector("label[for='albumSelect']").innerText = t.album;
  document.querySelector("#totalPossuidas + p").innerText = t.possuidas;
  document.querySelector("#faltando + p").innerText = t.faltando;
  document.querySelector("#repetidas + p").innerText = t.repetidas;
  searchInput.placeholder = t.pesquisar;
  document.getElementById("toggleFaltantes").innerText =
    mostrarSomenteFaltantes ? t.mostrarTodos : t.mostrarFaltantes;
  document.getElementById("exportarBtn").innerText = t.exportarBackup;

  const importLabel = document.querySelector(".import-label");
  if (importLabel) importLabel.childNodes[0].textContent = t.importarBackup + " ";

  if (albumAtual) {
    albumInfo.innerHTML = `
      <img src="${albumAtual.capa}" alt="${albumAtual.nome[idiomaAtual]}" />
      <div>
        <h2>${albumAtual.nome[idiomaAtual]}</h2>
        <p>${albumAtual.tipo[idiomaAtual]} • ${albumAtual.ano}</p>
        <p>${albumAtual.descricao[idiomaAtual]}</p>
        <p><strong>${albumAtual.totalFigurinhas}</strong> ${t.figurinhasNoAlbum}</p>
      </div>
    `;
  }

  toggleStats.innerText = statsContent.classList.contains("hidden")
    ? `📊 ${t.verEstatisticas}`
    : `📊 ${t.ocultarEstatisticas}`;

  document.querySelector("#pdfTodasLabel span").innerText = t.pdfTodas;
  document.querySelector("#pdfFaltantesLabel span").innerText = t.somenteFaltantes;
  document.querySelector("#pdfRepetidasLabel span").innerText = t.somenteRepetidas;
  document.querySelector("#pdfPossuidasLabel span").innerText = t.somentePossuidas;
  document.getElementById("exportarPdfBtn").innerText = `📄 ${t.exportarPdf}`;
}

async function carregarAlbum() {
  try {
    const arquivoAlbum = albumSelect.value;
    const resposta = await fetch(arquivoAlbum);
    if (!resposta.ok) throw new Error("Arquivo do álbum não encontrado.");
    albumAtual = await resposta.json();
    estrutura = albumAtual.categorias;
    preencherFiltroGrupos();
    renderizarNavbarGrupos();
    
    atualizarTextosInterface();
    renderizar();
  } catch (erro) {
    console.error("Erro ao carregar o álbum:", erro);
    mostrarToast("Não foi possível carregar o álbum.", "erro");
  }
}

searchInput.addEventListener("input", renderizar);
albumSelect.addEventListener("change", carregarAlbum);

languageSelect.addEventListener("change", event => {
  idiomaAtual = event.target.value;
  atualizarTextosInterface();
  preencherFiltroGrupos();
  renderizarNavbarGrupos();
  renderizar();
});

groupFilter.addEventListener("change", renderizar);

toggleStats.addEventListener("click", () => {
  statsContent.classList.toggle("hidden");
  const t = traducoes[idiomaAtual];
  toggleStats.innerText = statsContent.classList.contains("hidden")
    ? `📊 ${t.verEstatisticas}`
    : `📊 ${t.ocultarEstatisticas}`;
});

function textoTraduzido(valor) {
  if (!valor) return "";
  if (typeof valor === "string") return valor;
  return valor[idiomaAtual] || valor.pt || "";
}

function obterModoArquivo(modo, t) {
  const nomes = {
    todas: t.pdfTodasArquivo,
    faltantes: t.pdfFaltantesArquivo,
    possuidas: t.pdfPossuidasArquivo,
    repetidas: t.pdfRepetidasArquivo
  };
  return nomes[modo] || modo;
}

function deveIncluirNoPdf(codigo, modo) {
  const qtd = quantidades[codigo] || 0;
  const repetidas = Math.max(qtd - 1, 0);
  if (modo === "todas") return true;
  if (modo === "faltantes") return qtd === 0;
  if (modo === "possuidas") return qtd > 0;
  if (modo === "repetidas") return repetidas > 0;
  return true;
}

// ─── Exportar PDF (async — pré-carrega bandeiras antes de gerar) ─────────────
exportarPdfBtn.addEventListener("click", async () => {
  const t = traducoes[idiomaAtual];

  // Desabilita botão e mostra status
  exportarPdfBtn.disabled = true;
  exportarPdfBtn.innerText = t.carregandoBandeiras;

  // Pré-carrega todas as bandeiras necessárias
  const siglasNecessarias = estrutura
    .flatMap(g => g.secoes)
    .map(s => s.sigla)
    .filter(s => BANDEIRAS_ISO[s]);

  await Promise.all([...new Set(siglasNecessarias)].map(carregarBandeiraPdf));

  // Reabilita botão
  exportarPdfBtn.disabled = false;
  exportarPdfBtn.innerText = `📄 ${t.exportarPdf}`;

  // ── Geração do PDF ──────────────────────────────────────────────────────────
  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");

  const modo = document.querySelector("input[name='pdfMode']:checked").value;

  const modoTraduzido = {
    todas: t.pdfTodas,
    faltantes: t.pdfFaltantes,
    possuidas: t.pdfPossuidas,
    repetidas: t.pdfRepetidas
  };

  const modoArquivo = obterModoArquivo(modo, t);

  const larguraPagina = 210;
  const alturaPagina = 297;

  let paginaAtual = 1;
  let totalExibido = 0;

  function desenharCabecalho() {
    doc.setFillColor(12, 48, 92);
    doc.rect(0, 0, larguraPagina, 20, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(18);
    doc.setFont(undefined, "bold");
    doc.text(t.pdfTitulo, 10, 12);
    doc.setFontSize(12);
    doc.text(t.pdfSubtitulo, larguraPagina / 2, 12, { align: "center" });
    doc.setTextColor(12, 48, 92);
    doc.setFontSize(8);
    doc.setFont(undefined, "bold");
    doc.text(`${t.pdfPagina} ${paginaAtual} ${t.pdfDe} 2`, 10, 28);
    doc.text(`${t.pdfModo}: ${modoTraduzido[modo]}`, larguraPagina - 10, 28, { align: "right" });
    doc.setFont(undefined, "normal");
    doc.setTextColor(0, 0, 0);
  }

  function desenharRodape(mostrarTotal = false) {
    const yRodape = alturaPagina - 12;
    doc.setFillColor(12, 48, 92);
    doc.rect(0, yRodape, larguraPagina, 12, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(7);
    doc.setFont(undefined, "bold");
    doc.text(`${t.pdfModo}: ${modoTraduzido[modo]}`, 10, yRodape + 7);
    if (mostrarTotal) {
      doc.text(`${t.pdfTotalExibido}: ${totalExibido}`, larguraPagina / 2, yRodape + 7, { align: "center" });
    }
    doc.text(t.pdfTitulo, larguraPagina - 10, yRodape + 7, { align: "right" });
    doc.setTextColor(0, 0, 0);
    doc.setFont(undefined, "normal");
  }

  function novaPagina() {
    desenharRodape(false);
    doc.addPage();
    paginaAtual++;
    desenharCabecalho();
  }

  function desenharTituloGrupo(nome, x, y, cor) {
    doc.setFillColor(cor[0], cor[1], cor[2]);
    doc.roundedRect(x, y, 88, 5.5, 1.6, 1.6, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6);
    doc.setFont(undefined, "bold");
    doc.text(nome, x + 2.5, y + 4);
    doc.setTextColor(0, 0, 0);
  }

  // ── desenharPais: badge de sigla + bandeirinha + lista de códigos ───────────
  function desenharPais(secao, x, y, corBadge) {
    const inicio = secao.inicio ?? 1;
    const fim = secao.fim ?? 20;

    // Badge da sigla
    doc.setFillColor(corBadge[0], corBadge[1], corBadge[2]);
    doc.roundedRect(x, y - 3.6, 12, 4.8, 1, 1, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(4.8);
    doc.setFont(undefined, "bold");
    doc.text(secao.sigla, x + 6, y - 0.2, { align: "center" });
    doc.setFont(undefined, "normal");
    doc.setTextColor(0, 0, 0);

    // Bandeirinha ao lado do badge (se disponível no cache)
    const flagBase64 = _flagCache[secao.sigla];
    if (flagBase64) {
      try {
        doc.addImage(
          flagBase64,
          "PNG",
          x + 13,   // logo após o badge (que tem 12mm de largura)
          y - 3.6,  // alinhada verticalmente com o badge
          7,        // largura da bandeirinha em mm
          4.8       // altura da bandeirinha em mm
        );
      } catch (e) {
        // Silencia erros de imagem (ex.: CORS em alguns ambientes)
      }
    }

    // Lista de códigos: coluna esquerda (1-10) e direita (11-20)
    for (let n = 0; n < 10; n++) {
      const numeroEsquerda = inicio + n;
      const numeroDireita = inicio + n + 10;

      const codigoEsquerda =
        numeroEsquerda <= fim ? gerarCodigo(secao.sigla, numeroEsquerda) : null;
      const codigoDireita =
        numeroDireita <= fim ? gerarCodigo(secao.sigla, numeroDireita) : null;

      const itemY = y + 4 + n * 2.9;
      doc.setFontSize(4.7);

      if (codigoEsquerda && deveIncluirNoPdf(codigoEsquerda, modo)) {
        doc.text(codigoEsquerda, x, itemY);
        totalExibido++;
      }

      if (codigoDireita && deveIncluirNoPdf(codigoDireita, modo)) {
        doc.text(codigoDireita, x + 11, itemY);
        totalExibido++;
      }
    }
  }

  function desenharBlocoGrupo(grupo, x, y, cor) {
    const nomeGrupo = textoTraduzido(grupo.grupo);
    desenharTituloGrupo(nomeGrupo, x, y, cor);

    const larguraPais = 22.5;
    grupo.secoes.forEach((secao, index) => {
      const coluna = index % 4;
      const linha = Math.floor(index / 4);
      const xPais = x + coluna * larguraPais;
      const yPais = y + 9 + linha * 31;
      desenharPais(secao, xPais, yPais, cor);
    });
  }

  function desenharBlocoExtra(titulo, codigos, x, y, cor) {
    doc.setFillColor(cor[0], cor[1], cor[2]);
    doc.roundedRect(x, y, 88, 5.5, 1.6, 1.6, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(6);
    doc.setFont(undefined, "bold");
    doc.text(titulo, x + 2.5, y + 4);
    doc.setTextColor(0, 0, 0);
    doc.setFont(undefined, "normal");
    doc.setFontSize(5);

    let itemIndex = 0;
    codigos.forEach(codigo => {
      if (!deveIncluirNoPdf(codigo, modo)) return;
      const coluna = itemIndex % 4;
      const linha = Math.floor(itemIndex / 4);
      const itemX = x + 3 + coluna * 19;
      const itemY = y + 10 + linha * 3.2;
      doc.text(codigo, itemX, itemY);
      itemIndex++;
      totalExibido++;
    });

    if (itemIndex === 0) {
      doc.setTextColor(120, 120, 120);
      doc.setFontSize(5);
      doc.text("-", x + 3, y + 10);
      doc.setTextColor(0, 0, 0);
    }
  }

  const coresGrupos = [
    [0, 125, 70],
    [212, 175, 55],
    [200, 70, 55],
    [36, 0, 198],
    [120, 55, 160],
    [0, 120, 160]
  ];

  const codigosPaginaInicial = [
    "FWC-00", "FWC-1", "FWC-2", "FWC-3", "FWC-4",
    "FWC-5", "FWC-6", "FWC-7", "FWC-8"
  ];

  const codigosHistoricos = [];
  for (let i = 9; i <= 19; i++) codigosHistoricos.push(`FWC-${i}`);

  const codigosCoca = [];
  for (let i = 1; i <= 12; i++) codigosCoca.push(`CC${i}`);

  const gruposNormais = estrutura.filter(grupo => {
    const nome = textoTraduzido(grupo.grupo)
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    return !(
      nome.includes("coca") ||
      nome.includes("history") ||
      nome.includes("histor") ||
      nome.includes("hist") ||
      nome.includes("inicial") ||
      nome.includes("accueil") ||
      nome.includes("opening") ||
      nome.includes("home")
    );
  });

  const posicoesPagina1 = [
    [10, 60], [110, 60],
    [10, 116], [110, 116],
    [10, 172], [110, 172]
  ];

  const posicoesPagina2 = [
    [10, 58], [110, 58],
    [10, 114], [110, 114],
    [10, 170], [110, 170]
  ];

  desenharCabecalho();

  desenharBlocoExtra(t.pdfPaginaInicial, codigosPaginaInicial, 10, 30, [212, 175, 55]);

  gruposNormais.slice(0, 6).forEach((grupo, index) => {
    desenharBlocoGrupo(
      grupo,
      posicoesPagina1[index][0],
      posicoesPagina1[index][1],
      coresGrupos[index % coresGrupos.length]
    );
  });

  novaPagina();

  gruposNormais.slice(6, 12).forEach((grupo, index) => {
    desenharBlocoGrupo(
      grupo,
      posicoesPagina2[index][0],
      posicoesPagina2[index][1],
      coresGrupos[index % coresGrupos.length]
    );
  });

  desenharBlocoExtra(t.pdfHistoricos, codigosHistoricos, 10, 240, [120, 55, 160]);
  desenharBlocoExtra(t.pdfCromosEspeciais, codigosCoca, 110, 240, [229, 57, 53]);

  desenharRodape(true);

  const nomeArquivo = `album-2026-${modoArquivo}.pdf`;
  doc.save(nomeArquivo);
});

const bottomTabs =
  document.querySelectorAll(".bottom-tab");

const pages = {
  home: document.getElementById("page-home"),
  grupos: document.getElementById("page-grupos"),
  buscar: document.getElementById("page-buscar"),
  stats: document.getElementById("page-stats"),
  config: document.getElementById("page-config")
};

function abrirPagina(nomePagina) {

  document.querySelectorAll(".app-page")
    .forEach(page => {
      page.classList.remove("active-page");
    });

  pages[nomePagina]
    ?.classList.add("active-page");

  bottomTabs.forEach(tab => {
    tab.classList.remove("active");

    if (tab.dataset.page === nomePagina) {
      tab.classList.add("active");
    }
  });

  /* Atualizações especiais */
  if (nomePagina === "stats") {
    document.getElementById("statsContentClone")
      .innerHTML =
      document.getElementById("statsContent")
      .innerHTML;
  }
}

bottomTabs.forEach(tab => {
  tab.addEventListener("click", () => {
    abrirPagina(tab.dataset.page);
  });
});

/* Página inicial */
abrirPagina("home");

carregarAlbum();