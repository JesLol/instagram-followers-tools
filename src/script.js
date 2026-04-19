document.addEventListener('DOMContentLoaded', () => {
    const btnExtraer = document.getElementById('btnExtraer');
    const resultadoDiv = document.getElementById('resultado');
    const inputHTML = document.getElementById('input');

    // --- NUEVO: Cargar último registro al iniciar ---
    cargarUltimoRegistro();

    function formatearFecha(fechaSucia) {
    // Convertimos el string de MySQL a objeto Date
    // Reemplazamos '-' por '/' para que Safari y otros navegadores no den error
    const fecha = new Date(fechaSucia.replace(/-/g, "/"));

    // Opciones para el día: "Lunes, 19 de Abr"
    const opcionesFecha = { weekday: 'long', day: 'numeric', month: 'short' };
    const diaLegible = fecha.toLocaleDateString('es-MX', opcionesFecha);

    // Opciones para la hora en formato 12h
    let horas = fecha.getHours();
    const minutos = fecha.getMinutes().toString().padStart(2, '0');
    const ampm = horas >= 12 ? 'pm' : 'am';
    
    horas = horas % 12;
    horas = horas ? horas : 12; // Si es 0, poner 12

    return `${diaLegible} a las ${horas}:${minutos} ${ampm}`;
}

// Así se usará en tu función cargarUltimoRegistro()
async function cargarUltimoRegistro() {
    try {
        const response = await fetch('back/obtener_ultimo.php');
        const res = await response.json();

        if (res.success) {
            const fechaHoraAmigable = formatearFecha(res.fecha);
            
            const infoFecha = document.createElement('p');
            infoFecha.className = 'fecha-registro';
            // Capitalizamos la primera letra (ej: "lunes" -> "Lunes")
            const textoFinal = fechaHoraAmigable.charAt(0).toUpperCase() + fechaHoraAmigable.slice(1);
            
            infoFecha.innerHTML = `📅 ${textoFinal}`;
            
            resultadoDiv.parentNode.insertBefore(infoFecha, resultadoDiv);
            renderizarSeguidores(res.data);
        }
    } catch (error) {
        console.error("Error al cargar:", error);
    }
}

    function renderizarSeguidores(seguidores) {
    resultadoDiv.innerHTML = ''; 
    
    seguidores.forEach(usuario => {
        const card = document.createElement('div');
        card.className = 'card-seguidor';
        
        // Estructura interna con el nuevo botón
        card.innerHTML = `
            <div class="info">
                <span class="nombre">${usuario.nombre}</span>
                <span class="username">@${usuario.username}</span>
            </div>
            <button class="btn-perfil">Ver perfil</button>
        `;
        
        // Seleccionamos el botón específico dentro de ESTA tarjeta
        const btnPerfil = card.querySelector('.btn-perfil');
        
        // El evento ahora solo vive en el botón
        btnPerfil.addEventListener('click', (e) => {
            // e.stopPropagation(); // Opcional: evita que el clic suba a la card
            const url = `https://www.instagram.com/${usuario.username}/`;
            window.open(url, '_blank');
        });
        
        resultadoDiv.appendChild(card);
    });
}  

    btnExtraer.addEventListener('click', () => {
        const seguidores = extraerSeguidoresDesdeHTML(inputHTML.value);

        if (seguidores.length > 0) {
            renderizarSeguidores(seguidores);
            mostrarBotonGuardar(seguidores);
        }
    });

    function mostrarBotonGuardar(data) {
        // Evitar duplicar el botón si ya existe
        if (document.getElementById('btnGuardarBDD')) return;

        const btnGuardar = document.createElement('button');
        btnGuardar.id = 'btnGuardarBDD';
        btnGuardar.textContent = 'Agregar registro a BDD';
        btnGuardar.className = 'btn-guardar';

        btnGuardar.addEventListener('click', () => {
            Swal.fire({
                title: '¿Estás seguro?',
                text: `Vas a guardar una lista con ${data.length} seguidores.`,
                icon: 'question',
                showCancelButton: true,
                confirmButtonColor: '#03dac6',
                cancelButtonColor: '#cf6679',
                confirmButtonText: 'Sí, agregar',
                cancelButtonText: 'Cancelar',
                background: '#1e1e1e',
                color: '#fff'
            }).then((result) => {
                if (result.isConfirmed) {
                    enviarABDD(data);
                }
            });
        });

        // Insertar el botón después del título o antes del grid
        resultadoDiv.parentNode.insertBefore(btnGuardar, resultadoDiv);
    }

    async function enviarABDD(jsonSeguidores) {
        try {
            const response = await fetch('back/guardar_seguidores.php', {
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