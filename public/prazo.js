// O servidor deve validar a compra e aplicar o mesmo vencimento no pagamento.
// Nunca iniciar a promoção com base na abertura da página, na URL ou no navegador.
const janelaValidada = null;
const duracaoEmMinutos = 10;

function preservarPrazo(abertura, encerramento) {
  const chave = "plano-salomao:bc84fyn:" + abertura;
  try {
    const salvo = Number(localStorage.getItem(chave));
    if (salvo >= abertura && salvo <= encerramento) return salvo;
    localStorage.setItem(chave, String(encerramento));
  } catch {
    // Navegação com armazenamento bloqueado usa o vencimento validado.
  }
  return encerramento;
}

function mostrarPrazo({ inicio, fim }) {
  const abertura = Date.parse(inicio);
  const encerramento = Date.parse(fim);
  if (encerramento - abertura !== duracaoEmMinutos * 60_000 || abertura > Date.now()) return;

  const limite = preservarPrazo(abertura, encerramento);
  const aviso = document.querySelector(".deadline");
  const tempo = aviso.querySelector("time");

  function atualizar() {
    const segundos = Math.ceil((limite - Date.now()) / 1000);
    if (segundos <= 0) {
      document.querySelector(".exclusive").hidden = true;
      document.querySelector(".cost").hidden = true;
      document.querySelector("cakto-upsell-accept").hidden = true;
      document.querySelector(".terms").hidden = true;
      document.querySelector(".expired").hidden = false;
      clearInterval(intervalo);
      window.removeEventListener("pageshow", atualizar);
      document.removeEventListener("visibilitychange", atualizar);
      return;
    }
    const minutos = Math.floor(segundos / 60);
    tempo.textContent = [minutos, segundos % 60].map(n => String(n).padStart(2, "0")).join(" : ");
    tempo.dateTime = "PT" + segundos + "S";
    aviso.hidden = false;
  }

  const intervalo = setInterval(atualizar, 1000);
  window.addEventListener("pageshow", atualizar);
  document.addEventListener("visibilitychange", atualizar);
  atualizar();
}

if (janelaValidada) mostrarPrazo(janelaValidada);
