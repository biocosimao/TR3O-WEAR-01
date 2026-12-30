const $ = id => document.getElementById(id);
const kz = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + " Kz";
const reduzMovimento = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Loader: carrinho de compras (Lottie) ----------
   Se a biblioteca Lottie não carregar, fica o carrinho SVG de reserva. */
(function(){
    const loader = $("loader");
    if(!loader) return;
    const caixa = $("loaderCart");

    try{
        if(caixa && window.lottie && window.LOTTIE_LOADER){
            const alvo = document.createElement("div");
            alvo.className = "lottie-alvo";
            caixa.appendChild(alvo);
            const anim = lottie.loadAnimation({
                container: alvo,
                renderer: "svg",
                loop: true,
                autoplay: !reduzMovimento,
                animationData: window.LOTTIE_LOADER,
                rendererSettings: { preserveAspectRatio: "xMidYMid meet" }
            });
            anim.addEventListener("DOMLoaded", () => {
                caixa.classList.add("lottie-ok");
                if(reduzMovimento) anim.goToAndStop(40, true);
            });
            anim.addEventListener("data_failed", () => alvo.remove());
        }
    }catch(e){}

    let feito = false;
    const esconde = () => {
        if(feito) return;
        feito = true;
        window.dispatchEvent(new Event("tr3o:pronto"));
        loader.classList.add("done");
        setTimeout(() => loader.remove(), 700);
    };

    /* Barra de progresso: sobe de 0% a 100% durante LOADER_MS; fica em 99% se a página ainda não carregou */
    const DUR = reduzMovimento ? 600 : (typeof LOADER_MS !== "undefined" && Number(LOADER_MS) > 0 ? Number(LOADER_MS) : 1800);
    const barra = $("loaderBarra");
    const pct = $("loaderPct");
    const inicio = performance.now();
    let carregada = document.readyState === "complete";
    const pinta = v => {
        if(barra) barra.style.transform = "scaleX(" + (v / 100) + ")";
        if(pct) pct.textContent = Math.round(v) + "%";
    };
    const passo = () => {
        if(feito) return;
        let v = Math.min(100, (performance.now() - inicio) / DUR * 100);
        if(!carregada) v = Math.min(v, 99);
        pinta(v);
        if(v >= 100){ esconde(); return; }
        requestAnimationFrame(passo);
    };
    if(!carregada) window.addEventListener("load", () => { carregada = true; });
    requestAnimationFrame(passo);
    window.addEventListener("pageshow", e => { if(e.persisted) esconde(); });
    setTimeout(esconde, 6000);
})();

/* ---------- Menu mobile ---------- */
const menuBtn = $("menuBtn");
const nav = $("nav");

if(menuBtn && nav){
    const fecha = () => {
        nav.classList.remove("open");
        menuBtn.setAttribute("aria-expanded", "false");
    };

    menuBtn.setAttribute("aria-expanded", "false");
    menuBtn.onclick = () => {
        const aberto = nav.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(aberto));
    };

    nav.querySelectorAll("a").forEach(a => { a.onclick = fecha; });
    document.addEventListener("keydown", e => { if(e.key === "Escape") fecha(); });
    document.addEventListener("click", e => {
        if(!nav.contains(e.target) && !menuBtn.contains(e.target)) fecha();
    });
    window.addEventListener("resize", () => { if(window.innerWidth > 860) fecha(); });
}

/* ---------- Botão flutuante do WhatsApp ---------- */
const waFloat = $("waFloat");
if(waFloat && typeof WHATSAPP_NUMBER !== "undefined"){
    waFloat.href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent("Olá! Quero saber mais sobre a TR3Ø WEAR.");
}

/* ---------- Bairros: zonas, alcance da rota e seletor com pesquisa ---------- */
const ZONAS = [
    { nome: "Perto", ate: 1000 },
    { nome: "Média distância", ate: 1800 },
    { nome: "Longe", ate: 3000 },
    { nome: "Muito longe", ate: Infinity }
];

function zonaIndice(taxa){
    for(let i = 0; i < ZONAS.length; i++){ if(taxa <= ZONAS[i].ate) return i; }
    return ZONAS.length - 1;
}

window.tr3oZonaNome = taxa => (typeof taxa === "number" ? ZONAS[zonaIndice(taxa)].nome : "");

