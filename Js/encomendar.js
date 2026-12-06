const MODELOS = ["Logo TR3Ø WEAR", "Menino da Rosa"];
const CORES = ["Branca", "Preta", "Castanha", "Rosa meio bebé"];
const TAMS = ["S", "M", "L", "XL", "XXL"];
const ESPERA = 20000;
let ultimoEnvio = 0;

const kz = n => n.toLocaleString("pt-PT").replace(/\s/g, ".") + " Kz";
const limpa = (t, max) => t.replace(/[\u0000-\u001F\u007F*_~`]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

function atualizaTotal(){
    const q = Math.max(1, parseInt($("qtd").value) || 1);
    const t = q * PRECO;
    $("total").textContent = kz(t);
    $("metade").textContent = "2 × " + kz(t / 2);
    $("resumo").textContent = $("modelo").value + " · " + $("cor").value + " · " + $("tam").value + " × " + q;
}

const params = new URLSearchParams(location.search);
const modeloUrl = params.get("m");
const corUrl = params.get("c");

if(MODELOS.includes(modeloUrl)) $("modelo").value = modeloUrl;
if(CORES.includes(corUrl)) $("cor").value = corUrl;

$("qtd").addEventListener("input", atualizaTotal);
["modelo", "cor", "tam"].forEach(id => $(id).addEventListener("change", atualizaTotal));
atualizaTotal();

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
    const mun = limpa($("mun").value, 40);
    const end = limpa($("end").value, 80);
    const obs = limpa($("obs").value, 200);
    const modelo = $("modelo").value;
    const cor = $("cor").value;
    const tam = $("tam").value;
    const q = Math.min(20, Math.max(1, parseInt($("qtd").value) || 1));
    const digitos = tel.replace(/\D/g, "");

    if(!nome || !tel || !mun || !end){
        $("msg").textContent = "Preenche nome, telefone, município e bairro.";
        return;
    }

    if(!/^[+\d\s()-]+$/.test(tel) || digitos.length < 9 || digitos.length > 13){
        $("msg").textContent = "Telefone inválido.";
        return;
    }

    if(!MODELOS.includes(modelo) || !CORES.includes(cor) || !TAMS.includes(tam)){
        $("msg").textContent = "Opção inválida. Atualiza a página.";
        return;
    }

    $("msg").textContent = "";

    const total = q * PRECO;
    const texto =
`*NOVA ENCOMENDA — TR3Ø WEAR*

*Cliente:* ${nome}
*Telefone:* ${tel}

*Modelo:* ${modelo}
*Cor:* ${cor}
*Tamanho:* ${tam}
*Quantidade:* ${q}

*Entrega:* ${mun} — ${end}
*Total:* ${kz(total)} (50% + 50%: ${kz(total / 2)} + ${kz(total / 2)})
*Obs:* ${obs || "—"}`;

    ultimoEnvio = agora;
    window.open("https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent(texto), "_blank", "noopener,noreferrer");
});
