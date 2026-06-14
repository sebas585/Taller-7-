document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('gridPersonajes');
    const cargando = document.getElementById('cargando');
    const errorDiv = document.getElementById('error');
    const nombreInput = document.getElementById('nombreBusqueda');
    const estadoSelect = document.getElementById('estadoSelect');
    const btnBuscar = document.getElementById('btnBuscar');

    
    cargarPersonajes();

    btnBuscar.addEventListener('click', () => {
        const nombre = nombreInput.value.trim();
        const estado = estadoSelect.value;
        cargarPersonajes(nombre, estado);
    });

    
    nombreInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            btnBuscar.click();
        }
    });

    async function cargarPersonajes(name = '', status = '') {
        
        grid.innerHTML = '';
        errorDiv.style.display = 'none';
        cargando.style.display = 'block';

        try {
            let url = 'https://rickandmortyapi.com/api/character/';
            const params = new URLSearchParams();
            if (name) params.append('name', name);
            if (status) params.append('status', status);
            if (params.toString()) url += '?' + params.toString();

            const respuesta = await fetch(url);
            if (!respuesta.ok) {
                if (respuesta.status === 404) {
                    throw new Error('No se encontraron personajes con esos filtros.');
                } else {
                    throw new Error('Error al obtener los datos. Código: ' + respuesta.status);
                }
            }

            const data = await respuesta.json();
            if (!data.results || data.results.length === 0) {
                throw new Error('No hay personajes disponibles.');
            }

            renderizarPersonajes(data.results);
        } catch (err) {
            mostrarError(err.message);
        } finally {
            cargando.style.display = 'none';
        }
    }

    function renderizarPersonajes(personajes) {
        grid.innerHTML = '';
        personajes.forEach(personaje => {
            const tarjeta = document.createElement('div');
            tarjeta.className = 'tarjeta';

            tarjeta.innerHTML = `
                <img src="${personaje.image}" alt="${personaje.name}">
                <div class="info">
                    <div class="nombre">${personaje.name}</div>
                    <div class="dato"><span>Estado:</span> ${personaje.status}</div>
                    <div class="dato"><span>Especie:</span> ${personaje.species}</div>
                    <div class="dato"><span>Género:</span> ${personaje.gender}</div>
                    <div class="dato"><span>Origen:</span> ${personaje.origin.name}</div>
                    <a href="html/personaje.html?id=${personaje.id}" class="btn-ver-detalle"></a>
                </div>
            `;

            grid.appendChild(tarjeta);
        });
    }

    function mostrarError(mensaje) {
        grid.innerHTML = '';
        errorDiv.textContent = mensaje;
        errorDiv.style.display = 'block';
    }
});