/* Quanto da pista o camião percorre: a taxa mais baixa = viagem curta, a mais alta = pista toda */
window.tr3oAlcance = function(taxa){
    if(typeof taxa !== "number" || typeof BAIRROS === "undefined") return 100;
    const t = BAIRROS.map(b => b.taxa);
    const mn = Math.min.apply(null, t);
    const mx = Math.max.apply(null, t);
    const f = mx === mn ? 1 : Math.max(0, Math.min(1, (taxa - mn) / (mx - mn)));
    return Math.round((24 + 76 * f) * 10) / 10;
};

window.tr3oMontaBairros = function(container, opcoes){
    opcoes = opcoes || {};
    const norm = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
    const novo = (tag, classe, texto) => {
        const e = document.createElement(tag);
        if(classe) e.className = classe;
        if(texto) e.textContent = texto;
        return e;
    };

    container.textContent = "";
    container.classList.add("picker");

    const busca = novo("input", "busca-bairro");
    busca.type = "search";
    busca.placeholder = "Procura o teu bairro…";
    busca.autocomplete = "off";
    busca.maxLength = 40;
    busca.setAttribute("aria-label", "Procurar bairro");

    const abas = novo("div", "zonas");
    abas.setAttribute("role", "group");
    abas.setAttribute("aria-label", "Zonas de entrega");
    const grupo = novo("div", "zona-chips");
    const vazio = novo("p", "sem-bairro", "Nenhum bairro com esse nome. Tenta outra palavra.");
    vazio.hidden = true;

    const ordenados = BAIRROS.slice().sort((x, y) => x.taxa - y.taxa || x.nome.localeCompare(y.nome, "pt"));
    let ativa = 0;

    const botoes = ZONAS.map((z, i) => {
        const taxas = BAIRROS.filter(b => zonaIndice(b.taxa) === i).map(b => b.taxa);
        const b = novo("button", "zona-aba");
        b.type = "button";
        b.dataset.zona = i;
        b.appendChild(novo("span", "", z.nome));
        if(taxas.length){
            const mn = Math.min.apply(null, taxas), mx = Math.max.apply(null, taxas);
            b.appendChild(novo("small", "", mn === mx ? kz(mn) : kz(mn) + " – " + kz(mx)));
        }else{
            b.hidden = true;
        }
        abas.appendChild(b);
        return b;
    });

    const cria = (valor, nome, sub, zona) => {
        const c = novo("button", "chip");
        c.type = "button";
        c.dataset.valor = valor;
        if(zona !== undefined) c.dataset.zona = zona;
        c.dataset.busca = norm(nome);
        c.setAttribute("aria-pressed", "false");
        c.appendChild(novo("span", "", nome));
        c.appendChild(novo("small", "", sub));
        return c;
    };

    const chips = ordenados.map(b => cria(b.nome, b.nome, kz(b.taxa), zonaIndice(b.taxa)));
    chips.forEach(c => grupo.appendChild(c));

    function mostra(anima){
        const q = norm(busca.value.trim());
        abas.classList.toggle("em-busca", !!q);
        botoes.forEach((b, i) => b.setAttribute("aria-pressed", String(!q && i === ativa)));
        const vis = [];
        chips.forEach(c => {
            const ok = q ? c.dataset.busca.indexOf(q) !== -1 : Number(c.dataset.zona) === ativa;
            c.hidden = !ok;
            if(ok) vis.push(c);
        });
        vazio.hidden = vis.length > 0 || !q;
        if(anima && window.tr3oLista) window.tr3oLista(vis);
    }

    botoes.forEach((b, i) => b.addEventListener("click", () => { busca.value = ""; ativa = i; mostra(true); }));
    busca.addEventListener("input", () => mostra(true));
    busca.addEventListener("keydown", e => {
        if(e.key !== "Enter") return;
        e.preventDefault();
        const p = chips.find(c => !c.hidden);
        if(p) p.click();
    });
    container.addEventListener("click", e => {
        const c = e.target.closest(".chip");
        if(c && c.dataset.zona !== undefined) ativa = Number(c.dataset.zona);
    });

    container.append(busca, abas, grupo, vazio);

    if(opcoes.outro){
        const extra = novo("div", "zona-outro");
        extra.appendChild(novo("span", "", "Não encontras o teu bairro?"));
        extra.appendChild(cria(opcoes.outro.valor, opcoes.outro.nome, opcoes.outro.sub));
        container.appendChild(extra);
    }

    /* abre a zona do bairro escolhido (por exemplo vindo do link ?b=) */
    container.tr3oSelecionar = nome => {
        const c = chips.find(x => x.dataset.valor === nome);
        if(c && !busca.value){ ativa = Number(c.dataset.zona); mostra(false); }
    };

    mostra(false);
    return container;
};

