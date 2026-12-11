# 🍓 Fruta secreta

Amigo secreto navideño donde cada participante es una fruta.

**Página:** <https://fruta-secreta.netlify.app> (Netlify publica solo cada cambio que se sube a GitHub).

- **Cuenta:** cada persona crea su cuenta con nombre, usuario y contraseña. Le toca una fotito de perfil al azar (animalitos, nada de frutas) y la puede cambiar en **Perfil**.
- **Menú de abajo** (a la izquierda en compu): **Mis salas**, **Crear sala** y **Perfil**.
- **Mis salas:** arriba se agrega un código; abajo salen tus amigos secretos con la etiqueta **Creador** o **Invitado**.
- **Crear sala:** nombre, máximo de frutas (hasta 100), fecha y hora del sorteo y tope del regalo.
- Al entrar con el código te toca una fruta al azar que nadie más tiene. Primero salen las 20 frutas más conocidas, cada una con su propio dibujo.
- Dentro de la sala, tu foto de la esquina cambia a tu fruta y en el centro está la cuenta regresiva para ver la fruta que te toca.
- Cada fruta arma su **lista de deseos** con todas las opciones que quiera: descripción, enlace e imagen de referencia.
- Quien creó la sala ve quién es cada fruta y puede **quitar frutas** antes del sorteo.
- Cuando se acaba el tiempo **ya nadie más puede entrar** y el sorteo se hace solo: a nadie le toca su propia fruta.

## Activar la base de datos (una sola vez, gratis)

Sin configuración, la página funciona en **modo demo**: todo se guarda solo en tu navegador. Para que tus amigos compartan la misma sala:

1. Entra a <https://console.firebase.google.com> y crea un proyecto. Analytics no hace falta.
2. En **Authentication → Método de acceso**, habilita **Correo electrónico/contraseña**.
3. En **Compilación → Firestore Database**, toca **Crear base de datos**, en modo producción y en la región que prefieras.
4. En la pestaña **Reglas** de Firestore, pega el contenido de [`firestore.rules`](firestore.rules) y publica.
5. En **Configuración del proyecto → Tus apps**, agrega una app **Web** (`</>`) y copia el objeto `firebaseConfig`.
6. Pégalo en [`firebase-config.js`](firebase-config.js), guarda y sube el cambio. GitHub Pages se actualiza en un minuto.

> La configuración web de Firebase no es secreta; está hecha para ir en la página.

## Probar en tu compu

```bash
python -m http.server 5178
```

Luego abre <http://localhost:5178>. Con <http://localhost:5178/?demo> se usa el modo demo aunque haya Firebase.

## Nota

Es un juego entre amigos. Las contraseñas las guarda Firebase Authentication y las reglas solo dejan entrar con sesión iniciada, pero quien sepa de programación y esté en una sala podría leer el sorteo.
