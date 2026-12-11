const aviso = document.querySelector(".deadline");
const duracao = 10 * 60_000;
const chave = "plano-salomao:bc84fyn:prazo";

function obterLimite({ inicio, fim }) {
  // Uma janela emitida pelo servidor tem precedência sobre o prazo local.
  if (inicio !== undefined || fim !== undefined) {
    const comFuso = /T.+(?:Z|[+-]\d{2}:\d{2})$/;
    if (!comFuso.test(inicio) || !comFuso.test(fim)) return null;
    const abertura = Date.parse(inicio);
    const encerramento = Date.parse(fim);
    return encerramento - abertura === duracao && abertura <= Date.now() ? encerramento : null;
  }

  // Antes da integração, o prazo vale só para o aceite nesta página.
  for (const nome of ["localStorage", "sessionStorage"]) {
    try {
      const armazenamento = window[nome];
      const salvo = armazenamento.getItem(chave);
      if (salvo !== null) {
        const limite = Number(salvo);
        return Number.isSafeInteger(limite) && limite <= Date.now() + duracao ? limite : null;
      }
      const limite = Date.now() + duracao;
      armazenamento.setItem(chave, String(limite));
      return limite;
    } catch {
      // Se o navegador bloquear ambos, omitir a contagem para não reiniciá-la.
    }
  }
  return null;
}

function mostrarPrazo(limite) {
  if (limite === null) {
    aviso.hidden = true;
    return;
  }
  const tempo = aviso.querySelector("time");
  let proximaAtualizacao;

  function atualizar() {
    clearTimeout(proximaAtualizacao);
    const restante = limite - Date.now();
    const segundos = Math.ceil(restante / 1000);
    if (segundos <= 0) {
      document.querySelector(".exclusive").hidden = true;
      document.querySelector(".cost").hidden = true;
      document.querySelector(".expired").hidden = false;
      window.removeEventListener("pageshow", atualizar);
      document.removeEventListener("visibilitychange", atualizar);
      return;
    }
    const minutos = Math.floor(segundos / 60);
    tempo.textContent = [minutos, segundos % 60].map(n => String(n).padStart(2, "0")).join(":");
    tempo.dateTime = "PT" + segundos + "S";
    proximaAtualizacao = setTimeout(atualizar, restante % 1000 || 1000);
  }

  window.addEventListener("pageshow", atualizar);
  document.addEventListener("visibilitychange", atualizar);
  atualizar();
}

mostrarPrazo(obterLimite(aviso.dataset));