/* ---------- Produtos de lista (casacos e fatos, vêm do config.js) ---------- */
function montaProdutos(listaId, breveId, origem, rotulo, ancora){
    const lista = $(listaId);
    if(!lista) return;
    const itens = (origem || []).filter(c => c && c.nome);

    if(!itens.length){
        lista.hidden = true;
        $(breveId).hidden = false;
        return;
    }

    const el = (tag, classe, texto) => {
        const e = document.createElement(tag);
        if(classe) e.className = classe;
        if(texto) e.textContent = texto;
        return e;
    };
    const otimizadas = window.IMG_OPT || {};
    const SIZES = "(max-width: 480px) 100vw, (max-width: 860px) 50vw, 380px";

    function foto(v, nome, i, aoFalhar){
        const direto = /\.(jpe?g|png|webp|avif)$/i.test(v);
        const img = document.createElement("img");
        img.src = direto ? v : "img/" + v + ".jpg";
        img.alt = nome + " — foto " + (i + 1);
        img.loading = i === 0 ? "eager" : "lazy";
        img.decoding = "async";
        img.addEventListener("error", aoFalhar);
        img.addEventListener("load", () => { if(img.naturalWidth / img.naturalHeight < 0.65) img.classList.add("alta"); });
        const larguras = !direto && otimizadas[v];
        if(!larguras || !larguras.length) return img;

        const pic = document.createElement("picture");
        ["avif", "webp"].forEach(ext => {
            const s = document.createElement("source");
            s.type = "image/" + ext;
            s.srcset = larguras.map(w => "img/opt/" + v + "-" + w + "." + ext + " " + w + "w").join(", ");
            s.sizes = SIZES;
            pic.appendChild(s);
        });
        pic.appendChild(img);
        return pic;
    }

    itens.forEach(c => {
        const card = el("div", "card");
        const im = el("div", "im");
        if(c.formato === "retrato") im.classList.add("retrato");
        if(c.selo) im.appendChild(el("span", "selo" + (/novo/i.test(c.selo) ? " novo" : ""), c.selo));

        const fotos = (c.imagens || (c.imagem ? [c.imagem] : []));
        const slides = el("div", "slides");
        slides.setAttribute("aria-label", "Fotos de " + c.nome);
        const contador = el("span", "contador");
        const prev = el("button", "seta seta-e");
        const prox = el("button", "seta seta-d");
        prev.type = prox.type = "button";
        prev.setAttribute("aria-label", "Foto anterior");
        prox.setAttribute("aria-label", "Foto seguinte");
        prev.appendChild(el("i", "bi bi-arrow-left"));
        prox.appendChild(el("i", "bi bi-arrow-right"));

        const atualiza = () => {
            const n = slides.querySelectorAll("img").length;
            im.classList.toggle("sem-foto", n === 0);
            im.classList.toggle("varias", n > 1);
            const i = Math.min(n, Math.round(slides.scrollLeft / Math.max(1, slides.clientWidth)) + 1);
            contador.textContent = i + "/" + n;
            prev.disabled = i <= 1;
            prox.disabled = i >= n;
        };
        const mover = d => slides.scrollBy({ left: d * slides.clientWidth, behavior: reduzMovimento ? "auto" : "smooth" });
        prev.addEventListener("click", () => mover(-1));
        prox.addEventListener("click", () => mover(1));
        slides.addEventListener("scroll", () => requestAnimationFrame(atualiza), { passive: true });

        fotos.forEach((v, i) => {
            const e = foto(v, c.nome, i, ev => {
                const alvo = ev.target.closest("picture") || ev.target;
                alvo.remove();
                atualiza();
            });
            slides.appendChild(e);
        });

        im.append(slides, prev, prox, contador);
        atualiza();

        const tx = el("div", "tx");
        tx.appendChild(el("h3", "", c.nome));
        tx.appendChild(el("p", "", c.descricao || ""));
        const temPreco = Number(c.preco) > 0;
        tx.appendChild(el("b", temPreco ? "" : "sem-preco", temPreco ? kz(Number(c.preco)) : "Preço no WhatsApp"));
        const a = el("a", "btn btn-buy");
        a.href = "encomendar.html?m=" + encodeURIComponent(c.nome) + (c.cores && c.cores[0] ? "&c=" + encodeURIComponent(c.cores[0]) : "");
        const ic = el("i", "bi bi-cart3 ic");
        ic.setAttribute("aria-hidden", "true");
        a.append(ic, el("span", "lb", "Encomendar"));
        tx.appendChild(a);
        card.append(im, tx);
        lista.appendChild(card);
    });

    const nav = $("nav");
    if(nav){
        const link = el("a", "", rotulo);
        link.href = ancora;
        nav.insertBefore(link, nav.querySelector('a[href="#galeria"]'));
    }
}

