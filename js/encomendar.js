const CASACOS_OK = (typeof CASACOS !== "undefined" ? CASACOS : []).filter(c => c && c.nome);
const FATOS_OK = (typeof FATOS !== "undefined" ? FATOS : []).filter(c => c && c.nome);
const EXTRAS_OK = CASACOS_OK.concat(FATOS_OK);
const MODELOS = ["Logo TR3Ø WEAR", "Menino da Rosa"].concat(EXTRAS_OK.map(c => c.nome));
const CORES_PADRAO = ["Branca", "Preta", "Castanha", "Rosa meio bebé"];
const TAMS_PADRAO = ["S", "M", "L", "XL", "XXL"];
let CORES = CORES_PADRAO;
let TAMS = TAMS_PADRAO;
const OUTRO_BAIRRO = "Outro bairro (a combinar)";
const ESPERA = 20000;
let ultimoEnvio = 0;
let anunciaT = 0;

const limpa = (t, max) => t.replace(/[\u0000-\u001F\u007F*_~`]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);
const qtdAtual = () => Math.min(20, Math.max(1, parseInt($("qtd").value) || 1));

/* Bairros vêm do config.js (uma só fonte de verdade) */
BAIRROS.slice().sort((x, y) => x.taxa - y.taxa || x.nome.localeCompare(y.nome, "pt")).forEach(b => {
    const o = document.createElement("option");
    o.value = b.nome;
    o.textContent = b.nome + " · " + kz(b.taxa);
    $("bairro").appendChild(o);
});
const oc = document.createElement("option");
oc.value = OUTRO_BAIRRO;
oc.textContent = OUTRO_BAIRRO;
$("bairro").appendChild(oc);

/* Casacos e fatos: aparecem no seletor de modelo, com preço, cores e tamanhos próprios */
function grupoModelos(rotulo, lista){
    if(!lista.length) return;
    const grupo = document.createElement("optgroup");
    grupo.label = rotulo;
    lista.forEach(c => {
        const o = document.createElement("option");
        o.textContent = c.nome;
        grupo.appendChild(o);
    });
    $("modelo").appendChild(grupo);
}
grupoModelos("Casacos", CASACOS_OK);
grupoModelos("Fatos", FATOS_OK);

const produtoAtual = () => EXTRAS_OK.find(c => c.nome === $("modelo").value) || null;

function enche(select, lista){
    const antes = select.value;
    select.textContent = "";
    lista.forEach(v => {
        const o = document.createElement("option");
        o.textContent = v;
        select.appendChild(o);
    });
    if(lista.includes(antes)) select.value = antes;
    else if(select.id === "tam" && lista.includes("M")) select.value = "M";
}

function aplicaProduto(){
    const p = produtoAtual();
    CORES = p && p.cores && p.cores.length ? p.cores : CORES_PADRAO;
    TAMS = p && p.tamanhos && p.tamanhos.length ? p.tamanhos : TAMS_PADRAO;
    enche($("cor"), CORES);
    enche($("tam"), TAMS);
    atualizaTotal();
}

/* Seletor de bairros (zonas + pesquisa), sincronizado com o <select> escondido */
const chips = $("bairroChips");
window.tr3oMontaBairros(chips, { outro: { valor: OUTRO_BAIRRO, nome: "Outro bairro", sub: "a combinar" } });

chips.addEventListener("click", e => {
    const b = e.target.closest(".chip");
    if(!b) return;
    $("bairro").value = b.dataset.valor;
    $("bairro").dispatchEvent(new Event("change"));
    chips.classList.remove("erro");
    if(navigator.vibrate){ try{ navigator.vibrate(12); }catch(_){} }
    if(window.tr3oChip) window.tr3oChip(b);
});

/* Rota da entrega: aparece quando escolhes o bairro e anima (GSAP) */
let rotaAnterior = { bairro: "", gratis: false };

function atualizaRota(c){
    const rota = $("rota");
    const nome = c.luanda ? $("bairro").value : "";

    chips.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", String(x.dataset.valor === nome)));
    if(nome && chips.tr3oSelecionar) chips.tr3oSelecionar(nome);
    $("campoBairro").classList.toggle("escolhido", !!nome);

    if(!nome){
        rota.hidden = true;
        rotaAnterior = { bairro: "", gratis: false };
        return;
    }

    const era = rota.hidden ? "entrada" : "troca";
    rota.hidden = false;
    $("rotaPara").textContent = nome === OUTRO_BAIRRO ? "o teu bairro" : nome;
    $("rotaZona").textContent = window.tr3oZonaNome(c.bairro ? c.bairro.taxa : null);
    rota.querySelector(".rota-pista").style.setProperty("--alcance", window.tr3oAlcance(c.bairro ? c.bairro.taxa : null) + "%");
    $("rotaTaxa").textContent = c.taxa === null ? "A combinar" : (c.taxa === 0 ? "Grátis" : kz(c.taxa));
    $("rotaTaxa").classList.toggle("gratis", c.taxa === 0);

    const estado = { evento: era, taxa: c.taxa, gratis: c.taxa === 0, real: c.bairro ? c.bairro.taxa : null };
    if(nome !== rotaAnterior.bairro){
        if(window.tr3oRotaAnima) window.tr3oRotaAnima(estado);
        if(window.tr3oDestaque){ window.tr3oDestaque($("vEntrega")); window.tr3oDestaque($("total")); }
    }else if(c.taxa === 0 && !rotaAnterior.gratis){
        if(window.tr3oRotaAnima) window.tr3oRotaAnima({ evento: "gratis", taxa: 0, gratis: true });
        if(window.tr3oDestaque) window.tr3oDestaque($("vEntrega"));
    }
    rotaAnterior = { bairro: nome, gratis: c.taxa === 0 };
}

/* Cálculo: pares a PRECO_PAR, peça sobrante a PRECO */
function calcula(){
    const q = qtdAtual();
    const prod = produtoAtual();
    const semPreco = !!prod && !(Number(prod.preco) > 0);
    const unit = prod ? (semPreco ? 0 : Number(prod.preco)) : (PRECOS_MODELO[$("modelo").value] || PRECO);
    const promoVale = !prod && unit * 2 > PRECO_PAR; /* a promoção "leva 2" só entra quando poupa dinheiro */
    const pares = promoVale ? Math.floor(q / 2) : 0;
    const cheio = q * unit;
    const pecas = pares * PRECO_PAR + (q - pares * 2) * unit;
    const desconto = cheio - pecas;
    const luanda = $("prov").value === "Luanda";
    const bairro = BAIRROS.find(b => b.nome === $("bairro").value);
    const gratis = luanda && !!bairro && pecas > ENTREGA_GRATIS_ACIMA;
    let taxa = null; /* null = ainda por definir / a combinar */

    if(luanda && bairro) taxa = gratis ? 0 : bairro.taxa;

    const total = pecas + (taxa || 0);
    return { q, unit, prod, semPreco, promoVale, pares, cheio, pecas, desconto, luanda, bairro, gratis, taxa, total };
}

function atualizaTotal(){
    const c = calcula();

    $("lPecas").textContent = c.q + (c.q === 1 ? " peça" : " peças") + " × " + kz(c.unit);
    $("vPecas").textContent = kz(c.cheio);

    $("linhaDesc").hidden = c.desconto <= 0;
    $("vDesc").textContent = "− " + kz(c.desconto);

    $("lEntrega").textContent = c.bairro ? "Entrega · " + c.bairro.nome : "Entrega";
    if(c.taxa === null){
        $("vEntrega").textContent = c.luanda && !$("bairro").value ? "Escolhe o bairro" : "A combinar";
    }else{
        $("vEntrega").textContent = c.taxa === 0 ? "Grátis" : kz(c.taxa);
    }
    $("vEntrega").classList.toggle("verde", c.taxa === 0);

    tr3oNumero($("total"), c.total);
    $("metade").textContent = "2 × " + kz(c.total / 2) + (c.taxa === null ? " + entrega" : "");
    tr3oNumero($("agora"), c.total / 2);

    clearTimeout(anunciaT);
    anunciaT = setTimeout(() => { $("anuncio").textContent = "Total do pedido: " + kz(c.total); }, 700);

    /* Barra de entrega grátis */
    const falta = ENTREGA_GRATIS_ACIMA - c.pecas;
    $("barraGratis").style.width = Math.min(100, Math.round(c.pecas / ENTREGA_GRATIS_ACIMA * 100)) + "%";
    $("txtGratis").textContent = c.pecas > ENTREGA_GRATIS_ACIMA
        ? "Entrega grátis neste pedido."
        : "Faltam " + kz(falta) + " para entrega grátis.";

    /* Dica da promoção */
    const prox = PRECO_PAR - c.unit;
    $("dicaPromo").hidden = !c.promoVale;
    $("dicaPromo").textContent = c.q % 2 === 1
        ? "Leva mais 1 e essa peça sai por " + kz(prox) + " (leva 2 por " + kz(PRECO_PAR) + ")."
        : "Promoção aplicada: leva 2 por " + kz(PRECO_PAR) + ".";

    atualizaRota(c);

    /* Casaco sem preço definido: o preço confirma-se no WhatsApp */
    document.querySelector(".conta .gratis").hidden = c.semPreco;
    if(c.semPreco){
        if($("total")._tw) $("total")._tw.kill();
        if($("agora")._tw) $("agora")._tw.kill();
        $("total")._v = undefined;
        $("agora")._v = undefined;
        $("lPecas").textContent = c.q + (c.q === 1 ? " peça" : " peças") + " · preço a confirmar";
        $("vPecas").textContent = "A confirmar";
        $("total").textContent = "A confirmar";
        $("agora").textContent = "50% do total";
        $("metade").textContent = "Confirmamos o preço no WhatsApp";
    }
    $("resumo").textContent = $("modelo").value + " · " + $("cor").value + " · " + $("tam").value + " × " + c.q;
    return c;
}

/* Província: Luanda mostra bairros; outra província pede texto livre */
function atualizaProvincia(){
    const luanda = $("prov").value === "Luanda";
    $("campoBairro").hidden = !luanda;
    $("campoOutra").hidden = luanda;
    atualizaTotal();
}

const params = new URLSearchParams(location.search);
const modeloUrl = params.get("m");
const corUrl = params.get("c");
if(MODELOS.includes(modeloUrl)) $("modelo").value = modeloUrl;
aplicaProduto();
if(CORES.includes(corUrl)) $("cor").value = corUrl;

const bairroUrl = params.get("b");
if(BAIRROS.some(b => b.nome === bairroUrl)){
    $("bairro").value = bairroUrl;
    atualizaTotal();
}

$("qtd").addEventListener("input", atualizaTotal);
$("qMenos").addEventListener("click", () => { $("qtd").value = Math.max(1, qtdAtual() - 1); atualizaTotal(); });
$("qMais").addEventListener("click", () => { $("qtd").value = Math.min(20, qtdAtual() + 1); atualizaTotal(); });
["cor", "tam", "bairro"].forEach(id => $(id).addEventListener("change", atualizaTotal));
$("modelo").addEventListener("change", aplicaProduto);
$("prov").addEventListener("change", atualizaProvincia);
document.querySelectorAll(".form input, .form select").forEach(el => {
    el.addEventListener("input", () => el.classList.remove("erro"));
});
atualizaProvincia();

/* Método de pagamento: mostra só o painel escolhido */
function metodoAtual(){
    const r = document.querySelector("input[name='pagto']:checked");
    return r ? r.value : "iban";
}

function mostraMetodo(){
    const express = metodoAtual() === "express";
    document.querySelectorAll(".metodo").forEach(l => l.classList.toggle("sel", l.querySelector("input").checked));
    $("painelIban").hidden = express;
    $("painelExpress").hidden = !express;
}

document.querySelectorAll("input[name='pagto']").forEach(r => r.addEventListener("change", mostraMetodo));
mostraMetodo();

function falha(id, texto){
    $("msg").textContent = texto;
    const el = id === "bairro" ? chips.querySelector(".chip") : $(id);
    (id === "bairro" ? chips : el).classList.add("erro");
    el.focus({ preventScroll: true });
    el.scrollIntoView({ behavior: reduzMovimento ? "auto" : "smooth", block: "center" });
}

$("orderForm").addEventListener("submit", e => {
    e.preventDefault();

    if($("site").value) return;

    const agora = Date.now();
    if(agora - ultimoEnvio < ESPERA){
        $("msg").textContent = "Aguarda uns segundos antes de enviar outro pedido.";
        return;
    }

    const nome = limpa($("nome").value, 60);
    const tel = limpa($("tel").value, 20);
    const end = limpa($("end").value, 80);
    const obs = limpa($("obs").value, 200);
    const modelo = $("modelo").value;
    const cor = $("cor").value;
    const tam = $("tam").value;
    const digitos = tel.replace(/\D/g, "");
    const luanda = $("prov").value === "Luanda";
    const outra = limpa($("outra").value, 60);
    const bairroSel = $("bairro").value;

    if(!nome) return falha("nome", "Escreve o teu nome.");
    if(!tel) return falha("tel", "Escreve o teu telefone.");
    if(!/^[+\d\s()-]+$/.test(tel) || digitos.length < 9 || digitos.length > 13) return falha("tel", "Telefone inválido. Usa só números, por exemplo 9XX XXX XXX.");
    if(luanda && !bairroSel) return falha("bairro", "Escolhe o teu bairro para calcular a entrega.");
    if(luanda && bairroSel !== OUTRO_BAIRRO && !BAIRROS.some(b => b.nome === bairroSel)) return falha("bairro", "Bairro inválido. Atualiza a página.");
    if(!luanda && !outra) return falha("outra", "Diz-nos a província e a localidade.");
    if(!end) return falha("end", "Indica um ponto de referência para a entrega.");
    if(!$("aceito").checked) return falha("aceito", "Aceita os termos e a política de privacidade para enviar.");
    if(!MODELOS.includes(modelo) || !CORES.includes(cor) || !TAMS.includes(tam)){
        $("msg").textContent = "Opção inválida. Atualiza a página.";
        return;
    }

    $("msg").textContent = "";
    const c = calcula();
    const local = luanda ? "Luanda — " + bairroSel : outra;
    const entregaTxt = c.taxa === null ? "a combinar no WhatsApp" : (c.taxa === 0 ? "Grátis" : kz(c.taxa));

    const texto =
`*NOVA ENCOMENDA — TR3Ø WEAR*

*Cliente:* ${nome}
*Telefone:* ${tel}

*Modelo:* ${modelo}
*Cor:* ${cor}
*Tamanho:* ${tam}
*Quantidade:* ${c.q}

*Entrega:* ${local} — ${end}
*Peças:* ${c.semPreco ? "preço a confirmar" : kz(c.pecas)}${c.desconto > 0 ? " (promoção leva 2: poupas " + kz(c.desconto) + ")" : ""}
*Taxa de entrega:* ${entregaTxt}
*Total:* ${c.semPreco ? "a confirmar" : kz(c.total) + (c.taxa === null ? " + entrega" : "")}
*Pagar agora (50%):* ${c.semPreco ? "depois de confirmarmos o preço" : kz(c.total / 2)} por ${metodoAtual() === "express" ? "Multicaixa Express" : "transferência (IBAN)"}
*Obs:* ${obs || "—"}`;

    ultimoEnvio = agora;

    /* Animação do botão: o carrinho arranca e fica "Pedido pronto" */
    const btn = document.querySelector(".send");
    const lb = btn.querySelector(".lb");
    const ic = btn.querySelector(".ic");
    const original = lb.textContent;
    btn.classList.add("is-sending");
    lb.textContent = "A preparar o pedido…";
    setTimeout(() => {
        btn.classList.remove("is-sending");
        btn.classList.add("is-done");
        lb.textContent = "Pedido pronto · confirma no WhatsApp";
        ic.className = "bi bi-check2-circle ic";
    }, reduzMovimento ? 0 : 900);
    setTimeout(() => {
        btn.classList.remove("is-done");
        lb.textContent = original;
        ic.className = "bi bi-cart3 ic";
    }, 5000);

    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(texto), "_blank", "noopener,noreferrer");
});
