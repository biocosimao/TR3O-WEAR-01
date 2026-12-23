/* ===== Tema por mês: favicon, mensagem, luzes, neve e fogo-de-artifício =====
   Dezembro (até 26) = Natal | 27 Dez e Janeiro = Ano Novo | outros meses = normal.
   Teste: ?tema=natal  ?tema=anonovo  ?tema=nenhum (ou TEMA_SAZONAL no config.js). */
(function(){
    const VALIDOS = ["natal", "anonovo", "nenhum"];
    const hoje = new Date();
    const mes = hoje.getMonth() + 1;
    const dia = hoje.getDate();
    const pedido = new URLSearchParams(location.search).get("tema");
    const cfg = typeof TEMA_SAZONAL !== "undefined" ? TEMA_SAZONAL : "auto";

    let tema = "nenhum";
    if(VALIDOS.includes(pedido)) tema = pedido;
    else if(VALIDOS.includes(cfg)) tema = cfg;
    else if(mes === 12 && dia <= 26) tema = "natal";
    else if((mes === 12 && dia >= 27) || mes === 1) tema = "anonovo";

    if(tema === "nenhum") return;
    document.documentElement.dataset.tema = tema;

    const ano = mes >= 7 ? hoje.getFullYear() + 1 : hoje.getFullYear();

    /* ---------- Favicon do separador ---------- */
    const svg = {
        natal:
            "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='#11100f'/>" +
            "<text x='32' y='54' font-size='38' font-family='Arial' font-weight='900' text-anchor='middle' fill='#b98a62'>Ø</text>" +
            "<path d='M12 28Q18 2 46 6Q40 16 46 28Z' fill='#c8372d'/><rect x='10' y='25' width='40' height='8' rx='4' fill='#fff'/><circle cx='47' cy='8' r='5.5' fill='#fff'/></svg>",
        anonovo:
            "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'><rect width='64' height='64' rx='14' fill='#11100f'/>" +
            "<text x='32' y='45' font-size='30' font-family='Arial' font-weight='900' text-anchor='middle' fill='#e0b979'>" + String(ano).slice(-2) + "</text>" +
            "<circle cx='12' cy='13' r='2.5' fill='#fff'/><circle cx='52' cy='11' r='3' fill='#b98a62'/><circle cx='54' cy='52' r='2.5' fill='#fff'/></svg>"
    }[tema];

    let icone = document.querySelector('link[rel~="icon"]');
    if(!icone){
        icone = document.createElement("link");
        icone.rel = "icon";
        document.head.appendChild(icone);
    }
    icone.href = "data:image/svg+xml," + encodeURIComponent(svg);

    /* ---------- Mensagem na barra de cima ---------- */
    const faixa = document.querySelector(".topbar span:nth-child(2)");
    if(faixa){
        const b = document.createElement("b");
        b.textContent = "leva 2 por 18.500 Kz";
        faixa.textContent = (tema === "natal" ? "Feliz Natal! " : "Feliz " + ano + "! ") + "Menino da Rosa: ";
        faixa.appendChild(b);
    }

    /* Efeitos visuais completos só na loja. No formulário e nos textos legais fica calmo. */
    if(!document.getElementById("nav")) return;
    if(reduzMovimento) {
        if(tema === "natal") luzes(true);
        return;
    }

    const CHAVE = "tr3o_efeitos_off";
    const lerOff = () => { try{ return localStorage.getItem(CHAVE) === "1"; }catch(e){ return false; } };
    const gravaOff = v => { try{ localStorage.setItem(CHAVE, v ? "1" : "0"); }catch(e){} };
    const mobile = () => window.innerWidth <= 860;

    function luzes(estatico){
        const header = document.querySelector("header");
        if(!header || header.querySelector(".luzes")) return;
        const caixa = document.createElement("div");
        caixa.className = "luzes";
        caixa.setAttribute("aria-hidden", "true");
        const n = Math.max(10, Math.min(40, Math.round(window.innerWidth / 38)));
        for(let i = 0; i < n; i++){
            const l = document.createElement("span");
            l.style.setProperty("--i", i);
            caixa.appendChild(l);
        }
        header.appendChild(caixa);
    }

    /* ---------- Motor de partículas (canvas) ---------- */
    function criaCanvas(classe){
        const cv = document.createElement("canvas");
        cv.className = "fx-canvas " + (classe || "");
        cv.setAttribute("aria-hidden", "true");
        document.body.appendChild(cv);
        const ctx = cv.getContext("2d");
        const api = { cv, ctx, w: 0, h: 0 };
        api.mede = () => {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            api.w = window.innerWidth;
            api.h = window.innerHeight;
            cv.width = api.w * dpr;
            cv.height = api.h * dpr;
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        };
        api.mede();
        return api;
    }

    function ciclo(fn){
        let ativo = true;
        let ultimo = performance.now();
        let rid = 0;
        const passo = agora => {
            if(!ativo) return;
            const dt = Math.min(50, agora - ultimo) / 16.7;
            ultimo = agora;
            fn(dt);
            rid = requestAnimationFrame(passo);
        };
        rid = requestAnimationFrame(passo);
        return () => { ativo = false; cancelAnimationFrame(rid); };
    }

    /* ---------- Neve (Natal) ---------- */
    let neveApi = null;
    let neveParar = null;
    let flocos = [];

    function iniciaNeve(){
        if(neveApi) return;
        neveApi = criaCanvas("fx-neve");
        const alvo = () => Math.max(24, Math.min(mobile() ? 34 : 90, Math.round(neveApi.w / (mobile() ? 11 : 16))));
        const novo = (topo) => {
            const r = 1.2 + Math.random() * 2.8;
            return { x: Math.random() * neveApi.w, y: topo ? -8 : Math.random() * neveApi.h, r, v: .35 + r * .26, f: Math.random() * 6.28, a: .55 + Math.random() * .4 };
        };
        const ajusta = () => {
            const n = alvo();
            while(flocos.length < n) flocos.push(novo(false));
            flocos.length = Math.min(flocos.length, n);
        };
        ajusta();
        neveParar = ciclo(dt => {
            const { ctx, w, h } = neveApi;
            ctx.clearRect(0, 0, w, h);
            for(const f of flocos){
                f.f += .012 * dt;
                f.y += f.v * dt;
                f.x += Math.sin(f.f) * .45 * dt;
                if(f.y > h + 8){ Object.assign(f, novo(true)); }
                if(f.x > w + 8) f.x = -8;
                if(f.x < -8) f.x = w + 8;
                ctx.beginPath();
                ctx.arc(f.x, f.y, f.r, 0, 6.283);
                ctx.fillStyle = "rgba(255,255,255," + f.a + ")";
                ctx.fill();
                ctx.lineWidth = 1;
                ctx.strokeStyle = "rgba(121,76,45,.3)";
                ctx.stroke();
            }
        });
        neveApi.redimensiona = () => { neveApi.mede(); ajusta(); };
    }

    function paraNeve(){
        if(neveParar) neveParar();
        if(neveApi) neveApi.cv.remove();
        neveApi = null;
        neveParar = null;
        flocos = [];
    }

    /* ---------- Confetes e fogo-de-artifício (Ano Novo) ---------- */
    const CORES = ["#b98a62", "#e0b979", "#ffffff", "#e9a7b8", "#94633f"];
    let fogoParar = null;

    function lancaFogo(){
        if(fogoParar) return;
        const api = criaCanvas("fx-fogo");
        const parts = [];
        const leve = mobile();
        const conf = leve ? 50 : 90;
        for(let i = 0; i < conf; i++){
            parts.push({ tipo: "c", x: Math.random() * api.w, y: -10 - Math.random() * api.h * .5, vx: (Math.random() - .5) * 1.2, vy: 1.6 + Math.random() * 2.4, w: 5 + Math.random() * 6, h: 8 + Math.random() * 8, rot: Math.random() * 6.28, vr: (Math.random() - .5) * .2, cor: CORES[i % CORES.length], vida: 1, queda: 0 });
        }
        const rajadas = [[.22, .3, 0], [.72, .24, 700], [.48, .4, 1400]];
        const inicio = performance.now();
        const feitas = new Set();
        const estoura = (px, py) => {
            const n = leve ? 36 : 60;
            const cor = CORES[Math.floor(Math.random() * CORES.length)];
            for(let i = 0; i < n; i++){
                const ang = (i / n) * 6.283;
                const vel = 2 + Math.random() * 3.2;
                parts.push({ tipo: "f", x: px, y: py, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel, cor, vida: 1, queda: .045 });
            }
        };
        fogoParar = ciclo(dt => {
            const { ctx, w, h } = api;
            const t = performance.now() - inicio;
            rajadas.forEach((r, i) => { if(t >= r[2] && !feitas.has(i)){ feitas.add(i); estoura(w * r[0], h * r[1]); } });
            ctx.clearRect(0, 0, w, h);
            for(let i = parts.length - 1; i >= 0; i--){
                const p = parts[i];
                p.x += p.vx * dt;
                p.y += p.vy * dt;
                p.vy += p.queda * dt;
                if(p.tipo === "f"){ p.vx *= .985; p.vida -= .012 * dt; }
                else { p.rot += p.vr * dt; p.vida = t > 3600 ? Math.max(0, p.vida - .02 * dt) : 1; }
                if(p.vida <= 0 || p.y > h + 20){ parts.splice(i, 1); continue; }
                ctx.globalAlpha = Math.max(0, p.vida);
                ctx.fillStyle = p.cor;
                if(p.tipo === "f"){
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, 2.2, 0, 6.283);
                    ctx.fill();
                }else{
                    ctx.save();
                    ctx.translate(p.x, p.y);
                    ctx.rotate(p.rot);
                    ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
                    ctx.restore();
                }
            }
            ctx.globalAlpha = 1;
            if(!parts.length && t > 2200){
                fogoParar();
                fogoParar = null;
                api.cv.remove();
            }
        });
    }

    /* ---------- Botão para ligar/desligar efeitos ---------- */
    function botao(){
        const zona = document.querySelector("header .icons");
        if(!zona) return null;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "fx-toggle";
        b.innerHTML = '<i class="bi ' + (tema === "natal" ? "bi-snow" : "bi-stars") + '" aria-hidden="true"></i>';
        b.setAttribute("aria-label", tema === "natal" ? "Neve de Natal" : "Festa de Ano Novo");
        zona.insertBefore(b, zona.firstChild);
        return b;
    }

    function inicia(){
        if(tema === "natal"){
            luzes(false);
            if(!lerOff()) iniciaNeve();
        }else if(tema === "anonovo"){
            let visto = false;
            try{ visto = sessionStorage.getItem("tr3o_fogo") === "1"; }catch(e){}
            if(!lerOff() && !visto){
                lancaFogo();
                try{ sessionStorage.setItem("tr3o_fogo", "1"); }catch(e){}
            }
        }
        const b = botao();
        if(!b) return;
        b.setAttribute("aria-pressed", String(!lerOff()));
        b.addEventListener("click", () => {
            if(tema === "natal"){
                const ligada = !!neveApi;
                if(ligada){ paraNeve(); gravaOff(true); }
                else { iniciaNeve(); gravaOff(false); }
                b.setAttribute("aria-pressed", String(!ligada));
            }else{
                gravaOff(false);
                b.setAttribute("aria-pressed", "true");
                lancaFogo();
            }
        });
    }

    let t = 0;
    window.addEventListener("resize", () => {
        clearTimeout(t);
        t = setTimeout(() => { if(neveApi) neveApi.redimensiona(); }, 150);
    });

    if(document.getElementById("loader")) window.addEventListener("tr3o:pronto", inicia, { once: true });
    else inicia();
})();
