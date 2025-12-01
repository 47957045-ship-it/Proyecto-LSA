from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
import openai
import os

openai.api_key = "TU_API_KEY"

app = Flask(__name__, static_folder="../frontend")
CORS(app)

# RUTA REAL DEL ALFABETO (GLB)
RUTA_ALFABETO = "../frontend/alfabeto"

# ========= SERVIDOR FRONTEND =========
@app.route("/")
def home():
    return send_from_directory("../frontend", "index.html")

@app.route("/<path:path>")
def serve_frontend_files(path):
    return send_from_directory("../frontend", path)

@app.route("/img/<path:path>")
def serve_images(path):
    return send_from_directory("../img", path)

@app.route("/animaciones/<path:path>")
def serve_glb(path):
    return send_from_directory("../frontend/animaciones", path)

# LETRAS (GLB)
@app.route("/alfabeto/<path:path>")
def serve_letter_glb(path):
    return send_from_directory("../frontend/alfabeto", path)

# ========= ENDPOINT TRADUCIR =========
@app.route("/traducir", methods=["POST"])
def traducir():
    data = request.get_json()
    texto = data.get("texto", "").strip().lower()

    if not texto:
        return jsonify({"error": "Texto vacío"}), 400

    prompt = f"Traduce al formato de glosa de LSA esta frase: '{texto}'. Responde solo la glosa."

    try:
        completion = openai.ChatCompletion.create(
            model="gpt-4o-mini",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.2
        )
        glosa = completion["choices"][0]["message"]["content"].strip().lower()
    except Exception as e:
        print("ERROR OPENAI:", e)
        glosa = texto

    # Normalizador de frases especiales
    NORMALIZAR = {
        "te amo": "te_amo"
    }

    if glosa in NORMALIZAR:
        glosa = NORMALIZAR[glosa]

    palabras = glosa.split()
    respuesta_json = []

    for palabra in palabras:

        # Animación completa
        glb_archivo = f"{palabra}.glb"
        glb_path = f"../frontend/animaciones/{glb_archivo}"

        if os.path.exists(glb_path):
            respuesta_json.append({
                "palabra": palabra,
                "tipo": "animacion",
                "url": f"http://localhost:5000/animaciones/{glb_archivo}"
            })
            continue

        # Deletreo en GLB
        letras_animadas = []

        for letra in palabra:
            if not letra.isalpha():
                continue

            archivo_letra = f"{letra}.glb"
            ruta_letra = os.path.join(RUTA_ALFABETO, archivo_letra)

            if os.path.exists(ruta_letra):
                letras_animadas.append(
                    f"http://localhost:5000/alfabeto/{archivo_letra}"
                )

        respuesta_json.append({
            "palabra": palabra,
            "tipo": "letras",
            "url": letras_animadas
        })

    return jsonify({"glosa": glosa, "secuencias": respuesta_json})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
