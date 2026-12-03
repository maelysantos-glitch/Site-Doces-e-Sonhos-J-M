// =========================================================
// 1. CONFIGURAÇÕES, SABORES E PREÇOS
// =========================================================
const CONFIG = {
    whatsapp: "5511999999999", // Troque pelo número com DDI + DDD + número
    caixinhas: {
        4: 16.00,
        6: 22.50,
        12: 42.00
    }
};

const produtos = [
    {
        id: 1,
        nome: "Brigadeiro Tradicional",
        descricao: "Chocolate nobre cremoso coberto com granulado belga.",
        preco: 4.50,
        imagem: "https://images.unsplash.com/photo-1541783245831-57d6fb0926d3?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 2,
        nome: "Ninho com Nutella",
        descricao: "Massa macia de leite Ninho recheada com Nutella pura.",
        preco: 5.50,
        imagem: "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 3,
        nome: "Beijinho de Coco",
        descricao: "Doce de coco fresco suave finalizado com açúcar cristal.",
        preco: 4.50,
        imagem: "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: 4,
        nome: "Morango (Bicho de Pé)",
        descricao: "Brigadeiro rosa delicado com sabor intenso de morango.",
        preco: 4.50,
        imagem: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=600&q=80"
    }
];

let carrinho = [];

function formatarMoeda(valor) {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

// =========================================================
// 2. CARDÁPIO (COM "/ 1 unid.")
// =========================================================
const listaProdutosEl = document.getElementById("lista-produtos");

function renderizarCardapio() {
    if (!listaProdutosEl) return;

    listaProdutosEl.innerHTML = produtos.map((prod) => `
        <article class="produto">
            <img
                src="${prod.imagem}"
                alt="${prod.nome}"
                loading="lazy"
                onerror="this.style.display='none'"
            >
            <div class="produto-info">
                <h3>${prod.nome}</h3>
                <p>${prod.descricao}</p>
                <div class="preco">
                    ${formatarMoeda(prod.preco)}
                    <span class="unidade-preco">/ 1 unid.</span>
                </div>
                <button type="button" class="botao" onclick="adicionarProduto(${prod.id})">
                    Adicionar ao carrinho ♡
                </button>
            </div>
        </article>
    `).join("");
}

function adicionarProduto(id) {
    const prod = produtos.find((p) => p.id === id);
    if (!prod) return;

    const existente = carrinho.find((item) => item.tipo === "unidade" && item.id === id);
    if (existente) {
        existente.quantidade += 1;
    } else {
        carrinho.push({
            tipo: "unidade",
            id: prod.id,
            nome: prod.nome,
            preco: prod.preco,
            quantidade: 1,
            detalhes: ""
        });
    }

    atualizarCarrinho();
}

// =========================================================
// 3. MONTADOR DE CAIXINHAS
// =========================================================
const selectTamanho = document.getElementById("tamanho-caixa");
const saboresCaixaEl = document.getElementById("sabores-caixa");
const qtdEscolhidaEl = document.getElementById("quantidade-escolhida");
const limiteCaixaEl = document.getElementById("limite-caixa");
const precoCaixaEl = document.getElementById("preco-caixa");
const btnAdicionarCaixa = document.getElementById("adicionar-caixa");

function renderizarSaboresCaixa() {
    if (!saboresCaixaEl) return;

    saboresCaixaEl.innerHTML = produtos.map((prod, index) => `
        <div class="sabor-linha">
            <label for="sabor-${index}">
                <strong>${prod.nome}</strong>
                <small style="display: block; opacity: 0.8;">1 unidade por seleção</small>
            </label>
            <input
                type="number"
                id="sabor-${index}"
                min="0"
                max="12"
                value="0"
                data-sabor="${prod.nome}"
                class="input-sabor"
            >
        </div>
    `).join("");

    document.querySelectorAll(".input-sabor").forEach((input) => {
        input.addEventListener("input", atualizarCalculoCaixa);
    });

    if (selectTamanho) {
        selectTamanho.addEventListener("change", atualizarCalculoCaixa);
    }

    atualizarCalculoCaixa();
}

function atualizarCalculoCaixa() {
    if (!selectTamanho) return;

    const limite = parseInt(selectTamanho.value, 10) || 4;
    const precoDaCaixa = CONFIG.caixinhas[limite] || 0;

    if (limiteCaixaEl) limiteCaixaEl.textContent = limite;

    let soma = 0;
    document.querySelectorAll(".input-sabor").forEach((input) => {
        let val = parseInt(input.value, 10);
        if (!Number.isInteger(val) || val < 0) val = 0;
        if (val > limite) val = limite;
        input.value = val;
        soma += val;
    });

    if (qtdEscolhidaEl) qtdEscolhidaEl.textContent = soma;
    if (precoCaixaEl) precoCaixaEl.textContent = `Total: ${formatarMoeda(precoDaCaixa)}`;

    if (btnAdicionarCaixa) {
        if (soma === limite) {
            btnAdicionarCaixa.disabled = false;
            btnAdicionarCaixa.textContent = `Adicionar caixinha (${formatarMoeda(precoDaCaixa)}) ♡`;
        } else {
            btnAdicionarCaixa.disabled = true;
            const faltam = limite - soma;
            btnAdicionarCaixa.textContent = faltam > 0
                ? `Escolha mais ${faltam} brigadeiro(s)`
                : `Você passou ${Math.abs(faltam)} brigadeiro(s) do limite`;
        }
    }
}

if (btnAdicionarCaixa) {
    btnAdicionarCaixa.addEventListener("click", () => {
        const limite = parseInt(selectTamanho.value, 10) || 4;
        const precoDaCaixa = CONFIG.caixinhas[limite] || 0;

        let soma = 0;
        const saboresEscolhidos = [];

        document.querySelectorAll(".input-sabor").forEach((input) => {
            const qtd = parseInt(input.value, 10) || 0;
            soma += qtd;
            if (qtd > 0) {
                saboresEscolhidos.push(`${qtd}x ${input.dataset.sabor}`);
            }
        });

        if (soma !== limite) {
            alert(`Escolha exatamente ${limite} brigadeiros.`);
            return;
        }

        carrinho.push({
            tipo: "caixa",
            nome: `Caixinha com ${limite} brigadeiros`,
            preco: precoDaCaixa,
            quantidade: 1,
            detalhes: saboresEscolhidos.join(", ")
        });

        document.querySelectorAll(".input-sabor").forEach((input) => {
            input.value = 0;
        });

        atualizarCalculoCaixa();
        atualizarCarrinho();

        const secCarrinho = document.getElementById("carrinho");
        if (secCarrinho) {
            secCarrinho.scrollIntoView({ behavior: "smooth" });
        }
    });
}

// =========================================================
// 4. CARRINHO
// =========================================================
const itensCarrinhoEl = document.getElementById("itens-carrinho");
const totalEl = document.getElementById("total");
const contadorTopoEl = document.getElementById("contador");

function atualizarCarrinho() {
    let totalGeral = 0;
    let totalItens = 0;

    if (!itensCarrinhoEl) return;

    if (carrinho.length === 0) {
        itensCarrinhoEl.innerHTML = `<p class="vazio">♡ Seu carrinho está esperando por doces! ♡</p>`;
        if (totalEl) totalEl.textContent = "R$ 0,00";
        if (contadorTopoEl) contadorTopoEl.textContent = "0";
        return;
    }

    itensCarrinhoEl.innerHTML = carrinho.map((item, index) => {
        const subtotal = item.preco * item.quantidade;
        totalGeral += subtotal;
        totalItens += item.quantidade;

        return `
            <div class="item-carrinho">
                <div>
                    <strong>${item.quantidade}x ${item.nome}</strong>
                    ${item.detalhes ? `<br><small>Sabores: ${item.detalhes}</small>` : ""}
                </div>
                <div style="display: flex; align-items: center; gap: 12px;">
                    <strong>${formatarMoeda(subtotal)}</strong>
                    <button type="button" onclick="removerItem(${index})">Remover</button>
                </div>
            </div>
        `;
    }).join("");

    if (totalEl) totalEl.textContent = formatarMoeda(totalGeral);
    if (contadorTopoEl) contadorTopoEl.textContent = totalItens;
}

function removerItem(index) {
    carrinho.splice(index, 1);
    atualizarCarrinho();
}

// =========================================================
// 5. ENTREGA / RETIRADA, DATA MÍNIMA E WHATSAPP
// =========================================================
const selectRecebimento = document.getElementById("recebimento");
const dadosEntregaEl = document.getElementById("dados-entrega");
const campoEndereco = document.getElementById("endereco");
const formCliente = document.getElementById("form-cliente");
const campoData = document.getElementById("data-pedido");

if (campoData) {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");
    campoData.min = `${ano}-${mes}-${dia}`;
}

if (selectRecebimento) {
    selectRecebimento.addEventListener("change", () => {
        const vaiEntregar = selectRecebimento.value === "Entrega";
        if (dadosEntregaEl) dadosEntregaEl.classList.toggle("escondido", !vaiEntregar);
        if (campoEndereco) {
            campoEndereco.required = vaiEntregar;
            if (!vaiEntregar) campoEndereco.value = "";
        }
    });
}

if (formCliente) {
    formCliente.addEventListener("submit", (e) => {
        e.preventDefault();

        if (carrinho.length === 0) {
            alert("Seu carrinho está vazio! Adicione algum doce antes de finalizar.");
            return;
        }

        const nome = document.getElementById("nome").value.trim();
        const telefone = document.getElementById("telefone").value.trim();
        const recebimento = selectRecebimento ? selectRecebimento.value : "";
        const endereco = campoEndereco ? campoEndereco.value.trim() : "";
        const data = campoData ? campoData.value : "";
        const pagamento = document.getElementById("pagamento").value;
        const obs = document.getElementById("observacao").value.trim();

        if (!nome || !telefone || !recebimento || !data || !pagamento) {
            alert("Preencha todos os campos obrigatórios!");
            return;
        }

        if (recebimento === "Entrega" && !endereco) {
            alert("Informe o endereço de entrega!");
            return;
        }

        let totalGeral = 0;
        let texto = `Olá, *Doces e Sonhos*! Gostaria de fazer um pedido:\n\n`;

        carrinho.forEach((item) => {
            const subtotal = item.preco * item.quantidade;
            totalGeral += subtotal;
            texto += `• ${item.quantidade}x ${item.nome} - ${formatarMoeda(subtotal)}\n`;
            if (item.detalhes) {
                texto += `   _(${item.detalhes})_\n`;
            }
        });

        texto += `\n*Total:* ${formatarMoeda(totalGeral)}\n`;
        texto += `*Cliente:* ${nome} (${telefone})\n`;
        texto += `*Recebimento:* ${recebimento}\n`;
        if (recebimento === "Entrega") texto += `*Endereço:* ${endereco}\n`;
        texto += `*Data:* ${data}\n`;
        texto += `*Pagamento:* ${pagamento}\n`;
        if (obs) texto += `*Obs:* ${obs}\n`;

        const url = `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(texto)}`;
        window.open(url, "_blank");
    });
}

// =========================================================
// 6. INICIALIZAÇÃO
// =========================================================
renderizarCardapio();
renderizarSaboresCaixa();
atualizarCarrinho(); 