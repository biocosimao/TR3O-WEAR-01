/* ===== Configuração da loja — edita só aqui ===== */
const WHATSAPP_NUMBER = "244946736910";

/* Preços (Kz) */
const PRECO = 9900;                 /* preço de t-shirt quando o modelo não está em PRECOS_MODELO */

/* Preço de cada modelo de t-shirt (Kz) */
const PRECOS_MODELO = {
    "Logo TR3Ø WEAR": 9000,
    "Menino da Rosa": 9900
};
const PRECO_ANTIGO = 11000;         /* preço anterior (mostrado riscado) */
const PRECO_PAR = 18500;            /* promoção: leva 2 por este valor (só se for mais barato que 2 peças ao preço normal) */
const ENTREGA_GRATIS_ACIMA = 20000; /* entrega grátis em pedidos acima deste valor */

/* Taxas de entrega por bairro (Luanda) */
const BAIRROS = [
    { nome: "Cuca", taxa: 500 },
    { nome: "São Paulo", taxa: 700 },
    { nome: "Congolenses", taxa: 500 },
    { nome: "Calemba 2", taxa: 800 },
    { nome: "Kimbango", taxa: 600 }
];

/* Pagamento manual (ainda sem gateway): transferência IBAN ou Multicaixa Express.
   O cliente paga e envia o comprovativo por WhatsApp. */
const IBAN = "0040.0000.0275.4353.1019.3";
const IBAN_TITULAR = "";   /* nome da conta (opcional) */
const IBAN_BANCO = "";     /* nome do banco (opcional) */
const EXPRESS_NUMERO = "944658893"; /* número do Multicaixa Express */

/* Tema por mês: "auto" (Dezembro = Natal, 27 Dez–Janeiro = Ano Novo), ou força "natal", "anonovo", "nenhum".
   Para testar sem mexer aqui, abre o site com ?tema=natal ou ?tema=anonovo */
const TEMA_SAZONAL = "auto";

/* Condições de troca (opcional). Se deixares vazio, aparece o texto geral "combinadas por WhatsApp".
   Ex.: "Trocas até 7 dias após a entrega, com a peça sem uso e com etiqueta." */
const TROCA_CONDICOES = "";

/* Casacos — um bloco por casaco, separados por vírgula.
   Campos: nome, preco (número em Kz; 0 = "preço no WhatsApp"), imagens (lista de fotos),
           descricao, cores, tamanhos (opcionais), selo (opcional, ex.: "Novo").
   As fotos ficam na pasta img/. Podes escrever só o nome sem ".jpg" (ex.: "casaco-rosa-grupo")
   ou o caminho completo. Para as fotos carregarem mais depressa, corre ferramentas/otimizar_imagens.py. */
const CASACOS = [
    {
        nome: "Hoodie Menino da Rosa",
        descricao: "Logo no peito e estampa grande nas costas",
        preco: 9000,
        cores: ["Preto", "Branco"],
        imagens: ["casaco-rosa-grupo", "casaco-rosa-homem", "casaco-rosa-mulher", "casaco-duo"],
        selo: "Novo"
    },
    {
        nome: "Hoodie Logo Simples",
        descricao: "Logo TR3Ø WEAR em círculo no peito e mão nas costas",
        preco: 9000,
        cores: ["Rosa"],
        imagens: ["casaco-logo-rosa-frente", "casaco-duo"],
        selo: "Novo"
    }
    /* Hoodie gótico (letras góticas no peito, mão nas costas): quando tiveres a foto,
       junta-a em img/ e acrescenta aqui um bloco igual aos de cima. */
];

/* Loader (ecrã de carregamento): tempo mínimo em milissegundos. A barra vai de 0% a 100% neste tempo. */
const LOADER_MS = 3500;
