document.addEventListener('DOMContentLoaded', () => {
    const btnComparar = document.getElementById('btnCompararMutuo');
    const inputSeguidos = document.getElementById('inputSeguidos');
    
    let seguidoresBDD = [];

    // 1. Cargar seguidores desde la BDD al entrar
    async function inicializar() {
        try {
            const res = await fetch('../back/obtener_ultimo.php').then(r => r.json());
            if (res.success) {
                seguidoresBDD = res.data;
                document.getElementById('info-seguidores').innerHTML = 
                    `<span>Desde BDD</span> <span class="contador-badge">${seguidoresBDD.length}</span>`;
                renderizarListaLocal(seguidoresBDD, 'lista-seguidores-base');
            }
        } catch (e) { console.error("Error al cargar seguidores:", e); }
    }

    inicializar();

    // 2. Evento de comparación
    btnComparar.addEventListener('click', () => {
        const htmlRaw = inputSeguidos.value;
        const listaSeguidos = extraerSeguidoresDesdeHTML(htmlRaw); // Tu función global

        if (listaSeguidos.length > 0) {
            // Activar Layout
            document.querySelector('.comparativa-listas').classList.add('comparativa-activa');
            document.getElementById('col-seguidos').classList.add('active');

            // Renderizar seguidos pegados
            document.getElementById('info-seguidos').innerHTML = 
                `<span>Extraídos</span> <span class="contador-badge">${listaSeguidos.length}</span>`;
            renderizarListaLocal(listaSeguidos, 'lista-seguidos-input');

            // Lógica: "A quién sigo yo que NO está en mi lista de seguidores"
            const noMeSiguen = listaSeguidos.filter(seguido => 
                !seguidoresBDD.some(seguidor => seguidor.username === seguido.username)
            );

            mostrarResultadosNoFollow(noMeSiguen);
        }
    });

    function mostrarResultadosNoFollow(lista) {
        const seccion = document.getElementById('seccion-no-follow');
        const contenedor = document.getElementById('lista-no-follow');

        seccion.style.display = 'block';
        if (lista.length === 0) {
            contenedor.innerHTML = "<p>¡Felicidades! Todos a los que sigues te siguen de vuelta.</p>";
        } else {
            renderizarListaLocal(lista, 'lista-no-follow');
        }
    }

    function renderizarListaLocal(data, elementId) {
        const contenedor = document.getElementById(elementId);
        contenedor.innerHTML = data.map(u => `
            <div class="card-seguidor">
                <span class="nombre">${u.nombre}</span>
                <span class="username">@${u.username}</span>
                <button class="btn-perfil" onclick="window.open('https://instagram.com/${u.username}', '_blank')">Ver perfil</button>
            </div>
        `).join('');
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