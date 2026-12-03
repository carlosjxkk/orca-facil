// Estado inicial dos dados (tenta carregar do navegador ou cria um padrão)
let dados = JSON.parse(localStorage.getItem('orcafacil_dados')) || {
  setorAtivoId: 'setor-1',
  setores: [
    {
      id: 'setor-1',
      nome: 'Geral',
      itens: []
    }
  ]
};

// Elementos da tela
const listaAbas = document.getElementById('lista-abas');
const nomeSetorAtivo = document.getElementById('nome-setor-ativo');
const listaItens = document.getElementById('lista-itens');
const mensagemVazia = document.getElementById('mensagem-vazia');
const totalSetorEl = document.getElementById('total-setor');
const totalGeralEl = document.getElementById('total-geral');

const formItem = document.getElementById('form-item');
const inputDescricao = document.getElementById('input-descricao');
const inputValor = document.getElementById('input-valor');

const btnNovoSetor = document.getElementById('btn-novo-setor');
const btnRenomearSetor = document.getElementById('btn-renomear-setor');
const btnExcluirSetor = document.getElementById('btn-excluir-setor');
const btnCopiar = document.getElementById('btn-copiar');

// Elementos do modal de copiar setores
const modalCopiar = document.getElementById('modal-copiar');
const opcoesSetoresCopiar = document.getElementById('opcoes-setores-copiar');
const btnCancelarCopiar = document.getElementById('btn-cancelar-copiar');
const btnConfirmarCopiar = document.getElementById('btn-confirmar-copiar');

// Formata número para Real brasileiro (R$ 0,00)
function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// Salva no navegador
function salvarDados() {
  localStorage.setItem('orcafacil_dados', JSON.stringify(dados));
}

// Retorna o objeto do setor selecionado no momento
function getSetorAtivo() {
  return dados.setores.find(s => s.id === dados.setorAtivoId) || dados.setores[0];
}

// Formata um setor mantendo a estrutura original
function formatarTextoSetor(setor) {
  let texto = `*ORÇAMENTO - ${setor.nome.toUpperCase()}*\n\n`;
  setor.itens.forEach(item => {
    texto += `• ${item.descricao}: ${formatarMoeda(item.valor)}\n`;
  });

  const total = setor.itens.reduce((acc, i) => acc + i.valor, 0);
  texto += `\n*Total: ${formatarMoeda(total)}*`;
  return texto;
}

function fecharModalCopiar() {
  if (modalCopiar) {
    modalCopiar.classList.add('oculto');
  }
}