montaProdutos("listaCasacos", "casacosBreve", typeof CASACOS !== "undefined" ? CASACOS : [], "Casacos", "#casacos");
montaProdutos("listaFatos", "fatosBreve", typeof FATOS !== "undefined" ? FATOS : [], "Fato", "#fatos");

/* ---------- Entrega por bairro na página principal (com a animação da rota) ---------- */
(function(){
    const chips = $("bairroChips");
    if(!chips || $("orderForm") || typeof BAIRROS === "undefined") return;

    window.tr3oMontaBairros(chips);
    const cta = $("rotaCta");
    let atual = "";

    chips.addEventListener("click", e => {
        const btn = e.target.closest(".chip");
        if(!btn) return;
        const b = BAIRROS.find(x => x.nome === btn.dataset.valor);
        if(!b) return;
        const rota = $("rota");
        const era = rota.hidden ? "entrada" : "troca";

        chips.querySelectorAll(".chip").forEach(x => x.setAttribute("aria-pressed", String(x === btn)));
        $("blocoBairro").classList.add("escolhido");
        rota.hidden = false;
        $("rotaPara").textContent = b.nome;
        $("rotaZona").textContent = window.tr3oZonaNome(b.taxa);
        $("rotaTaxa").textContent = kz(b.taxa);
        $("rotaTaxa").classList.remove("gratis");
        rota.querySelector(".rota-pista").style.setProperty("--alcance", window.tr3oAlcance(b.taxa) + "%");
        cta.hidden = false;
        cta.href = "encomendar.html?b=" + encodeURIComponent(b.nome);

        if(navigator.vibrate){ try{ navigator.vibrate(12); }catch(_){} }
        if(window.tr3oChip) window.tr3oChip(btn);
        if(b.nome !== atual && window.tr3oRotaAnima) window.tr3oRotaAnima({ evento: era, taxa: b.taxa, gratis: false });
        atual = b.nome;
    });
})();

