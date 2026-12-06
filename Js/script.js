const $ = id => document.getElementById(id);

$("menuBtn").onclick = () => $("nav").classList.toggle("open");

document.querySelectorAll("nav a").forEach(a => {
    a.onclick = () => $("nav").classList.remove("open");
});

$("waFloat").href = "https://wa.me/" + WHATSAPP_NUMBER + "?text=" + encodeURIComponent("Olá! Quero saber mais sobre a TR3Ø WEAR.");
