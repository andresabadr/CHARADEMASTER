# CHARADEMASTER — Plan de Desarrollo

## 1. Objetivo
Juego web de charadas optimizado para dispositivos móviles (**Android** y **iPhone/iOS**) accesible directamente desde el navegador sin instalación obligatoria (compatible con PWA / pantalla de inicio).

## 2. Reglas del Juego
- **Categorías**: Selección entre múltiples categorías temáticas (`COMBINADOS`, `Películas`, `Artistas Famosos`, `Cosas de la Casa`, `Marcas de Ropa`, `Partes del Cuerpo`, `Animales`, `Deportes`, `Comidas y Bebidas`, `Oficios (Trabajos)`, `Oficina`, `Dibujos Animados` y `Medicamentos`) con vocabulario de conocimiento general latino y posibilidad de añadir palabras personalizadas (guardadas en `localStorage`).
- **Temporizador por palabra**: **30 segundos** visibles directamente encima de la palabra activa, con barra de progreso y alerta visual en los últimos 5 segundos.
- **Alarma de tiempo agotado**: Al llegar a `0s`, suena una **alarma fuerte** generada con Web Audio API (desbloqueada al iniciar para compatibilidad estricta con iOS Safari y Android Chrome) y el juego avanza automáticamente a la siguiente palabra.
- **Controles táctiles (Swipe)**:
  - **Deslizar hacia arriba (`slide up`)**: Suma **+1 punto** y pasa a la siguiente palabra.
  - **Deslizar hacia abajo (`slide down`)**: Omite la palabra (**siguiente palabra**, sin punto).
  - Soporte adicional de teclado (`↑` Punto / `↓` Siguiente) para pruebas en escritorio.
- **Duración total de la ronda**: **2 minutos (120 segundos)** para adivinar la mayor cantidad de palabras posibles. Al finalizar aparece **FIN DEL JUEGO** con fanfarria sonora y visual, conteo animado del total de puntos por acierto, récord por categoría y desglose de palabras jugadas.

## 3. Arquitectura Técnica
- **Stack**: Vite + TypeScript + CSS moderno (sin dependencias en runtime para carga instantánea y gestos táctiles fluidos a 60 fps).
- **Módulos**:
  - `src/data/categories.ts`: Banco de categorías y palabras en español + gestión de palabras personalizadas y récords en `localStorage`.
  - `src/audio/soundEngine.ts`: Sintetizador Web Audio API con desbloqueo automático en gesto de usuario (iOS/Android), compresor dinámico para alarma fuerte de 30s, señal de punto, señal de paso y fanfarria de `FIN DEL JUEGO`.
  - `src/game/engine.ts`: Máquina de estados (`home` -> `countdown` -> `playing` -> `results`), temporizadores precisos con `performance.now()` (30s por palabra y 120s globales), barajado Fisher-Yates sin repeticiones y Wake Lock API para evitar que la pantalla se apague.
  - `src/ui/gestures.ts`: Controlador de gestos táctiles y de puntero con desplazamiento físico de la tarjeta en tiempo real, prevención de scroll/pull-to-refresh en iOS/Android y vibración háptica donde esté disponible.
  - `src/main.ts` y `src/styles.css`: Interfaz mobile-first con `100dvh`, `env(safe-area-inset-*)`, soporte vertical/horizontal y alto contraste para lectura rápida.

## 4. Despliegue
- Repositorio en GitHub: `CHARADEMASTER`.
- Despliegue web productivo en Vercel: `charademaster`.
