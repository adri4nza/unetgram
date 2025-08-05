# UNETGRAM - Clon de Instagram

**Autor:** Francisco Adrianza  
_Estudiante de Ingeniería en Informática en la UNET._

Este proyecto es un clon de Instagram construido con React, Vite, Chakra UI y Firebase. Permite a los usuarios registrarse, iniciar sesión, publicar imágenes, dar like, comentar, seguir usuarios, ver historias, recibir notificaciones y mucho más.

Tiene sus bases en el tutorial de FreeCodeCamp dictado por @Codesistency en Youtube, y está diseñado para ser una experiencia similar a la de Instagram, con un enfoque en la simplicidad y la funcionalidad.

Enlace al proyecto: [Unetgram](https://unetgram.netlify.app/)

## Características principales

- **Autenticación:** Registro e inicio de sesión con email y Google.
- **Feed:** Visualización de publicaciones de usuarios seguidos.
- **Perfil:** Página de perfil con pestañas de publicaciones y likes.
- **Historias:** Soporte para historias con texto, emojis e imágenes.
- **Comentarios y likes:** Comenta y da like a publicaciones.
- **Notificaciones:** Recibe notificaciones por menciones, comentarios, likes y nuevos seguidores.
- **Búsqueda:** Página de búsqueda de usuarios.
- **Responsive:** Diseño adaptado para desktop y mobile.
- **Tema claro/oscuro:** Personalización visual y cambio de logos según el tema.

## Tecnologías utilizadas

- [React](https://react.dev/)
- [Vite](https://vitejs.dev/)
- [Chakra UI](https://chakra-ui.com/)
- [Firebase (Auth, Firestore, Storage)](https://firebase.google.com/)
- [Zustand](https://zustand-demo.pmnd.rs/) (state management)

## Instalación y ejecución local

1. Clona el repositorio:
   ```bash
   git clone <url-del-repo>
   cd instagram-clone
   ```
2. Instala las dependencias:
   ```bash
   npm install
   ```
3. Configura tus variables de entorno de Firebase en un archivo `.env`:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
4. Inicia el servidor de desarrollo:
   ```bash
   npm run dev
   ```

## Créditos y agradecimientos

- Inspirado en la interfaz de Instagram.
- Partiendo del tutorial de FreeCodeCamp dictado por @Codesistency en Youtube. Enlace: [FreeCodeCamp Instagram Clone](https://www.youtube.com/watch?v=RMScMwY2B6Q).
- Con apoyo de [Noely Bueno](https://www.linkedin.com/in/noely-bueno06/) en el diseño de los logos de la aplicación.
- UI basada en Chakra UI.

---

¡Siéntete libre de contribuir o reportar issues!