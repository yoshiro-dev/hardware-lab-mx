<div align="center">

<img src="assets/banner.png" alt="Banner de hardware-lab-mx: laboratorio web de diagnóstico para periféricos con teclado, mouse, audio, pantalla y WebHID" width="100%" />

<br/>

<img src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
<img src="https://img.shields.io/badge/WebHID-API-7F00FF?style=for-the-badge" alt="WebHID API" />
<img src="https://img.shields.io/badge/Chrome%20%2F%20Edge-compatible-4285F4?style=for-the-badge&logo=googlechrome&logoColor=white" alt="Compatible con Chrome y Edge" />

</div>

---

## 📖 Descripción

**hardware-lab-mx** es una suite web local de diagnóstico visual para periféricos. Sirve para revisar de forma rápida el estado de tu teclado mecánico, mouse, audio y pantalla, explorar dispositivos con **WebHID** y llevar el control de tus atajos y de tus compras de hardware en pesos mexicanos (MXN).

---

## ✨ Características

- ⌨️ **Teclado mecánico:** diagnóstico visual de teclas.
- 🖱️ **Mouse:** pruebas visuales de botones y movimiento.
- 🔊 **Audio:** verificación de salida de sonido.
- 🖥️ **Pantalla:** pruebas visuales para revisar el panel.
- 🔌 **WebHID:** exploración de dispositivos HID directamente desde el navegador.
- 🗂️ **Inventario de atajos:** registro de tus atajos de teclado.
- 🧾 **Historial de compras en MXN:** control de lo que has comprado en hardware.

---

## 🚀 Cómo usarlo

### Requisitos

- Un navegador basado en Chromium (**Google Chrome**, **Microsoft Edge** u **Opera**), porque WebHID no está disponible en Firefox ni en Safari.
- Un servidor local sencillo, ya que WebHID solo funciona en contextos seguros (`https` o `localhost`).

### Pasos

```bash
git clone https://github.com/yoshiro-dev/hardware-lab-mx.git
cd hardware-lab-mx
python -m http.server 8000
```

- `git clone`: descarga una copia del proyecto.
- `cd hardware-lab-mx`: entra a la carpeta del proyecto.
- `python -m http.server 8000`: levanta un servidor local en el puerto 8000.

Después abre `http://localhost:8000` en Chrome o Edge.

Si prefieres Node.js, puedes usar `npx serve` en lugar del comando de Python.

---

## 🔒 Permisos de dispositivos

Para explorar un dispositivo con WebHID, el navegador te pide permiso de forma explícita y por cada dispositivo. Nada se conecta sin que lo autorices.

---

## 🧰 Tecnologías

<img src="https://skillicons.dev/icons?i=js,html,css" alt="JavaScript, HTML y CSS" />

---

## 👤 Autor

Hecho por **Yoshi** · [@yoshiro-dev](https://github.com/yoshiro-dev) 🇲🇽

⭐ Si te sirvió, regálame una estrella en el repo.
