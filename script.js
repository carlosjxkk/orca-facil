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

// Copiar resumo formatado para WhatsApp
btnCopiar.addEventListener('click', () => {
  const setorAtivo = getSetorAtivo();
  if (setorAtivo.itens.length === 0) {
    alert('Adicione itens antes de copiar o orçamento.');
    return;
  }

  let texto = `*ORÇAMENTO - ${setorAtivo.nome.toUpperCase()}*\n\n`;
  setorAtivo.itens.forEach(item => {
    texto += `• ${item.descricao}: ${formatarMoeda(item.valor)}\n`;
  });

  const total = setorAtivo.itens.reduce((acc, i) => acc + i.valor, 0);
  texto += `\n*Total: ${formatarMoeda(total)}*`;

  navigator.clipboard.writeText(texto).then(() => {
    const textoOriginal = btnCopiar.textContent;
    btnCopiar.textContent = 'Copiado! ✓';
    setTimeout(() => btnCopiar.textContent = textoOriginal, 2000);
  });
});

// Inicializa a tela ao carregar
renderizar();