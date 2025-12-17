// Datos iniciales
const datosIniciales = {
    nombre: "Rider",
    edad: 25,
    ciudad: "Bogotá",
    activo: true,
    address: {
        street: "Skiles Walks",
        suite: "Suite 351",
        city: "Roscoeview",
        zipcode: "33263",
        geo: {
            lat: "-31.8129",
            lng: "62.5342"
        }
    }
};

let cliente = JSON.parse(JSON.stringify(datosIniciales));
let servidor = JSON.parse(JSON.stringify(datosIniciales));

// Elementos
const pathSelect = document.getElementById('json-path');
const currentValue = document.getElementById('current-value');
const newValue = document.getElementById('new-value');
const newKey = document.getElementById('new-key');
const applyBtn = document.getElementById('apply-btn');
const sendBtn = document.getElementById('send-btn');
const receiveBtn = document.getElementById('receive-btn');
const clientBox = document.getElementById('client-box');
const serverBox = document.getElementById('server-box');

// Mostrar JSON
function mostrarJSON() {
    clientBox.textContent = JSON.stringify(cliente, null, 2);
    serverBox.textContent = JSON.stringify(servidor, null, 2);
    actualizarValorActual();
}

// Actualizar valor actual en input
function actualizarValorActual() {
    const path = pathSelect.value;
    const valor = obtenerValor(cliente, path);
    currentValue.value = JSON.stringify(valor);
}

// Obtener valor por ruta
function obtenerValor(obj, path) {
    const partes = path.split('.');
    let valor = obj;
    for (const parte of partes) {
        if (valor && typeof valor === 'object') {
            valor = valor[parte];
        } else {
            return undefined;
        }
    }
    return valor;
}

// Obtener objeto padre
function obtenerPadre(obj, path) {
    const partes = path.split('.');
    let padre = obj;
    
    for (let i = 0; i < partes.length - 1; i++) {
        padre = padre[partes[i]];
    }
    return {
        objeto: padre,
        clave: partes[partes.length - 1]
    };
}

// Convertir tipo de dato
function convertirTipo(valorStr) {
    if (valorStr === 'true') return true;
    if (valorStr === 'false') return false;
    if (valorStr === 'null') return null;
    if (valorStr === '') return '';
    if (!isNaN(valorStr) && valorStr !== '') return Number(valorStr);
    return valorStr;
}

// Aplicar cambios (EDITAR clave O valor)
function aplicarCambios() {
    const path = pathSelect.value;
    const nuevoValorStr = newValue.value.trim();
    const nuevaClave = newKey.value.trim();
    
    if (nuevoValorStr === '' && nuevaClave === '') {
        alert('Ingresa un nuevo valor O una nueva clave');
        return;
    }
    
    const { objeto: padre, clave: claveActual } = obtenerPadre(cliente, path);
    const valorActual = padre[claveActual];
    
    if (nuevaClave !== '' && nuevoValorStr !== '') {
        // CASO 1: Cambiar clave Y valor
        const nuevoValor = convertirTipo(nuevoValorStr);
        
        // Eliminar clave antigua y crear nueva
        delete padre[claveActual];
        padre[nuevaClave] = nuevoValor;
        
        alert(`Cambiado: "${claveActual}" → "${nuevaClave}" = ${JSON.stringify(nuevoValor)}`);
        
    } else if (nuevaClave !== '') {
        // CASO 2: Solo cambiar clave (mantener valor)
        padre[nuevaClave] = valorActual;
        delete padre[claveActual];
        
        alert(`Clave cambiada: "${claveActual}" → "${nuevaClave}"`);
        
    } else if (nuevoValorStr !== '') {
        // CASO 3: Solo cambiar valor
        const nuevoValor = convertirTipo(nuevoValorStr);
        padre[claveActual] = nuevoValor;
        
        alert(`Valor cambiado: "${claveActual}" = ${JSON.stringify(nuevoValor)}`);
    }
    
    // Limpiar y actualizar
    newValue.value = '';
    newKey.value = '';
    actualizarSelector();
    mostrarJSON();
}

// Actualizar selector de rutas
function actualizarSelector() {
    const rutas = obtenerRutas(cliente);
    const seleccionActual = pathSelect.value;
    const claveActual = seleccionActual.split('.').pop();
    
    pathSelect.innerHTML = '';
    rutas.forEach(ruta => {
        const option = document.createElement('option');
        option.value = ruta;
        option.textContent = ruta;
        pathSelect.appendChild(option);
    });
    
    // Si la clave anterior existe con nuevo nombre, seleccionarla
    const nuevaRuta = encontrarRutaPorClave(cliente, claveActual);
    if (nuevaRuta) {
        pathSelect.value = nuevaRuta;
    } else if (rutas.length > 0) {
        pathSelect.value = rutas[0];
    }
}

// Obtener todas las rutas
function obtenerRutas(obj, prefijo = '') {
    let rutas = [];
    for (const clave in obj) {
        const ruta = prefijo ? `${prefijo}.${clave}` : clave;
        rutas.push(ruta);
        if (typeof obj[clave] === 'object' && obj[clave] !== null) {
            rutas = rutas.concat(obtenerRutas(obj[clave], ruta));
        }
    }
    return rutas;
}

// Encontrar ruta por clave (para cuando cambia el nombre)
function encontrarRutaPorClave(obj, claveBuscada, prefijo = '') {
    for (const clave in obj) {
        const ruta = prefijo ? `${prefijo}.${clave}` : clave;
        if (clave === claveBuscada) return ruta;
        if (typeof obj[clave] === 'object' && obj[clave] !== null) {
            const encontrado = encontrarRutaPorClave(obj[clave], claveBuscada, ruta);
            if (encontrado) return encontrado;
        }
    }
    return null;
}

// Cliente → Servidor
function enviarAlServidor() {
    servidor = JSON.parse(JSON.stringify(cliente));
    mostrarJSON();
    alert(' Datos enviados: Cliente → Servidor');
}

// Servidor → Cliente
function recibirDelServidor() {
    cliente = JSON.parse(JSON.stringify(servidor));
    actualizarSelector();
    mostrarJSON();
    alert(' Datos recibidos: Servidor → Cliente');
}

// Eventos
applyBtn.addEventListener('click', aplicarCambios);
sendBtn.addEventListener('click', enviarAlServidor);
receiveBtn.addEventListener('click', recibirDelServidor);

newValue.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') aplicarCambios();
});

newKey.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') aplicarCambios();
});

pathSelect.addEventListener('change', actualizarValorActual);

// Inicializar
actualizarSelector();
mostrarJSON();