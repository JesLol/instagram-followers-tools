document.addEventListener('DOMContentLoaded', () => {
    // 1. Referencias a elementos del DOM
    const btnExtraer = document.getElementById('btnExtraer');
    const inputHTML = document.getElementById('input');
    const contenedorBotonGuardar = document.getElementById('contenedor-boton-guardar');

    // Variable global para comparar con la nueva extracción
    let listaAnteriorGlobal = [];

    // 2. Inicialización
    cargarUltimoRegistro();

    // 3. Evento Principal: Extraer y Comparar
    btnExtraer.addEventListener('click', () => {
        const nuevaLista = extraerSeguidoresDesdeHTML(inputHTML.value);

        if (nuevaLista.length > 0) {
            // 1. Identificar contenedores
            const contenedorComparativa = document.querySelector('.comparativa-listas');
            const colNueva = document.querySelectorAll('.col-lista')[1];

            // 2. Activar el modo comparación (Divide la pantalla en 2)
            contenedorComparativa.classList.add('comparativa-activa');
            colNueva.classList.add('active');

            // 3. Ejecutar el resto de la lógica que ya tenías
            compararListas(listaAnteriorGlobal, nuevaLista);
            
            const pSubtituloNueva = colNueva.querySelector('.subtitulo');
            pSubtituloNueva.innerHTML = `
                <span>Recién extraída</span>
                <span class="contador-badge">${nuevaLista.length} seguidores</span>
            `;

            renderizarLista(nuevaLista, 'lista-nueva');
            mostrarBotonGuardar(nuevaLista);
        }
    });

    // --- FUNCIONES DE SOPORTE ---

    async function cargarUltimoRegistro() {
        try {
            const res = await fetch('../back/obtener_ultimo.php').then(r => r.json());
            if (res.success) {
                listaAnteriorGlobal = res.data;
                document.getElementById('fecha-anterior').innerHTML = `
                    <span>${formatearFecha(res.fecha)}</span>
                    <span class="contador-badge">${res.data.length} seguidores</span>
                `;
                renderizarLista(listaAnteriorGlobal, 'lista-anterior');
                document.querySelector('.col-lista').classList.add('active'); 
            }
        } catch (error) {
            console.error("Error cargando BDD:", error);
        }
    }

    function compararListas(anterior, nueva) {
        const sectionCambios = document.getElementById('seccion-cambios');
        const divNuevos = document.getElementById('nuevos-seguidores');
        const divPerdidos = document.getElementById('perdidos-seguidores');
        const h3Cambios = sectionCambios.querySelector('h3');

        const nuevos = nueva.filter(n => !anterior.some(a => a.username === n.username));
        const perdidos = anterior.filter(a => !nueva.some(n => n.username === a.username));

        // Mostrar siempre la sección de cambios al extraer
        sectionCambios.style.display = 'block';

        if (nuevos.length === 0 && perdidos.length === 0) {
            h3Cambios.innerText = "✅ No se han detectado cambios";
            divNuevos.innerHTML = '<p style="color:#666; font-size:0.9rem;">Todo sigue igual.</p>';
            divPerdidos.innerHTML = '<p style="color:#666; font-size:0.9rem;">Nadie se ha ido.</p>';
        } else {
            h3Cambios.innerText = "⚠️ Cambios detectados";
            divNuevos.innerHTML = nuevos.length > 0 
                ? nuevos.map(u => `<div class="card-mini nuevo">🆕 @${u.username}</div>`).join('')
                : '<p style="color:#666; font-size:0.8rem;">Sin nuevos seguidores.</p>';
                
            divPerdidos.innerHTML = perdidos.length > 0 
                ? perdidos.map(u => `<div class="card-mini perdido">❌ @${u.username}</div>`).join('')
                : '<p style="color:#666; font-size:0.8rem;">Nadie te dejó de seguir.</p>';
        }
    }

    function renderizarLista(data, elementId) {
        const contenedor = document.getElementById(elementId);
        if (!contenedor) return;

        contenedor.innerHTML = data.map(u => `
            <div class="card-seguidor">
                <div class="info">
                    <span class="nombre">${u.nombre || 'Sin nombre'}</span>
                    <span class="username">@${u.username}</span>
                </div>
                <button class="btn-perfil" onclick="window.open('https://instagram.com/${u.username}', '_blank')">Ver perfil</button>
            </div>
        `).join('');
    }

    function formatearFecha(fechaSucia) {
        const fecha = new Date(fechaSucia.replace(/-/g, "/"));
        const opcionesFecha = { weekday: 'long', day: 'numeric', month: 'short' };
        const diaLegible = fecha.toLocaleDateString('es-MX', opcionesFecha);
        
        let horas = fecha.getHours();
        const minutos = fecha.getMinutes().toString().padStart(2, '0');
        const ampm = horas >= 12 ? 'pm' : 'am';
        horas = horas % 12 || 12;

        return `${diaLegible} a las ${horas}:${minutos} ${ampm}`;
    }

    function mostrarBotonGuardar(data) {
        // Limpiamos el contenedor por si ya había un botón
        contenedorBotonGuardar.innerHTML = '';
        
        const btnGuardar = document.createElement('button');
        btnGuardar.id = 'btnGuardarBDD';
        btnGuardar.textContent = 'Guardar esta lista en BDD';
        btnGuardar.className = 'btn-guardar'; // Asegúrate de darle estilo en CSS

        btnGuardar.addEventListener('click', () => {
            Swal.fire({
                title: '¿Guardar nueva lista?',
                text: `Se registrarán ${data.length} seguidores actuales.`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonText: 'Sí, guardar',
                background: '#1e1e1e',
                color: '#fff'
            }).then((result) => {
                if (result.isConfirmed) {
                    enviarABDD(data);
                }
            });
        });
        contenedorBotonGuardar.appendChild(btnGuardar);
    }

    async function enviarABDD(jsonSeguidores) {
        try {
            const response = await fetch('../back/guardar_seguidores.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(jsonSeguidores)
            });

            const resText = await response.text();
            if (response.ok) {
                Swal.fire({
                    title: '¡Guardado!',
                    text: 'El registro se insertó correctamente.',
                    icon: 'success',
                    background: '#1e1e1e',
                    color: '#fff'
                });
            } else {
                throw new Error(resText);
            }
        } catch (error) {
            Swal.fire('Error', 'No se pudo conectar con el servidor: ' + error, 'error');
        }
    }
});

function extraerSeguidoresDesdeHTML(htmlString) {
    //crear un elemento temporal para parsear el html (importante xd)
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlString, 'text/html');
    const resultados = [];
    //todos los bloques principales de seguidores
    const bloques = doc.querySelectorAll('div.x1qnrgzn');
    bloques.forEach(bloque => {
        //extraer username del href
        const enlace = bloque.querySelector('a[href^="/"]');
        let username = null;
        if (enlace) {
            let href = enlace.getAttribute('href');
            username = href.replace(/^\/|\/$/g, '').trim(); // quitar barras iniciales y finales
        }
        //extraer el nombre
        const nombreSpan = bloque.querySelector('span.x1lliihq.x193iq5w.x6ikm8r.x10wlt62.xlyipyv.xuxw1ft');
        let nombre = null;
        if (nombreSpan) {
            nombre = nombreSpan.textContent.trim();
        }
        if (username) {
            resultados.push({
                username: username,
                nombre: nombre || username  // si no hay nombre usarel username
            });
        }
    });

    return resultados;
}