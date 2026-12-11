// Só o servidor pode fornecer a janela fixa da compra, com expiração aplicada ao pagamento.
// Sem essa integração, a oferta permanece estática.
const janelaValidada = null;
const duracaoEmMinutos = 10;

function mostrarPrazo({ inicio, fim }) {
  const abertura = Date.parse(inicio);
  const encerramento = Date.parse(fim);
  if (encerramento - abertura !== duracaoEmMinutos * 60_000 || abertura > Date.now()) return;

  const aviso = document.querySelector(".deadline");
  const tempo = aviso.querySelector("time");

  function atualizar() {
    const segundos = Math.ceil((encerramento - Date.now()) / 1000);
    if (segundos <= 0) {
      aviso.hidden = true;
      document.querySelector(".cost").hidden = true;
      document.querySelector("cakto-upsell-accept").hidden = true;
      document.querySelector(".terms").hidden = true;
      document.querySelector(".expired").hidden = false;
      clearInterval(intervalo);
      return;
    }
    const minutos = Math.floor(segundos / 60);
    tempo.textContent = [minutos, segundos % 60].map(n => String(n).padStart(2, "0")).join(":");
    tempo.dateTime = "PT" + segundos + "S";
    aviso.hidden = false;
  }

  const intervalo = setInterval(atualizar, 1000);
  atualizar();
}

if (janelaValidada) mostrarPrazo(janelaValidada);
