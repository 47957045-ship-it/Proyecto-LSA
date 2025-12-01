async function traducirTexto() {
  const texto = document.getElementById("texto").value.trim();
  const salida = document.getElementById("secuencia");

  if (!texto) {
    alert("Por favor escribí algo.");
    return;
  }

  salida.innerHTML = "<p>🧠 Traducción en proceso...</p>";

  try {
    const res = await fetch("http://localhost:5000/traducir", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ texto })
    });

    const data = await res.json();
    salida.innerHTML = "";

    /* =====================================================
          ENCABEZADO: GLOSA + BOTÓN DE FRASE COMPLETA
    ===================================================== */
    const header = document.createElement("div");
    header.id = "result-header";

    const glosaTexto = document.createElement("div");
    glosaTexto.id = "glosaTexto";
    glosaTexto.textContent = `Glosa: ${data.glosa}`;
    header.appendChild(glosaTexto);

    salida.appendChild(header);

    /* =====================================================
            ARMAR LISTA GENERAL DE ANIMACIONES (GLB)
    ===================================================== */
    const listaAnimaciones = [];

    data.secuencias.forEach(item => {
      if (item.tipo === "animacion") {
        listaAnimaciones.push(item.url);
      } else if (item.tipo === "letras") {
        listaAnimaciones.push(...item.url);
      }
    });

    /* BOTÓN MANUAL PARA REPRODUCIR TODO */
    if (listaAnimaciones.length > 0) {
      const btnFrase = document.createElement("button");
      btnFrase.className = "play-frase-btn";
      btnFrase.textContent = "▶ Reproducir frase completa";
      btnFrase.addEventListener("click", () => {
        window.reproducirFrase3D(listaAnimaciones);
      });
      header.appendChild(btnFrase);
    }

    /* AUTO-PLAY */
    setTimeout(() => {
      if (listaAnimaciones.length > 0) {
        window.reproducirFrase3D(listaAnimaciones);
      }
    }, 500);


    /* =====================================================
            MOSTRAR LAS PALABRAS (SIN IMÁGENES)
    ===================================================== */

    const container = document.createElement("div");
    container.className = "gif-container";
    salida.appendChild(container);

    data.secuencias.forEach(item => {
      const card = document.createElement("div");
      card.className = "gif-card";

      const titulo = document.createElement("p");
      titulo.className = "gif-label";
      titulo.textContent = item.palabra.toUpperCase();
      card.appendChild(titulo);

      if (item.tipo === "animacion") {
        card.innerHTML += "<p>🎬 Animación disponible</p>";
      } else {
        card.innerHTML += "<p>🔤 Deletreo en GLB</p>";
      }

      container.appendChild(card);
    });


  } catch (error) {
    console.error("Error:", error);
    salida.innerHTML = "<p>Error al conectar con el backend ⚠️</p>";
  }
}

/* =====================================================
                BOTONES INICIALES
===================================================== */
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("traducirBtn")
          .addEventListener("click", traducirTexto);

  document.getElementById("limpiarBtn")
          .addEventListener("click", () => {
            document.getElementById("texto").value = "";
            document.getElementById("secuencia").innerHTML = "";
          });
});
