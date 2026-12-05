/* Executa no <head>, antes da primeira pintura: marca que há JS
   (evita o "pulo" do layout sem JS) e inicializa o Google Analytics. */
document.documentElement.classList.add("js");
window.dataLayer = window.dataLayer || [];
function gtag() {
  dataLayer.push(arguments);
}
gtag("js", new Date());

gtag("config", "UA-174473636-1");