/* ---------- Botões de compra: o carrinho "arranca" ao clicar ---------- */
(function(){
    const botoes = document.querySelectorAll(".btn-buy[href]");
    botoes.forEach(a => {
        const lb = a.querySelector(".lb");
        if(lb) a.dataset.label = lb.textContent;

        a.addEventListener("click", e => {
            if(e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const href = a.getAttribute("href");
            if(!href || href.charAt(0) === "#" || reduzMovimento) return;
            e.preventDefault();
            if(a.classList.contains("is-adding")) return;
            a.classList.add("is-adding");
            if(lb) lb.textContent = "A adicionar…";
            setTimeout(() => { location.href = href; }, 650);
        });
    });

    /* ao voltar atrás no browser, os botões voltam ao normal */
    window.addEventListener("pageshow", e => {
        if(!e.persisted) return;
        botoes.forEach(a => {
            a.classList.remove("is-adding");
            const lb = a.querySelector(".lb");
            if(lb && a.dataset.label) lb.textContent = a.dataset.label;
        });
    });
})();

/* ---------- Entrega por bairro (lista na página inicial) ---------- */
(function(){
    const lista = document.querySelector("[data-bairros]");
    if(!lista || typeof BAIRROS === "undefined") return;
    BAIRROS.forEach(b => {
        const li = document.createElement("li");
        const nome = document.createElement("span");
        const taxa = document.createElement("b");
        nome.textContent = b.nome;
        taxa.textContent = kz(b.taxa);
        li.append(nome, taxa);
        lista.appendChild(li);
    });
})();

/* ---------- Pagamento manual: IBAN e Multicaixa Express ---------- */
(function(){
    const iban = typeof IBAN !== "undefined" ? IBAN.trim() : "";
    const banco = typeof IBAN_BANCO !== "undefined" ? IBAN_BANCO.trim() : "";
    const titular = typeof IBAN_TITULAR !== "undefined" ? IBAN_TITULAR.trim() : "";
    const express = typeof EXPRESS_NUMERO !== "undefined" ? EXPRESS_NUMERO.replace(/\D/g, "") : "";

    const mostra = (sel, ok) => document.querySelectorAll(sel).forEach(el => { el.hidden = !ok; });
    const preenche = (sel, v) => document.querySelectorAll(sel).forEach(el => {
        el.textContent = v;
        if(el.parentElement && el.parentElement.hasAttribute("data-linha")) el.parentElement.hidden = !v;
    });

    mostra("[data-iban-ok]", !!iban);
    mostra("[data-iban-vazio]", !iban);
    mostra("[data-express-ok]", !!express);
    mostra("[data-express-vazio]", !express);

    preenche("[data-iban-texto]", iban);
    preenche("[data-iban-banco]", banco);
    preenche("[data-iban-titular]", titular);
    preenche("[data-express-texto]", express.replace(/(\d{3})(?=\d)/g, "$1 "));

    function liga(seletor, valor){
        if(!valor) return;
        document.querySelectorAll(seletor).forEach(btn => {
            const lb = btn.querySelector(".lb");
            const ic = btn.querySelector("i");
            const lbOriginal = lb ? lb.textContent : "";
            const icOriginal = ic ? ic.className : "";
            btn.addEventListener("click", async () => {
                let ok = false;
                try{
                    await navigator.clipboard.writeText(valor);
                    ok = true;
                }catch(e){
                    const t = document.createElement("textarea");
                    t.value = valor;
                    t.setAttribute("readonly", "");
                    t.style.position = "fixed";
                    t.style.opacity = "0";
                    document.body.appendChild(t);
                    t.select();
                    try{ ok = document.execCommand("copy"); }catch(_){}
                    t.remove();
                }
                if(!ok) return;
                btn.classList.add("copiado");
                if(lb) lb.textContent = "Copiado";
                if(ic) ic.className = "bi bi-check2";
                setTimeout(() => {
                    btn.classList.remove("copiado");
                    if(lb) lb.textContent = lbOriginal;
                    if(ic) ic.className = icOriginal;
                }, 2200);
            });
        });
    }

    liga("[data-copy-iban]", iban.replace(/[\s.]/g, ""));
    liga("[data-copy-express]", express);
})();

/* ---------- Números que sobem/descem (usa GSAP quando existe) ---------- */
window.tr3oNumero = function(el, valor){
    if(!window.gsap || reduzMovimento || typeof el._v === "undefined"){
        el.textContent = kz(valor);
        el._v = valor;
        return;
    }
    if(el._tw) el._tw.kill();
    const o = { v: el._v };
    el._tw = gsap.to(o, {
        v: valor,
        duration: .5,
        ease: "power2.out",
        onUpdate(){ el.textContent = kz(o.v); el._v = o.v; },
        onComplete(){ el.textContent = kz(valor); el._v = valor; }
    });
};

/* ---------- Links de WhatsApp nas páginas legais + condições de troca ---------- */
(function(){
    if(typeof WHATSAPP_NUMBER !== "undefined"){
        document.querySelectorAll("a[data-wa]").forEach(a => {
            a.href = "https://wa.me/" + WHATSAPP_NUMBER;
            a.target = "_blank";
            a.rel = "noopener noreferrer";
        });
    }
    const troca = document.querySelector("[data-troca]");
    if(troca && typeof TROCA_CONDICOES !== "undefined" && TROCA_CONDICOES.trim()){
        troca.textContent = TROCA_CONDICOES.trim();
    }
})();

/* ---------- Aviso de cookies (o site não usa cookies; guardamos só a escolha) ---------- */
(function(){
    const CHAVE = "tr3o_aviso_cookies";
    const lido = () => { try{ return localStorage.getItem(CHAVE) === "1"; }catch(e){ return false; } };
    const grava = () => { try{ localStorage.setItem(CHAVE, "1"); }catch(e){} };
    let aviso = null;

    function mostra(){
        if(aviso) return;
        aviso = document.createElement("div");
        aviso.className = "cookie-aviso";
        aviso.setAttribute("role", "region");
        aviso.setAttribute("aria-label", "Aviso de cookies");

        const p = document.createElement("p");
        p.append("Este site não usa cookies de rastreio nem de publicidade. ");
        const a = document.createElement("a");
        a.href = "cookies.html";
        a.textContent = "Saber mais";
        p.appendChild(a);

        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn";
        b.textContent = "Entendi";
        b.addEventListener("click", () => {
            grava();
            aviso.remove();
            aviso = null;
        });

        aviso.append(p, b);
        document.body.appendChild(aviso);
    }

    if(!lido()){
        const espera = $("loader") ? 2200 : 400;
        setTimeout(mostra, espera);
    }

    document.querySelectorAll("[data-reabrir-cookies]").forEach(btn => {
        btn.addEventListener("click", () => {
            try{ localStorage.removeItem(CHAVE); }catch(e){}
            mostra();
        });
    });
})();
