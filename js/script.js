/* =========================================================
   FELICITACIÓN DE NAVIDAD – JavaScript
   Al cargar:   nieva y una estrella fugaz descubre "¡Descubre la magia!".
   1er clic:    el texto y la estrella desaparecen, el sobre se abre,
                suena la música, caen las bolas y asoma la carta.
   2º clic:     la carta sale del sobre y se hace grande
                (la nieve pasa por detrás de ella).
   ========================================================= */

const sobre      = document.getElementById("sobre");
const solapa     = document.getElementById("solapa");
const carta      = document.getElementById("carta");
const capaCarta  = document.getElementById("capaCarta");
const pista      = document.getElementById("pista");
const pistaTexto = document.getElementById("pistaTexto");
const estrella   = document.getElementById("estrella");
const musica     = document.getElementById("musica");
const nieve      = document.getElementById("nieve");
const btnMusica  = document.getElementById("btnMusica");
const contBolas  = document.getElementById("bolas");
const resplandor = document.getElementById("resplandor");

let paso = 0;          // 0 = cerrado, 1 = abierto, 2 = carta fuera
let ocupado = false;   // evita clics mientras hay una animación

sobre.classList.add("cerrado");

/* Funciones de "suavizado": hacen que un movimiento arranque
   y frene poco a poco en vez de ir a velocidad constante. */
const suave = (t) => -(Math.cos(Math.PI * t) - 1) / 2;   // empieza y acaba despacio

/* =========================================================
   TEXTO CON ESTRELLA FUGAZ
   La estrella recorre una curva. En cada fotograma calculamos
   dónde está y descubrimos el texto justo hasta ese punto.
   ========================================================= */
const DURACION_ESTRELLA = 2000;   // milisegundos
let repaso = null;                // temporizador de las pasadas que se repiten
let estrellaActiva = true;        // al abrir el sobre se pone en false y la estrella para

