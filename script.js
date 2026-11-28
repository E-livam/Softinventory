// Estado da aplicação
let estoque = [];
const CHAVE_STORAGE = 'estoque_pme_unisa';

// Inicialização
document.addEventListener('DOMContentLoaded', () => {
    carregarDados();
    renderizarTabela();
    verificarAlertas();
});

// --- Funções de Persistência ---
function salvarDados() {
    localStorage.setItem(CHAVE_STORAGE, JSON.stringify(estoque));
}

function carregarDados() {
    const dados = localStorage.getItem(CHAVE_STORAGE);
    if (dados) {
        estoque = JSON.parse(dados);
    }
}

// --- Funções de Renderização ---
function renderizarTabela() {
    const tbody = document.querySelector('#tabela-estoque tbody');
    tbody.innerHTML = '';

    estoque.forEach(produto => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${produto.codigo}</td>
            <td>${produto.nome}</td>
            <td>${produto.quantidade}</td>
            <td>R$ ${produto.precoCusto.toFixed(2)}</td>
            <td>R$ ${produto.precoVenda.toFixed(2)}</td>
            <td>${formatarData(produto.validade)}</td>
            <td>
                <button class="btn-acao btn-entrada" onclick="movimentarEstoque('${produto.codigo}', 1)">+ Entrada</button>
                <button class="btn-acao btn-saida" onclick="movimentarEstoque('${produto.codigo}', -1)">- Saída</button>
                <button class="btn-acao btn-excluir" onclick="excluirProduto('${produto.codigo}')">Excluir</button>
            </td>
        `;
        tbody.appendChild(tr);
    });
}

function verificarAlertas() {
    const listaAlertas = document.getElementById('lista-alertas');
    listaAlertas.innerHTML = '';
    let temAlertas = false;
    const hoje = new Date();

    estoque.forEach(produto => {
        // Alerta de Estoque Baixo
        if (produto.quantidade <= 5) {
            adicionarAlerta(`⚠️ Estoque baixo: ${produto.nome} (Qtd: ${produto.quantidade})`);
            temAlertas = true;
        }
        // Alerta de Validade
        if (produto.validade) {
            const dataValidade = new Date(produto.validade);
            const diffTime = dataValidade - hoje;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            
            if (diffDays >= 0 && diffDays <= 7) {
                adicionarAlerta(`⏰ Validade próxima: ${produto.nome} (Vence em ${diffDays} dias)`);
                temAlertas = true;
            }
        }
    });

    if (!temAlertas) {
        listaAlertas.innerHTML = '<li style="border-left-color: green; background-color: #f0fff0;">✅ Nenhum alerta no momento.</li>';
    }
}

function adicionarAlerta(mensagem) {
    const li = document.createElement('li');
    li.textContent = mensagem;
    document.getElementById('lista-alertas').appendChild(li);
}

// --- Funções de Lógica de Negócio ---
document.getElementById('form-produto').addEventListener('submit', function(e) {
    e.preventDefault();

    const codigo = document.getElementById('codigo').value.trim();
    const nome = document.getElementById('nome').value.trim();
    const quantidade = parseInt(document.getElementById('quantidade').value);
    const precoCusto = parseFloat(document.getElementById('precoCusto').value);
    const precoVenda = parseFloat(document.getElementById('precoVenda').value);
    const validade = document.getElementById('validade').value;

    // Validação de duplicidade
    if (estoque.some(p => p.codigo === codigo)) {
        alert('Erro: Já existe um produto com este código!');
        return;
    }

    const novoProduto = { codigo, nome, quantidade, precoCusto, precoVenda, validade };
    estoque.push(novoProduto);
    
    salvarDados();
    renderizarTabela();
    verificarAlertas();
    this.reset();
    alert('Produto cadastrado com sucesso!');
});

function movimentarEstoque(codigo, delta) {
    const produto = estoque.find(p => p.codigo === codigo);
    if (!produto) return;

    if (delta < 0 && produto.quantidade + delta < 0) {
        alert('Erro: Estoque insuficiente para esta saída!');
        return;
    }

    produto.quantidade += delta;
    salvarDados();
    renderizarTabela();
    verificarAlertas();
}

function excluirProduto(codigo) {
    if (confirm(`Tem certeza que deseja excluir o produto ${codigo}?`)) {
        estoque = estoque.filter(p => p.codigo !== codigo);
        salvarDados();
        renderizarTabela();
        verificarAlertas();
    }
}

// --- Utilitários ---
function formatarData(dataString) {
    if (!dataString) return '-';
    const partes = dataString.split('-');
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
}
