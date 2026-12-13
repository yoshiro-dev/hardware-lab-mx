# Hardware Lab MX

Suite de diagnóstico en tiempo real, mapeo de atajos e inspección USB/WebHID para periféricos y hardware (especialmente dispositivos OEM o con poca documentación oficial).

## Características principales

- **Diagnóstico en vivo:** Pruebas de pulsaciones y *chatter* en teclados (75 %, TKL, 100 % y distribuciones personalizadas), detección de doble clic en mouse, lectura de mandos (Gamepad API), audio, cámara y pantalla.
- **Extras modulares y modelos custom:** formatos 100 %, 96 %, TKL, 75 %, 65 % y 60 % con perilla, pantalla OLED y columna macro combinables; modelos con VID:PID guardados en `localStorage` y autodetección por WebHID.
- **Documentación e inventario de hardware:** Registro extensible de dispositivos con fotografías, hojas de atajos (`Fn` / capas) reconstruidas y notas técnicas por modelo.
- **Inspección USB / WebHID:** Exploración de *Vendor ID* (VID), *Product ID* (PID), interfaces y colecciones HID expuestas por el periférico directamente desde el navegador.
- **Historial de compras (MXN):** Control de adquisiciones, precios en pesos mexicanos, fechas y enlaces de referencia (Amazon MX, Mercado Libre, AliExpress y Temu).

# Web en linea:
https://yoshiro-dev.github.io/hardware-lab-mx/

## Uso local

Al ser una aplicación 100 % estática sin dependencias externas, puedes abrir `index.html` directamente o levantar un servidor local:

```bash
npx http-server -p 3000
```