function estrellaFugaz(descubrir) {
  const w = pista.offsetWidth;
  // Curva de Bézier: salida, punto de control (hace la curva) y llegada
  const p0 = { x: -0.3 * w, y: -60 };
  const p1 = { x: 0.45 * w, y: -75 };
  const p2 = { x: 1.25 * w, y: 10 };
  const punto = (t) => ({
    x: (1 - t) ** 2 * p0.x + 2 * (1 - t) * t * p1.x + t * t * p2.x,
    y: (1 - t) ** 2 * p0.y + 2 * (1 - t) * t * p1.y + t * t * p2.y
  });

  const inicio = performance.now();
  let anterior = punto(0);

  function fotograma(ahora) {
    if (!estrellaActiva) { estrella.style.opacity = 0; return; }   // se corta al momento
    const lineal = Math.min(1, (ahora - inicio) / DURACION_ESTRELLA);
    const t = suave(lineal);
    const p = punto(t);

    // dirección y velocidad -> giro de la estela y su longitud
    const dx = p.x - anterior.x, dy = p.y - anterior.y;
    const velocidad = Math.hypot(dx, dy);
    const angulo = Math.atan2(dy, dx) * 180 / Math.PI;
    anterior = p;

    estrella.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${angulo}deg)`;
    estrella.style.setProperty("--estela", (40 + velocidad * 9) + "px");
    // aparece y desaparece suavemente en los extremos
    estrella.style.opacity = Math.min(1, lineal * 6, (1 - lineal) * 6);

    if (descubrir) pistaTexto.style.setProperty("--rev", (p.x + 20) + "px");

    // chispitas (más cuanto más rápido va)
    if (Math.random() < 0.25 + velocidad / 12 && lineal < 0.92) crearChispa(p);

    if (lineal < 1) requestAnimationFrame(fotograma);
    else if (descubrir) pistaTexto.style.setProperty("--rev", "200%");
  }
  requestAnimationFrame(fotograma);
}

function crearChispa(p) {
  const c = document.createElement("span");
  c.className = "chispa";
  c.style.left = p.x + "px";
  c.style.top  = `calc(50% + ${p.y}px)`;
  c.style.setProperty("--dx", (Math.random() * 30 - 25) + "px");
  c.style.setProperty("--dy", (Math.random() * 30 - 5) + "px");
  pista.appendChild(c);
  setTimeout(() => c.remove(), 1000);
}

// Quita el texto y para la estrella para siempre
function quitarTexto() {
  estrellaActiva = false;
  clearInterval(repaso);
  pista.classList.add("oculta");
  pista.querySelectorAll(".chispa").forEach((c) => c.remove());
}

function mostrarTexto(texto) {
  clearInterval(repaso);
  pistaTexto.textContent = texto;
  pistaTexto.style.setProperty("--rev", "-40px");   // vuelve a esconderlo
  pista.classList.remove("oculta");
  estrellaFugaz(true);   // la estrella pasa una sola vez; luego el texto se queda brillando
}

/* =========================================================
   BOLAS DE NAVIDAD
   Se dibujan con SVG (son vectores: se ven nítidas en cualquier
   pantalla) y se reparten por todo el ancho, así nunca se cortan.
   ========================================================= */
const TIPOS = ["rojo", "blanco", "rayas", "copos"];
let bolas = [];
let bolasCaidas = false;

// Devuelve el dibujo SVG de una bola según su tipo
function dibujoBola(tipo) {
  let cuerpo = "";
  if (tipo === "rojo") {
    cuerpo = `<circle cx="50" cy="74" r="44" fill="url(#gRojo)"/>`;
  } else if (tipo === "blanco") {
    cuerpo = `<circle cx="50" cy="74" r="44" fill="url(#gBlanco)"/>`;
  } else if (tipo === "rayas") {
    let rayas = "";
    for (let i = -4; i <= 4; i++) {
      rayas += `<rect x="${44 + i * 19}" y="10" width="9" height="130" fill="#e3141f"/>`;
    }
    cuerpo = `<circle cx="50" cy="74" r="44" fill="url(#gBlanco)"/>
      <g clip-path="url(#clipBola)"><g transform="rotate(-35 50 74)">${rayas}</g></g>
      <circle cx="50" cy="74" r="44" fill="url(#gSombra)"/>`;
  } else { // copos
    cuerpo = `<circle cx="50" cy="74" r="44" fill="url(#gRojo)"/>
      <g clip-path="url(#clipBola)" opacity=".85">
        <use href="#copoBola" transform="translate(52 76) scale(1.9)"/>
        <use href="#copoBola" transform="translate(20 58) scale(1.2)"/>
        <use href="#copoBola" transform="translate(84 56) scale(1.1)"/>
        <use href="#copoBola" transform="translate(28 104) scale(1)"/>
        <use href="#copoBola" transform="translate(80 102) scale(1.1)"/>
      </g>`;
  }
  return `<svg class="bola__svg" viewBox="0 0 100 120">
    ${cuerpo}
    <ellipse cx="33" cy="55" rx="11" ry="6" fill="#fff" opacity=".45" transform="rotate(-35 33 55)"/>
    <rect x="41" y="20" width="18" height="12" rx="2" fill="url(#gTapa)"/>
    <g fill="url(#gLazo)">
      <path d="M50 14 C40 2 24 5 29 15 C33 22 44 18 50 14Z"/>
      <path d="M50 14 C60 2 76 5 71 15 C67 22 56 18 50 14Z"/>
      <path d="M48 15 L37 29 L42 28 L45 32 L50 16Z"/>
      <path d="M52 15 L63 29 L58 28 L55 32 L50 16Z"/>
      <circle cx="50" cy="14" r="4.5"/>
    </g>
  </svg>`;
}

function crearGuirnaldas() {
  contBolas.querySelectorAll(".bola").forEach((b) => b.remove());
  bolas = [];

  const ancho = window.innerWidth;
  const escala = Math.max(0.6, Math.min(1.15, ancho / 1300));        // bolas más pequeñas en móvil
  const altura = Math.max(0.55, Math.min(1, window.innerHeight / 850));
  const separacion = 62 * escala;
  const cuantas = Math.ceil(ancho / separacion) + 1;
  let tipoAnterior = "";

  for (let i = 0; i < cuantas; i++) {
    let tipo;
    do { tipo = TIPOS[Math.floor(Math.random() * TIPOS.length)]; } while (tipo === tipoAnterior);
    tipoAnterior = tipo;

    const tam = (48 + Math.random() * 46) * escala;                   // ancho de la bola
    const nivel = [0, 2, 1][i % 3];                                    // corta, larga, media...
    const largo = (25 + nivel * 85 + Math.random() * 70) * altura;     // hilo visible
    const x = (i + 0.5 + (Math.random() - 0.5) * 0.5) / cuantas * 100;

    const div = document.createElement("div");
    div.className = "bola";
    div.style.left = x + "%";
    div.style.zIndex = Math.floor(Math.random() * 10);
    div.style.setProperty("--arriba", `-${largo + tam + 220}px`);
    div.innerHTML = `<div class="bola__giro">
        <span class="bola__hilo" style="height:${largo + 140}px"></span>
        ${dibujoBola(tipo)}
      </div>`;
    const svg = div.querySelector("svg");
    svg.style.width = tam + "px";
    svg.style.marginTop = (-0.12 * tam) + "px";      // el hilo se une al nudo del lazo
    contBolas.appendChild(div);

    bolas.push({
      div,
      giro: div.querySelector(".bola__giro"),
      // un hilo más largo se balancea más despacio (como un péndulo)
      velocidad: 2.4 * Math.sqrt(220 / (largo + tam)),
      fase: Math.random() * Math.PI * 2,
      amplitud: 2.5 + Math.random() * 2.5,
      inicio: null
    });
  }
}

function soltarBolas() {
  bolasCaidas = true;
  bolas.forEach((b, i) => {
    // caen en cascada desde el centro hacia los lados
    const distancia = Math.abs(i - bolas.length / 2) / (bolas.length / 2);
    const retraso = distancia * 600 + Math.random() * 250;
    setTimeout(() => {
      b.div.classList.add("cae");
      b.inicio = performance.now() + 800;            // empieza a balancearse al tocar fondo
    }, retraso);
  });
}

function balancear(ahora) {
  bolas.forEach((b) => {
    if (b.inicio === null) return;
    const t = Math.max(0, (ahora - b.inicio) / 1000);   // segundos
    // golpe inicial que se va calmando + vaivén suave que no para nunca
    const golpe  = 12 * Math.exp(-t / 1.8) * Math.sin(b.velocidad * 2 * t + b.fase);
    const vaiven = b.amplitud * Math.sin(b.velocidad * t + b.fase);
    b.giro.style.transform = `rotate(${golpe + vaiven}deg)`;
  });
  requestAnimationFrame(balancear);
}

crearGuirnaldas();
requestAnimationFrame(balancear);

// Si cambia mucho el ancho de la ventana, se vuelven a repartir
let anchoAnterior = window.innerWidth;
window.addEventListener("resize", () => {
  if (Math.abs(window.innerWidth - anchoAnterior) < 120) return;
  anchoAnterior = window.innerWidth;
  crearGuirnaldas();
  if (bolasCaidas) bolas.forEach((b) => { b.div.classList.add("quieta"); b.inicio = performance.now(); });
});

/* =========================================================
   MÚSICA
   ========================================================= */
function ponerMusica() {
  musica.volume = 0.6;
  musica.play().catch(() => { /* si el navegador lo bloquea, no pasa nada */ });
  btnMusica.classList.add("visible");
}

btnMusica.addEventListener("click", () => {
  musica.muted = !musica.muted;
  btnMusica.textContent = musica.muted ? "🔇" : "🔊";
  btnMusica.setAttribute("aria-label", musica.muted ? "Activar música" : "Silenciar música");
});

/* =========================================================
   CLICS EN EL SOBRE
   ========================================================= */
sobre.addEventListener("click", () => {
  if (ocupado) return;
  if (paso === 0) abrirSobre();
  else if (paso === 1) sacarCarta();
});

/* 1er clic: abrir el sobre */
function abrirSobre() {
  paso = 1;
  ocupado = true;
  quitarTexto();                               // fuera el texto y la estrella
  sobre.classList.remove("cerrado");
  sobre.classList.add("abriendo");             // pequeño salto
  sobre.setAttribute("aria-label", "Sacar la carta");
  resplandor.classList.add("medio");

  ponerMusica();
  soltarBolas();

  // la solapa se abre un poco después del salto
  setTimeout(() => {
    solapa.classList.add("abierta");
    // cuando pasa de la vertical, se va por detrás de la carta
    setTimeout(() => solapa.classList.add("detras"), 330);
  }, 150);

  // la carta sube cuando la solapa ya está abierta
  carta.style.opacity = 1;
  setTimeout(() => carta.classList.add("asoma"), 750);

  setTimeout(() => {
    sobre.classList.remove("abriendo");
    ocupado = false;
  }, 1900);
}

/* 2º clic: sacar la carta */
function sacarCarta() {
  paso = 2;
  ocupado = true;
  resplandor.classList.add("fuerte");

  // 1) la carta sube acelerando y sale del sobre
  carta.classList.add("fuera");

  // el sobre empieza a caer mientras la carta sale
  setTimeout(() => sobre.classList.add("vacio"), 350);

  // 2) sin pararse, pasa a la capa de delante y viaja al centro (técnica FLIP)
  setTimeout(() => {
    const antes = carta.getBoundingClientRect();

    capaCarta.appendChild(carta);
    carta.classList.remove("asoma", "fuera");
    carta.style.transition = "none";
    carta.style.transform = "none";
    carta.style.opacity = 1;

    const despues = carta.getBoundingClientRect();
    const dx = antes.left - despues.left;
    const dy = antes.top - despues.top;
    const escala = antes.width / despues.width;

    // la colocamos justo donde estaba...
    carta.style.transform = `translate(${dx}px, ${dy}px) scale(${escala})`;
    carta.getBoundingClientRect();           // fuerza al navegador a aplicarlo

    // ...y la animamos hasta su sitio final, en grande
    carta.style.transition = "";
    carta.style.transform = "none";
  }, 540);
}

/* =========================================================
   NIEVE
   Se dibuja con JavaScript en un <canvas>. Cada copo que sale
   por abajo vuelve a aparecer arriba en un sitio al azar, así que
   nunca se repite la misma escena (no es un bucle como un gif).
   ========================================================= */
const ctx = nieve.getContext("2d");
let copos = [];
let anchoPantalla = 0, altoPantalla = 0;

// Dibujamos una sola vez un copo de 6 brazos y luego lo reutilizamos
const dibujoCopo = document.createElement("canvas");
dibujoCopo.width = dibujoCopo.height = 64;
(function dibujarCopo() {
  const c = dibujoCopo.getContext("2d");
  c.translate(32, 32);
  c.strokeStyle = "#fff";
  c.lineCap = "round";
  c.lineWidth = 3.2;
  c.shadowColor = "rgba(255,255,255,.9)";
  c.shadowBlur = 4;
  for (let i = 0; i < 6; i++) {
    c.rotate(Math.PI / 3);
    c.beginPath();
    c.moveTo(0, 0);   c.lineTo(0, -26);          // brazo
    c.moveTo(0, -13); c.lineTo(-8, -20);         // ramitas
    c.moveTo(0, -13); c.lineTo(8, -20);
    c.stroke();
  }
})();

function crearCopo(arriba) {
  const esEstrella = Math.random() < 0.35;
  const tam = esEstrella ? 8 + Math.random() * 13 : 1.3 + Math.random() * 2.8;
  return {
    x: Math.random() * anchoPantalla,
    // al empezar, ya hay copos repartidos por toda la pantalla
    y: arriba ? -20 - Math.random() * 40 : Math.random() * altoPantalla,
    tam,
    esEstrella,
    caida: 25 + tam * (esEstrella ? 4 : 14) + Math.random() * 15,   // px por segundo
    vaiven: 10 + Math.random() * 25,
    fase: Math.random() * Math.PI * 2,
    giro: (Math.random() - 0.5) * 1.5,
    angulo: Math.random() * Math.PI,
    opacidad: 0.55 + Math.random() * 0.45
  };
}

function ajustarCanvas() {
  const dpr = window.devicePixelRatio || 1;
  anchoPantalla = window.innerWidth;
  altoPantalla = window.innerHeight;
  nieve.width = anchoPantalla * dpr;
  nieve.height = altoPantalla * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  // número de copos según el tamaño de la pantalla
  const cuantos = Math.round(Math.min(480, Math.max(140, anchoPantalla * altoPantalla / 4000)));
  while (copos.length < cuantos) copos.push(crearCopo(false));
  copos.length = cuantos;
}

let ultimo = null;
function animarNieve(ahora) {
  const dt = Math.min(0.05, ultimo === null ? 0 : (ahora - ultimo) / 1000);
  ultimo = ahora;
  const t = ahora / 1000;
  // viento suave que cambia poco a poco
  const viento = 14 * Math.sin(t * 0.13) + 7 * Math.sin(t * 0.41);

  ctx.clearRect(0, 0, anchoPantalla, altoPantalla);
  for (let i = 0; i < copos.length; i++) {
    const c = copos[i];
    c.y += c.caida * dt;
    c.x += (Math.sin(t * 1.2 + c.fase) * c.vaiven + viento * (c.tam / 6)) * dt;
    c.angulo += c.giro * dt;

    // sale por abajo -> vuelve a nacer arriba en otro sitio
    if (c.y > altoPantalla + 20) { copos[i] = crearCopo(true); continue; }
    if (c.x > anchoPantalla + 20) c.x = -20;
    if (c.x < -20) c.x = anchoPantalla + 20;

    ctx.globalAlpha = c.opacidad;
    if (c.esEstrella) {
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.rotate(c.angulo);
      ctx.drawImage(dibujoCopo, -c.tam, -c.tam, c.tam * 2, c.tam * 2);
      ctx.restore();
    } else {
      ctx.beginPath();
      ctx.arc(c.x, c.y, c.tam, 0, Math.PI * 2);
      ctx.fillStyle = "#fff";
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
  requestAnimationFrame(animarNieve);
}

function empezarNieve() {
  ajustarCanvas();
  window.addEventListener("resize", ajustarCanvas);
  nieve.classList.add("activa");
  requestAnimationFrame(animarNieve);
}

/* =========================================================
   AL CARGAR LA PÁGINA
   ========================================================= */
empezarNieve();
// esperamos a que esté la fuente para medir bien el texto
document.fonts.ready.then(() => setTimeout(() => mostrarTexto("¡Descubre la magia!"), 500));
