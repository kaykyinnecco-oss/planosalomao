// Só renderizar data-inicio e data-fim (ISO com fuso) em .deadline quando
// o servidor validar a compra e aplicar esse mesmo prazo no pagamento.
const aviso = document.querySelector(".deadline");
const duracaoEmMinutos = 10;

function preservarPrazo(abertura, encerramento) {
  const chave = "plano-salomao:bc84fyn:" + abertura;
  try {
    const salvo = Number(localStorage.getItem(chave));
    if (salvo === encerramento) return salvo;
    localStorage.setItem(chave, String(encerramento));
  } catch {
    // Navegação com armazenamento bloqueado usa o vencimento validado.
  }
  return encerramento;
}

function mostrarPrazo({ inicio, fim }) {
  const comFuso = /T.+(?:Z|[+-]\d{2}:\d{2})$/;
  if (!comFuso.test(inicio) || !comFuso.test(fim)) return;
  const abertura = Date.parse(inicio);
  const encerramento = Date.parse(fim);
  if (encerramento - abertura !== duracaoEmMinutos * 60_000 || abertura > Date.now()) return;

  const limite = preservarPrazo(abertura, encerramento);
  const tempo = aviso.querySelector("time");
  let proximaAtualizacao;

  function atualizar() {
    clearTimeout(proximaAtualizacao);
    const restante = limite - Date.now();
    const segundos = Math.ceil(restante / 1000);
    if (segundos <= 0) {
      document.querySelector(".exclusive").hidden = true;
      document.querySelector(".cost").hidden = true;
      document.querySelector("cakto-upsell-accept").hidden = true;
      document.querySelector(".expired").hidden = false;
      window.removeEventListener("pageshow", atualizar);
      document.removeEventListener("visibilitychange", atualizar);
      return;
    }
    const minutos = Math.floor(segundos / 60);
    tempo.textContent = [minutos, segundos % 60].map(n => String(n).padStart(2, "0")).join(":");
    tempo.dateTime = "PT" + segundos + "S";
    aviso.hidden = false;
    proximaAtualizacao = setTimeout(atualizar, restante % 1000 || 1000);
  }

  window.addEventListener("pageshow", atualizar);
  document.addEventListener("visibilitychange", atualizar);
  atualizar();
}

mostrarPrazo(aviso.dataset);
