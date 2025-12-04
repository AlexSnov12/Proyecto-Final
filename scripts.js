document.addEventListener('DOMContentLoaded', function() {
    // Elementos DOM
    const registroForm = document.getElementById('registroForm');
    const buscarForm = document.getElementById('buscarForm');
    const modificarForm = document.getElementById('modificarForm');
    const eliminarForm = document.getElementById('eliminarForm');
    const refrescarBtn = document.getElementById('refrescarLista');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const resultadoRegistro = document.getElementById('resultadoRegistro');
    
    // API base URL - Cambia esto cuando despliegues en Render
    const API_BASE = window.location.origin + '/crud.php';

    // Cambiar pestañas
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Actualizar botones activos
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            
            // Mostrar contenido activo
            document.querySelectorAll('.tab-content').forEach(content => {
                content.classList.remove('active');
            });
            document.getElementById(tabId).classList.add('active');
        });
    });

    // Registrar nuevo participante
    registroForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = new FormData(this);
        
        try {
            const response = await fetch(API_BASE, {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                mostrarResultado(resultadoRegistro, 'success', 
                    `✅ Registro exitoso! Tu folio es: <strong>${data.folio}</strong><br>
                     Guarda este folio para gestionar tu registro.`);
                registroForm.reset();
                cargarRegistros(); // Actualizar lista
            } else {
                mostrarResultado(resultadoRegistro, 'error', 
                    `❌ Error: ${data.message}`);
            }
        } catch (error) {
            mostrarResultado(resultadoRegistro, 'error', 
                '❌ Error de conexión. Intenta nuevamente.');
        }
    });

    // Buscar registro
    buscarForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const resultado = document.getElementById('resultadoBusqueda');
        const formData = new FormData(this);
        formData.append('action', 'read');
        
        try {
            const response = await fetch(API_BASE, {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                const registro = data.data;
                mostrarResultado(resultado, 'success',
                    `✅ <strong>Registro encontrado:</strong><br><br>
                     <strong>Folio:</strong> ${registro.folio}<br>
                     <strong>Nombre:</strong> ${registro.nombre}<br>
                     <strong>Teléfono:</strong> ${registro.telefono}<br>
                     <strong>Email:</strong> ${registro.email || 'No registrado'}<br>
                     <strong>Asistentes:</strong> ${registro.asistentes}<br>
                     <strong>Fecha:</strong> ${registro.fecha_registro}`);
            } else {
                mostrarResultado(resultado, 'error', 
                    `❌ ${data.message}`);
            }
        } catch (error) {
            mostrarResultado(resultado, 'error', 
                '❌ Error de conexión');
        }
    });

    // Modificar registro
    modificarForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const resultado = document.getElementById('resultadoModificacion');
        const formData = new FormData(this);
        formData.append('action', 'update');
        
        try {
            const response = await fetch(API_BASE, {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                mostrarResultado(resultado, 'success',
                    `✅ Registro actualizado correctamente<br>
                     <strong>Nuevo folio:</strong> ${data.folio}`);
                modificarForm.reset();
                cargarRegistros();
            } else {
                mostrarResultado(resultado, 'error', 
                    `❌ ${data.message}`);
            }
        } catch (error) {
            mostrarResultado(resultado, 'error', 
                '❌ Error de conexión');
        }
    });

    // Eliminar registro
    eliminarForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        const resultado = document.getElementById('resultadoEliminacion');
        const folio = document.getElementById('folioEliminar').value;
        const confirmar = document.getElementById('confirmarFolio').value;
        
        if (folio !== confirmar) {
            mostrarResultado(resultado, 'error', 
                '❌ Los folios no coinciden');
            return;
        }
        
        const formData = new FormData(this);
        formData.append('action', 'delete');
        
        try {
            const response = await fetch(API_BASE, {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                mostrarResultado(resultado, 'success',
                    `✅ Registro eliminado correctamente`);
                eliminarForm.reset();
                cargarRegistros();
            } else {
                mostrarResultado(resultado, 'error', 
                    `❌ ${data.message}`);
            }
        } catch (error) {
            mostrarResultado(resultado, 'error', 
                '❌ Error de conexión');
        }
    });

    // Refrescar lista
    refrescarBtn.addEventListener('click', cargarRegistros);

    // Cargar registros al iniciar
    cargarRegistros();

    // Función para mostrar resultados
    function mostrarResultado(elemento, tipo, mensaje) {
        elemento.innerHTML = mensaje;
        elemento.className = 'resultado ' + tipo;
        
        // Ocultar después de 5 segundos
        setTimeout(() => {
            elemento.style.display = 'none';
        }, 5000);
    }

    // Función para cargar lista de registros
    async function cargarRegistros() {
        const lista = document.getElementById('listaRegistros');
        const totalSpan = document.getElementById('totalRegistros');
        
        lista.innerHTML = '<p class="loading"><i class="fas fa-spinner fa-spin"></i> Cargando registros...</p>';
        
        try {
            const formData = new FormData();
            formData.append('action', 'list');
            
            const response = await fetch(API_BASE, {
                method: 'POST',
                body: formData
            });
            
            const data = await response.json();
            
            if (data.success) {
                const registros = data.data;
                
                if (registros.length === 0) {
                    lista.innerHTML = '<p class="loading">No hay registros todavía. ¡Sé el primero!</p>';
                    totalSpan.textContent = '0 registros';
                    return;
                }
                
                let html = '';
                registros.forEach(registro => {
                    html += `
                    <div class="registro-item">
                        <div class="registro-info">
                            <span class="folio">${registro.folio}</span>
                            <span class="nombre">${registro.nombre}</span>
                            <span class="telefono">📱 ${registro.telefono}</span>
                            ${registro.email ? `<span class="email">📧 ${registro.email}</span>` : ''}
                        </div>
                        <div class="fecha">${registro.fecha_registro}</div>
                    </div>
                    `;
                });
                
                lista.innerHTML = html;
                totalSpan.textContent = `${registros.length} registros`;
            } else {
                lista.innerHTML = `<p class="loading">❌ Error al cargar registros</p>`;
            }
        } catch (error) {
            lista.innerHTML = '<p class="loading">❌ Error de conexión</p>';
        }
    }
});