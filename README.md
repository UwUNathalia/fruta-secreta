# 🍓 Fruta secreta

Amigo secreto navideño donde cada participante es una fruta.

- **Quien organiza** crea una sala: nombre, máximo de frutas (hasta 100), fecha y hora del sorteo y tope de dinero del regalo. Recibe un código de 6 letras para compartir.
- **Cada participante** entra con el código, escribe su nombre y un PIN, y toca **"Averiguar mi fruta"**: le sale una fruta al azar que nadie más tiene.
- Cada fruta arma su **lista de deseos**, con todas las opciones que quiera: qué quiere, descripción, enlace de referencia (opcional) e imagen de referencia (opcional).
- Las demás personas solo ven las frutas, no los nombres.
- Cuando llega la fecha, **el sorteo se hace solo**: a cada fruta le toca otra fruta y nunca la propia. Quien organiza también puede tocar **"Sortear ahora"**.
- Con su nombre y PIN, cada persona puede volver a entrar desde otro celular o computadora.

## Activar la base de datos (una sola vez, gratis)

Sin configuración, la página funciona en **modo demo**: todo se guarda solo en tu navegador. Para que tus amigos compartan la misma sala:

1. Entra a <https://console.firebase.google.com> y crea un proyecto. Analytics no hace falta.
2. En **Compilación → Firestore Database**, toca **Crear base de datos**, en modo producción y en la región que prefieras.
3. En la pestaña **Reglas** de Firestore, pega el contenido de [`firestore.rules`](firestore.rules) y publica.
4. En **Configuración del proyecto → Tus apps**, agrega una app **Web** (`</>`) y copia el objeto `firebaseConfig`.
5. Pégalo en [`firebase-config.js`](firebase-config.js), guarda y sube el cambio. GitHub Pages se actualiza en un minuto.

> La configuración web de Firebase no es secreta; está hecha para ir en la página.

## Probar en tu compu

```bash
python -m http.server 5178
```

Luego abre <http://localhost:5178>.

## Nota

Es un juego entre amigos: cualquier persona con conocimientos técnicos podría leer la base de datos y ver el sorteo. No sirve para nada que necesite seguridad real.
