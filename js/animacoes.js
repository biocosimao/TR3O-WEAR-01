/* ===== Animações GSAP — adaptam-se ao ecrã, ao rato/toque e a "reduzir movimento" =====
   Breakpoints (espelham css/tokens.css): telemóvel/tablet pequeno ≤ 860px | desktop > 860px.
   Se o GSAP não carregar, nada fica escondido: o site funciona sem animações. */
(function(){
    if(!window.gsap) return;

    const tem = !!window.ScrollTrigger;
    if(tem) gsap.registerPlugin(ScrollTrigger);

    const raiz = document.documentElement;
    const tok = n => parseFloat(getComputedStyle(raiz).getPropertyValue(n)) || 0;
    const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
    const existe = s => document.querySelector(s);

    function quando(cb){
        if(!existe("#loader")) return cb();
        let feito = false;
        const vai = () => { if(!feito){ feito = true; cb(); } };
        window.addEventListener("tr3o:pronto", vai, { once: true });
        setTimeout(vai, 7000);
    }

    const mm = gsap.matchMedia();

    mm.add({
        desktop: "(min-width: 861px)",
        telemovel: "(max-width: 860px)",
        fino: "(hover: hover) and (pointer: fine)",
        reduz: "(prefers-reduced-motion: reduce)"
    }, ctx => {
        const c = ctx.conditions;
        if(c.reduz) return;

        const desktop = c.desktop;
        const k = desktop ? 1 : .7;              /* telemóvel: movimentos mais curtos e rápidos */
        const d2 = tok("--dur-2");
        const d3 = tok("--dur-3");
        const d4 = tok("--dur-4");
        const limpar = [];

        /* ---------- Hero: o momento principal da página ---------- */
        if(existe(".hero h1 .ln i")){
            gsap.set(".hero .tag, .hero .hero-txt, .hero > .wrap p, .hero .btn", { autoAlpha: 0, y: 16 * k });
            gsap.set(".hero h1 .ln i", { yPercent: 115 });
            gsap.set(".hero-img", { clipPath: desktop ? "inset(0 0 0 100%)" : "inset(100% 0 0 0)", scale: 1.1 });

            quando(() => ctx.add(() => {
                gsap.timeline({ defaults: { ease: "expo.out" } })
                    .to(".hero-img", { clipPath: "inset(0% 0% 0% 0%)", scale: 1, duration: d4 * 1.3 }, 0)
                    .to(".hero .tag", { autoAlpha: 1, y: 0, duration: d3, clearProps: "transform" }, .15)
                    .to(".hero h1 .ln i", { yPercent: 0, duration: d4, stagger: .1 * k }, .2)
                    .to(".hero > .wrap p, .hero .btn", { autoAlpha: 1, y: 0, duration: d3, stagger: .08, clearProps: "transform" }, .55);
            }));

            if(desktop && tem){
                gsap.fromTo(".hero-img img", { objectPosition: "50% 20%" }, {
                    objectPosition: "50% 55%",
                    ease: "none",
                    scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: .6 }
                });
            }
        }

        if(tem){
            /* ---------- Cartões de produto ---------- */
            if(existe(".card")){
                gsap.set(".card", { autoAlpha: 0, y: 32 * k });
                ScrollTrigger.batch(".card", {
                    start: "top 90%",
                    once: true,
                    onEnter: lote => {
                        gsap.to(lote, { autoAlpha: 1, y: 0, duration: d3, ease: "power3.out", stagger: desktop ? .09 : .06, overwrite: true, clearProps: "transform" });
                        const selos = lote.map(el => el.querySelector(".selo")).filter(Boolean);
                        if(selos.length) gsap.fromTo(selos, { scale: 0 }, { scale: 1, duration: d2, delay: .35, ease: "back.out(3)", clearProps: "transform" });
                    }
                });
            }

            /* ---------- Shooting: cortina na foto, texto em seguida ---------- */
            if(existe(".shooting")){
                gsap.set(".sh-img", { clipPath: desktop ? "inset(0 100% 0 0)" : "inset(0 0 100% 0)" });
                gsap.set(".sh-img img", { scale: 1.25 });
                gsap.set(".sh-txt > *", { autoAlpha: 0, y: 24 * k });
                gsap.timeline({ scrollTrigger: { trigger: ".shooting", start: "top 70%", once: true } })
                    .to(".sh-img", { clipPath: "inset(0 0% 0 0)", duration: d4, ease: "expo.out" })
                    .to(".sh-img img", { scale: 1, duration: d4 * 1.4, ease: "expo.out" }, 0)
                    .to(".sh-txt > *", { autoAlpha: 1, y: 0, stagger: .09, duration: d3, ease: "power3.out", clearProps: "transform" }, .25);
            }

            /* ---------- Promoção ---------- */
            if(existe(".promo .pill")){
                gsap.from(".promo .pill", {
                    scale: .6,
                    autoAlpha: 0,
                    duration: d3,
                    ease: "back.out(2.5)",
                    clearProps: "transform",
                    scrollTrigger: { trigger: ".promo", start: "top 88%", once: true }
                });
            }

            /* ---------- Galeria e caixas de pagamento ---------- */
            [".galeria-item", ".pagto .caixa"].forEach(sel => {
                if(!existe(sel)) return;
                gsap.set(sel, { autoAlpha: 0, scale: .95 });
                ScrollTrigger.batch(sel, {
                    start: "top 92%",
                    once: true,
                    onEnter: lote => gsap.to(lote, { autoAlpha: 1, scale: 1, duration: d3, ease: "power3.out", stagger: .08, overwrite: true, clearProps: "transform" })
                });
            });

            /* ---------- Barra de progresso do scroll ---------- */
            const barra = document.createElement("div");
            barra.className = "progresso";
            barra.setAttribute("aria-hidden", "true");
            document.body.appendChild(barra);
            limpar.push(() => barra.remove());
            gsap.to(barra, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });

            /* ---------- Cabeçalho: esconde ao descer, volta ao subir ---------- */
            const cab = existe("header");
            if(cab && existe("#nav")){
                let escondido = false;
                const mostra = on => {
                    if(on === escondido) return;
                    escondido = on;
                    gsap.to(cab, { yPercent: on ? -100 : 0, duration: d2, ease: "power3.out", overwrite: true });
                };
                ScrollTrigger.create({
                    start: 0,
                    end: "max",
                    onUpdate: self => {
                        cab.classList.toggle("com-sombra", self.scroll() > 8);
                        const menu = document.getElementById("nav").classList.contains("open");
                        if(self.direction === 1 && self.scroll() > 320 && !menu) mostra(true);
                        else if(self.direction === -1 || menu) mostra(false);
                    }
                });
                const foco = () => mostra(false);
                cab.addEventListener("focusin", foco);
                limpar.push(() => { cab.removeEventListener("focusin", foco); gsap.set(cab, { clearProps: "transform" }); });
            }
        }

        /* ---------- Página de encomenda: o formulário entra por blocos ---------- */
        if(existe(".form .bloco")){
            const alvos = ".form > h2, .form > .sub, .form .bloco, .form .conta, .form .aceito, .form .send";
            gsap.set(alvos, { autoAlpha: 0, y: 20 * k });
            quando(() => ctx.add(() => {
                gsap.to(alvos, { autoAlpha: 1, y: 0, duration: d3, ease: "power3.out", stagger: .07, clearProps: "transform" });
            }));
        }

        /* ---------- Botões "magnéticos" (só com rato) ---------- */
        if(c.fino){
            $$(".hero .btn-buy, .promo .btn-buy, .sh-acoes .btn-buy").forEach(b => {
                const qx = gsap.quickTo(b, "x", { duration: .4, ease: "power3" });
                const qy = gsap.quickTo(b, "y", { duration: .4, ease: "power3" });
                const mover = e => {
                    const r = b.getBoundingClientRect();
                    qx((e.clientX - (r.left + r.width / 2)) * .22);
                    qy((e.clientY - (r.top + r.height / 2)) * .32);
                };
                const sair = () => { qx(0); qy(0); };
                b.addEventListener("pointermove", mover);
                b.addEventListener("pointerleave", sair);
                limpar.push(() => {
                    b.removeEventListener("pointermove", mover);
                    b.removeEventListener("pointerleave", sair);
                    gsap.set(b, { clearProps: "x,y" });
                });
            });
        }

        return () => limpar.forEach(f => f());
    });

    /* ---------- Entrega: o camião percorre a rota até ao bairro ---------- */
    const reduz = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    window.tr3oChip = chip => {
        if(reduz()) return;
        gsap.fromTo(chip, { scale: .88 }, { scale: 1, duration: .45, ease: "back.out(3)", clearProps: "transform" });
    };

    window.tr3oDestaque = el => {
        if(reduz() || !el) return;
        el.classList.add("flash");
        gsap.fromTo(el, { backgroundColor: "rgba(185,138,98,.45)", scale: 1.12 }, { backgroundColor: "rgba(185,138,98,0)", scale: 1, duration: .9, ease: "power2.out", clearProps: "backgroundColor,transform" });
    };

    /* Entra a lista de bairros (pesquisa ou mudança de zona) */
    window.tr3oLista = itens => {
        if(reduz() || !itens || !itens.length) return;
        gsap.fromTo(itens, { autoAlpha: 0, y: 8, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: .28, ease: "power2.out", stagger: .025, clearProps: "transform", overwrite: true });
    };

    /* A viagem adapta-se à taxa: bairro perto = viagem curta e rápida, bairro longe = viagem longa */
    window.tr3oRotaAnima = e => {
        const rota = document.getElementById("rota");
        if(!rota || reduz()) return;
        const q = s => rota.querySelector(s);
        const pista = q(".rota-pista");
        const cam = q(".rota-camiao"), pin = q(".rota-pin"), onda = q(".rota-onda");
        const taxa = document.getElementById("rotaTaxa");
        const zona = document.getElementById("rotaZona");
        const real = typeof e.real === "number" ? e.real : e.taxa;
        const alvo = window.tr3oAlcance(typeof real === "number" ? real : null);   /* % da pista */
        const frac = Math.max(0, Math.min(1, (alvo - 24) / 76));
        const final = e.taxa === null ? "A combinar" : (e.gratis ? "Grátis" : kz(e.taxa));

        if(rota._tl) rota._tl.kill();
        gsap.set([cam, pin, onda, taxa, zona], { clearProps: "all" });
        taxa.classList.toggle("gratis", !!e.gratis);

        const faisca = () => {
            const cores = ["#b98a62", "#e0b979", "#ffffff", "#2f7d4f"];
            const r = taxa.getBoundingClientRect(), rr = rota.getBoundingClientRect();
            const cx = r.left - rr.left + r.width / 2, cy = r.top - rr.top + r.height / 2;
            for(let i = 0; i < 18; i++){
                const s = document.createElement("i");
                s.className = "faisca";
                s.style.background = cores[i % cores.length];
                s.style.left = cx + "px";
                s.style.top = cy + "px";
                rota.appendChild(s);
                const ang = Math.random() * 6.283, dist = 40 + Math.random() * 60;
                gsap.to(s, { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist - 20, rotation: Math.random() * 360, autoAlpha: 0, duration: .9 + Math.random() * .4, ease: "power2.out", onComplete: () => s.remove() });
            }
        };

        const tl = gsap.timeline({ defaults: { ease: "power2.out" } });
        rota._tl = tl;

        if(e.evento === "gratis"){
            taxa.textContent = final;
            tl.fromTo(taxa, { scale: .7 }, { scale: 1, duration: .7, ease: "elastic.out(1,.5)", clearProps: "transform" }).add(faisca, .05);
            return;
        }

        const viagem = .75 + 1.05 * frac;          /* segundos */
        const contagem = .5 + .7 * frac;
        const t0 = e.evento === "entrada" ? .25 : 0;
        const saltos = 2 * Math.max(2, Math.round(viagem / .18));
        taxa.textContent = "…";

        if(e.evento === "entrada"){
            tl.fromTo(rota, { autoAlpha: 0, y: 18, scale: .96 }, { autoAlpha: 1, y: 0, scale: 1, duration: .45, ease: "back.out(1.7)", clearProps: "transform" }, 0);
        }
        tl.fromTo(pista, { "--alcance": "0%" }, { "--alcance": alvo + "%", duration: viagem, ease: "power2.inOut" }, t0)
          .to(cam, { y: -2, duration: .09, repeat: saltos - 1, yoyo: true, ease: "sine.inOut" }, t0)
          .fromTo(pin, { y: -22, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .55, ease: "bounce.out" }, t0 + viagem - .2)
          .fromTo(onda, { scale: .6, autoAlpha: .9 }, { scale: 2.6, autoAlpha: 0, duration: .8 }, t0 + viagem)
          .fromTo(zona, { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: .4, clearProps: "transform" }, t0 + viagem)
          .fromTo(taxa, { scale: .6 }, { scale: 1, duration: .6, ease: "back.out(2.4)", clearProps: "transform" }, t0 + viagem);

        if(e.taxa !== null && e.taxa > 0){
            const o = { v: 0 };
            tl.to(o, { v: e.taxa, duration: contagem, ease: "power1.out", onUpdate(){ taxa.textContent = kz(o.v); }, onComplete(){ taxa.textContent = final; } }, t0 + viagem);
        }else{
            tl.add(() => { taxa.textContent = final; }, t0 + viagem);
            if(e.gratis) tl.add(faisca, t0 + viagem + .1);
        }
    };

    /* Painel de pagamento (encomenda): troca com uma pequena transição */
    $$("input[name='pagto']").forEach(r => {
        r.addEventListener("change", () => {
            const painel = document.getElementById(r.value === "express" ? "painelExpress" : "painelIban");
            if(painel && !window.matchMedia("(prefers-reduced-motion: reduce)").matches){
                gsap.fromTo(painel, { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: tok("--dur-2"), ease: "power3.out", clearProps: "transform" });
            }
        });
    });

    if(tem) window.addEventListener("load", () => ScrollTrigger.refresh());
})();
