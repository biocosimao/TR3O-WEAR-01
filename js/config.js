/* ===== Configuração da loja — edita só aqui ===== */
const WHATSAPP_NUMBER = "244946736910";

/* Preços (Kz) */
const PRECO = 9900;                 /* preço por t-shirt */
const PRECO_ANTIGO = 11000;         /* preço anterior (mostrado riscado) */
const PRECO_PAR = 18500;            /* promoção: leva 2 por este valor */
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
        preco: 0, /* <-- escreve aqui o preço, por exemplo 25000 */
        cores: ["Preto", "Branco"],
        imagens: ["casaco-rosa-grupo", "casaco-rosa-homem", "casaco-rosa-mulher"],
        selo: "Novo"
    },
    {
        nome: "Hoodie TR3Ø Gótico",
        descricao: "Letras góticas no peito e mão TR3Ø nas costas",
        preco: 0, /* <-- escreve aqui o preço */
        cores: ["Preto", "Branco"],
        imagens: ["casaco-gotico-grupo"]
    }
];
