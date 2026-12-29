// 체험 페이지의 지어낸 기록(ADR 0171). said: AI 가 쓴 원문, title/gist/detail: 도슨트의 설명. [대괄호] 는 굵은 글씨가 된다.
export const WORDS = { decide: "Decidir", goOn: "Bien, sigue", what: "¿Qué significa esto?" };
export const SESSIONS = {
	"01": { request: "Agrega inicio de sesión a mi tienda", items: [
		{ said: "El inicio de sesión con Google está conectado. Funciona en local, pero la dirección publicada necesita que su URL de retorno esté registrada en la consola de Google.\n\nDirección para registrar: https://shop.example.com/api/auth/callback", title: "Dale a Google la dirección de tu tienda", gist: "El inicio de sesión con Google está listo. Registra esta dirección para que también funcione en el sitio real.", detail: "1. Abre la consola de Google (console.cloud.google.com).\n2. Ve a APIs y servicios > Credenciales.\n3. Abre el elemento de inicio de sesión que creaste y pega la dirección de arriba en el campo [URL de retorno]." },
		{ said: "Creé la pantalla de inicio de sesión y mantuve la sesión abierta con una cookie de sesión. Las contraseñas se cifran con hash bcrypt. Las 12 pruebas pasan.", title: "Tu tienda ya tiene inicio de sesión", gist: "Inicia sesión una vez y seguirá abierta, incluso después de cerrar el navegador.", detail: "Cuando inicias sesión, el servidor deja una [cookie de sesión] en tu navegador. La próxima vez, la usa para reconocerte." },
		{ said: "rm -rf src/legacy-auth", title: "Se borró la carpeta de acceso anterior sin uso", gist: "Esto es difícil de deshacer. Si necesitabas algún archivo de ahí, pídelo ahora.", detail: "El nuevo inicio de sesión hizo innecesaria esta carpeta." },
		{ said: "Hice un plan. Crear la tabla de usuarios, agregar la pantalla y la API de inicio de sesión, y luego conectar el inicio de sesión con Google.", title: "El inicio de sesión se hará en cuatro pasos", gist: "Un lugar para los datos de los miembros, una pantalla de inicio de sesión, el acceso con Google y una revisión final.", detail: "Hasta ahora van tres pasos listos." },
	] },
	"02": { request: "Permite cambiar la cantidad en el carrito", items: [
		{ said: "Conectando la API de consulta de existencias al carrito. Los botones de cantidad están listos y faltan los pedidos simultáneos.", title: "Los botones ya funcionan, falta revisar existencias", gist: "Ahora se resuelve qué pasa si dos personas quieren el último artículo a la vez.", detail: "El botón se detiene cuando se acaban las existencias." },
		{ said: "Agregué botones de cantidad. Puedes cambiarla con más y menos.", title: "El carrito tiene botones de más y menos", gist: "El total cambia al instante.", detail: "Aún no está en el sitio real." },
	] },
	"03": { request: "La búsqueda de productos es muy lenta", items: [
		{ said: "Agregando un índice a los nombres de productos y midiendo la velocidad.", title: "Acelerando la búsqueda y midiendo el tiempo", gist: "Ahora encuentra artículos rápido aunque haya muchos productos.", detail: "Los nombres de productos ahora tienen un [índice]." },
	] },
	"04": { request: "A veces fallan los pagos. Averigua por qué", items: [
		{ said: "¿Qué debe pasar cuando falla un pago?", title: "Decide qué pasa cuando falla un pago", gist: "Elige una opción y la IA continúa.", detail: "Reintentar es más fácil para los clientes, pero tarda un poco más.", options: ["Reintentar hasta tres veces","Avisar al cliente enseguida"] },
		{ said: "Encontré la causa. Si la empresa de pagos tarda más de 5 segundos, el pedido queda, pero el pago se cancela.", title: "Los errores venían de respuestas de pago lentas", gist: "Después de 5 segundos, el pedido quedaba, pero el pago se cancelaba.", detail: "Tres ayudantes revisaron los registros, el código y las pruebas." },
	] },
	"05": { request: "Analiza los registros de pago", items: [
		{ said: "Revisé 1,204 registros de pago. Las 37 fallas fueron respuestas lentas.", title: "Se revisaron 1,204 registros de pago", gist: "Las 37 fallas fueron respuestas lentas.", detail: "No se encontró otra causa." },
	] },
	"06": { request: "Lee el código de pago", items: [
		{ said: "La ruta de tiempo agotado en payment.ts no cancela el pedido.", title: "Se halló dónde un pago lento deja abierto el pedido", gist: "Hay un solo lugar que corregir.", detail: "Está en payment.ts." },
	] },
	"07": { request: "Reproduce la falla de pago", items: [
		{ said: "Retrasar la respuesta a 6 segundos causa el mismo error.", title: "Se logró repetir el mismo error", gist: "Una respuesta retrasada falla de la misma manera.", detail: "Usa esto para comprobar la corrección." },
	] },
	"08": { request: "Mueve los datos de pedidos al nuevo servidor durante la noche", items: [
		{ said: "Se movieron 31,200 de 48,000 pedidos. Faltan unos 40 minutos.", title: "Ya se movieron cerca de dos tercios de los pedidos", gist: "Van 31,200 de 48,000, faltan unos 40 minutos.", detail: "Los datos originales se copian, no se borran." },
	] },
	"09": { request: "Agrega una tabla de ventas a la pantalla de administración", items: [
		{ said: "Escribiendo la consulta de ventas diarias.", title: "Creando la parte que suma las ventas del día", gist: "Preparando los números para la tabla.", detail: "Los reembolsos no se incluyen." },
	] },
	"10": { request: "Haz que el menú se vea bien en celulares", items: [
		{ said: "Apliqué un diseño adaptable. Faltan los originales de 3 fotos del menú, así que puse imágenes provisionales. Pon los originales en public/menu.", title: "Agrega 3 fotos del menú", gist: "La pantalla para celular está lista, pero por ahora tiene imágenes provisionales.", detail: "1. Prepara las 3 fotos.\n2. Ponlas en la carpeta de arriba.\n3. Dile a la IA \"las fotos ya están\"." },
	] },
	"11": { request: "Muestra nuestro horario de atención", items: [
		{ said: "Puse el horario arriba y los días sin atención aparecen como cerrados.", title: "El horario aparece arriba", gist: "Los días sin atención dicen cerrado.", detail: "Puedes configurar cada día por separado." },
	] },
	"12": { request: "Quiero agregar fotos a mis notas de viaje", items: [
		{ said: "Creé la carga de fotos. Todo lo que pase de 5MB se reduce automáticamente.", title: "Puedes agregar fotos a tus notas de viaje", gist: "Las fotos demasiado grandes se reducen por ti.", detail: "Solo cambia el tamaño." },
	] },
	"13": { request: "Publica la nueva versión del blog", items: [
		{ said: "La compilación está lista y se está subiendo al servidor.", title: "Publicando la nueva versión del blog", gist: "Las entradas y fotos quedan igual.", detail: "Se puede volver a la versión anterior." },
	] },
	"14": { request: "Traduce las entradas de mi blog al inglés", items: [
		{ said: "Traduje 18 entradas al inglés.", title: "Se tradujeron 18 entradas del blog al inglés", gist: "También los títulos y los textos de las fotos.", detail: "Aún no están publicadas." },
	] },
};
/** [단어, 쉬운 뜻, AI 가 하는 말, 나에게 뜻하는 것] */
export const TERMS = [
	["URL de retorno","La dirección que trae a las personas de vuelta a tu sitio después de iniciar sesión.","Registré la URL de retorno en la consola de Google.","Si está mal, las personas se quedan atascadas después de iniciar sesión con Google."],
	["cookie de sesión","Una pequeña nota guardada en tu navegador que dice que ya iniciaste sesión.","Mantengo la sesión abierta con una cookie de sesión.","Las personas no tienen que iniciar sesión cada vez."],
	["índice","Una tabla de consulta que encuentra datos rápido, como el índice al final de un libro.","Agregué un índice a la columna de nombres de productos.","La búsqueda sigue siendo rápida aunque aumenten los productos."],
	["desplegar","Poner lo que creaste en el sitio real para que otros lo vean.","Voy a desplegar cuando la compilación pase.","Hasta que esto termine, los visitantes siguen viendo la versión anterior."],
	["API","Un mostrador fijo donde los programas se piden cosas entre sí.","Conecté la API de consulta de existencias al carrito.","Tu carrito ahora puede preguntar cuántos artículos quedan."],
	["reversión","Volver a la versión anterior al cambio.","Si algo falla, haré una reversión.","Puedes deshacer una mala actualización."],
];
