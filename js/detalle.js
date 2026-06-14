document.addEventListener('DOMContentLoaded', () => {
    const detalleContainer = document.getElementById('detallePersonaje');
    const gridEpisodios = document.getElementById('gridEpisodios');
    const cargando = document.getElementById('cargando');
    const errorDiv = document.getElementById('error');

    
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id) {
        mostrarError('No se proporcionó un ID de personaje.');
        return;
    }

    cargarDetalle(id);

    async function cargarDetalle(personajeId) {
        detalleContainer.innerHTML = '';
        gridEpisodios.innerHTML = '';
        errorDiv.style.display = 'none';
        cargando.style.display = 'block';

        try {
            const urlPersonaje = `https://rickandmortyapi.com/api/character/${personajeId}`;
            const respuesta = await fetch(urlPersonaje);

            if (!respuesta.ok) {
                if (respuesta.status === 404) throw new Error('Personaje no encontrado.');
                throw new Error('Error al cargar el personaje.');
            }

            const personaje = await respuesta.json();
            mostrarDetalle(personaje);

            // Cargar episodios
            if (personaje.episode && personaje.episode.length > 0) {
                await cargarEpisodios(personaje.episode);
            } else {
                gridEpisodios.innerHTML = '<p>Este personaje no aparece en episodios.</p>';
            }
        } catch (err) {
            mostrarError(err.message);
        } finally {
            cargando.style.display = 'none';
        }
    }

    function mostrarDetalle(personaje) {
        detalleContainer.innerHTML = `
            <div class="imagen-detalle">
                <img src="${personaje.image}" alt="${personaje.name}">
            </div>
            <div class="info-detalle">
                <h2>${personaje.name}</h2>
                <div class="caja-dato">
                    <span class="etiqueta">Estado</span>
                    <span class="valor">${personaje.status}</span>
                </div>
                <div class="caja-dato">
                    <span class="etiqueta">Especie</span>
                    <span class="valor">${personaje.species}</span>
                </div>
                <div class="caja-dato">
                    <span class="etiqueta">Género</span>
                    <span class="valor">${personaje.gender}</span>
                </div>
                <div class="caja-dato">
                    <span class="etiqueta">Origen</span>
                    <span class="valor">${personaje.origin.name}</span>
                </div>
                <div class="caja-dato">
                    <span class="etiqueta">Ubicación actual</span>
                    <span class="valor">${personaje.location.name}</span>
                </div>
                <div class="caja-dato">
                    <span class="etiqueta">Cantidad de episodios</span>
                    <span class="valor">${personaje.episode.length}</span>
                </div>
            </div>
        `;
    }

    async function cargarEpisodios(urls) {
        try {
            const promesas = urls.map(url => fetch(url).then(res => res.json()));
            const episodios = await Promise.all(promesas);
            renderizarEpisodios(episodios);
        } catch (err) {
            gridEpisodios.innerHTML = '<p>Error al cargar los episodios.</p>';
            console.error(err);
        }
    }

    function renderizarEpisodios(episodios) {
        gridEpisodios.innerHTML = '';
        episodios.forEach(ep => {
            const tarjeta = document.createElement('div');
            tarjeta.className = 'tarjeta-episodio';
            tarjeta.innerHTML = `
                <div class="ep-nombre">${ep.name}</div>
                <div class="ep-codigo">${ep.episode}</div>
                <div class="ep-fecha">${ep.air_date}</div>
            `;
            gridEpisodios.appendChild(tarjeta);
        });
    }

    function mostrarError(mensaje) {
        detalleContainer.innerHTML = '';
        gridEpisodios.innerHTML = '';
        errorDiv.textContent = mensaje;
        errorDiv.style.display = 'block';
    }
});