// Atualiza toda a tela
function renderizar() {
  const setorAtivo = getSetorAtivo();
  dados.setorAtivoId = setorAtivo.id;

  // 1. Renderizar Abas
  listaAbas.innerHTML = '';
  dados.setores.forEach(setor => {
    const btn = document.createElement('button');
    btn.className = `aba ${setor.id === setorAtivo.id ? 'ativa' : ''}`;
    btn.textContent = setor.nome;
    btn.onclick = () => {
      dados.setorAtivoId = setor.id;
      salvarDados();
      renderizar();
    };
    listaAbas.appendChild(btn);
  });

  // 2. Atualizar Título do Setor
  nomeSetorAtivo.textContent = setorAtivo.nome;

  // 3. Renderizar Itens do Setor Ativo
  listaItens.innerHTML = '';
  if (setorAtivo.itens.length === 0) {
    mensagemVazia.style.display = 'block';
  } else {
    mensagemVazia.style.display = 'none';
    setorAtivo.itens.forEach((item, index) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${item.descricao}</td>
        <td class="coluna-valor">${formatarMoeda(item.valor)}</td>
        <td class="coluna-acao">
          <button class="btn-remover-item" title="Remover item" onclick="removerItem(${index})">✕</button>
        </td>
      `;
      listaItens.appendChild(tr);
    });
  }

  // 4. Calcular Total do Setor Ativo
  const somaSetor = setorAtivo.itens.reduce((acc, item) => acc + item.valor, 0);
  totalSetorEl.textContent = formatarMoeda(somaSetor);

  // 5. Calcular Total Geral (todos os setores somados)
  const somaGeral = dados.setores.reduce((accSetor, setor) => {
    const subSoma = setor.itens.reduce((accItem, item) => accItem + item.valor, 0);
    return accSetor + subSoma;
  }, 0);
  totalGeralEl.textContent = formatarMoeda(somaGeral);
}

// Adicionar novo item
formItem.addEventListener('submit', (e) => {
  e.preventDefault();
  const descricao = inputDescricao.value.trim();
  const valor = parseFloat(inputValor.value);

  if (!descricao || isNaN(valor) || valor < 0) return;

  const setorAtivo = getSetorAtivo();
  setorAtivo.itens.push({ descricao, valor });

  inputDescricao.value = '';
  inputValor.value = '';
  inputDescricao.focus(); // Volta o cursor para digitar o próximo item rápido

  salvarDados();
  renderizar();
});

// Remover item
window.removerItem = function(index) {
  const setorAtivo = getSetorAtivo();
  setorAtivo.itens.splice(index, 1);
  salvarDados();
  renderizar();
};

// Criar novo setor
btnNovoSetor.addEventListener('click', () => {
  const nome = prompt('Nome do novo setor (ex: Elétrica, Cozinha, PC Novo):');
  if (!nome || !nome.trim()) return;

  const novoId = 'setor-' + Date.now();
  dados.setores.push({
    id: novoId,
    nome: nome.trim(),
    itens: []
  });
  dados.setorAtivoId = novoId;

  salvarDados();
  renderizar();
});

// Renomear setor
btnRenomearSetor.addEventListener('click', () => {
  const setorAtivo = getSetorAtivo();
  const novoNome = prompt('Novo nome para este setor:', setorAtivo.nome);
  if (!novoNome || !novoNome.trim()) return;

  setorAtivo.nome = novoNome.trim();
  salvarDados();
  renderizar();
});

// Excluir setor
btnExcluirSetor.addEventListener('click', () => {
  if (dados.setores.length <= 1) {
    alert('Você precisa ter pelo menos um setor ativo.');
    return;
  }

  const setorAtivo = getSetorAtivo();
  if (confirm(`Tem certeza que deseja excluir o setor "${setorAtivo.nome}" e todos os seus itens?`)) {
    dados.setores = dados.setores.filter(s => s.id !== setorAtivo.id);
    dados.setorAtivoId = dados.setores[0].id;
    salvarDados();
    renderizar();
  }
});

// Abre a janela para escolher 1 ou vários setores
btnCopiar.addEventListener('click', () => {
  const setoresComItens = dados.setores.filter(s => s.itens.length > 0);
  if (setoresComItens.length === 0) {
    alert('Adicione itens em pelo menos um setor antes de copiar o orçamento.');
    return;
  }

  const setorAtivo = getSetorAtivo();
  opcoesSetoresCopiar.innerHTML = '';

  dados.setores.forEach(setor => {
    const label = document.createElement('label');
    label.className = 'opcao-setor';

    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.value = setor.id;
    checkbox.checked = setor.id === setorAtivo.id;

    const span = document.createElement('span');
    const totalSetor = setor.itens.reduce((acc, i) => acc + i.valor, 0);
    span.textContent = `${setor.nome} (${formatarMoeda(totalSetor)})`;

    label.appendChild(checkbox);
    label.appendChild(span);
    opcoesSetoresCopiar.appendChild(label);
  });

  modalCopiar.classList.remove('oculto');
});

if (btnCancelarCopiar) {
  btnCancelarCopiar.addEventListener('click', fecharModalCopiar);
}

if (modalCopiar) {
  modalCopiar.addEventListener('click', (e) => {
    if (e.target === modalCopiar) fecharModalCopiar();
  });
}

if (btnConfirmarCopiar) {
  btnConfirmarCopiar.addEventListener('click', () => {
    const selecionadosIds = Array.from(
      opcoesSetoresCopiar.querySelectorAll('input[type="checkbox"]:checked')
    ).map(cb => cb.value);

    if (selecionadosIds.length === 0) {
      alert('Selecione pelo menos um setor.');
      return;
    }

    const setoresEscolhidos = dados.setores.filter(s => selecionadosIds.includes(s.id));
    const textoFinal = setoresEscolhidos
      .map(formatarTextoSetor)
      .join('\n\n────────────────────\n\n');

    navigator.clipboard.writeText(textoFinal).then(() => {
      fecharModalCopiar();
      const textoOriginal = btnCopiar.textContent;
      btnCopiar.textContent = 'Copiado! ✓';
      setTimeout(() => (btnCopiar.textContent = textoOriginal), 2000);
    });
  });
}

// Inicializa a tela ao carregar
renderizar();