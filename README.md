<p align="center">
  <img src="assets/logo-banner.png" alt="Hardware Lab MX Logo" width="280" />
</p>

# Hardware Lab MX
Suite web local y estática (HTML, CSS y JavaScript puro) para diagnóstico visual de periféricos:

- **Teclado (MIMIKBD IP75 G / Chip JYK80):** Probador de teclas en vivo, detección de *chatter* (doble pulsación), NKRO, editor de distribuciones con importación/exportación JSON, inventario de atajos con fotografías reales y explorador WebHID.
- **Mouse (Logitech G203 LIGHTSYNC / genérico):** Prueba de botones, rueda y detector de doble clic involuntario.
- **Mando (Gamepad API):** Visualizador de botones, sticks analógicos y prueba de vibración.
- **Audio, Video y Pantalla:** Medidor de micrófono, vista previa de cámara, tonos estéreo L/R, tasa de refresco (Hz) y detección de píxeles muertos.
- **Inventario de Compras (MXN):** Registro de periféricos con fotografía, precio pagado en pesos mexicanos, fecha de compra y enlaces a Amazon MX, Mercado Libre, AliExpress y Temu.

## Uso local

Al ser una aplicación 100 % estática sin dependencias externas, puedes abrir `index.html` directamente o levantar un servidor local:

```bash
npx http-server -p 3000