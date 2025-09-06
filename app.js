// ===== VARIABLES GLOBALES =====
let favorites = JSON.parse(localStorage.getItem('favorites')) || [];
let searchIndex = [];

// ===== INICIALIZACIÓN =====
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    buildSearchIndex();
    updateFavoritesCount();
    setupEventListeners();
});

// ===== FUNCIONES DE INICIALIZACIÓN =====
function initializeApp() {
    // Mostrar sección de inicio por defecto
    showSection('inicio');
    
    // Marcar enlace activo
    const homeLink = document.querySelector('a[href="#inicio"]');
    if (homeLink) homeLink.classList.add('active');
}

function setupEventListeners() {
    // Navigation
    setupNavigation();
    
    // Búsqueda
    setupSearch();
    
    // Favoritos
    setupFavorites();
    
    // Herramientas
    setupTools();
    
    // Responsive menu
    setupResponsiveMenu();
    
    // Quick links
    setupQuickLinks();
}

// ===== NAVEGACIÓN =====
function setupNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            
            const targetId = this.getAttribute('href').substring(1);
            showSection(targetId);
            
            // Actualizar estado activo
            navLinks.forEach(l => l.classList.remove('active'));
            this.classList.add('active');
            
            // Cerrar menú móvil si está abierto
            const navMenu = document.getElementById('navMenu');
            navMenu.classList.remove('active');
        });
    });
}

function showSection(sectionId) {
    // Ocultar todas las secciones
    const sections = document.querySelectorAll('.content-section');
    sections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Mostrar sección seleccionada
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        
        // Scroll suave al inicio de la sección
        targetSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
}

function setupResponsiveMenu() {
    const menuToggle = document.getElementById('menuToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (menuToggle && navMenu) {
        menuToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }
}

function setupQuickLinks() {
    const quickLinks = document.querySelectorAll('.quick-link');
    
    quickLinks.forEach(link => {
        link.addEventListener('click', function() {
            const target = this.dataset.target;
            if (target) {
                showSection(target);
                
                // Actualizar navegación
                const navLink = document.querySelector(`a[href="#${target}"]`);
                if (navLink) {
                    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
                    navLink.classList.add('active');
                }
            }
        });
    });
}

// ===== BÚSQUEDA =====
function setupSearch() {
    const searchBtn = document.getElementById('searchBtn');
    const searchInput = document.getElementById('searchInput');
    const searchModal = document.getElementById('searchModal');
    const closeSearch = document.getElementById('closeSearch');
    
    if (searchBtn) {
        searchBtn.addEventListener('click', performSearch);
    }
    
    if (searchInput) {
        searchInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                performSearch();
            }
        });
    }
    
    if (closeSearch) {
        closeSearch.addEventListener('click', function() {
            searchModal.classList.remove('active');
        });
    }
    
    // Cerrar modal al hacer clic fuera
    if (searchModal) {
        searchModal.addEventListener('click', function(e) {
            if (e.target === searchModal) {
                searchModal.classList.remove('active');
            }
        });
    }
}

function buildSearchIndex() {
    searchIndex = [];
    const sections = document.querySelectorAll('.content-section');
    
    sections.forEach(section => {
        const sectionId = section.id;
        const sectionTitle = section.querySelector('h2')?.textContent || '';
        
        // Indexar subtemas
        const subtopics = section.querySelectorAll('.subtopic');
        subtopics.forEach(subtopic => {
            const subtopicTitle = subtopic.querySelector('h3')?.textContent || '';
            const content = subtopic.textContent.toLowerCase();
            
            searchIndex.push({
                id: sectionId,
                title: sectionTitle,
                subtitle: subtopicTitle,
                content: content,
                element: subtopic
            });
        });
    });
}

function performSearch() {
    const searchInput = document.getElementById('searchInput');
    const searchModal = document.getElementById('searchModal');
    const searchResults = document.getElementById('searchResults');
    
    const query = searchInput.value.trim().toLowerCase();
    
    if (!query) {
        alert('Por favor ingresa un término de búsqueda');
        return;
    }
    
    const results = searchIndex.filter(item => 
        item.content.includes(query) || 
        item.title.toLowerCase().includes(query) ||
        item.subtitle.toLowerCase().includes(query)
    );
    
    displaySearchResults(results, query);
    searchModal.classList.add('active');
}

function displaySearchResults(results, query) {
    const searchResults = document.getElementById('searchResults');
    
    if (results.length === 0) {
        searchResults.innerHTML = `
            <div class="no-results">
                <p>No se encontraron resultados para "${query}"</p>
                <p>Intenta con otros términos de búsqueda.</p>
            </div>
        `;
        return;
    }
    
    const resultsHTML = results.map(result => `
        <div class="search-result" onclick="goToSection('${result.id}')">
            <h4>${result.title}</h4>
            <h5>${result.subtitle}</h5>
            <p>${getPreview(result.content, query)}</p>
        </div>
    `).join('');
    
    searchResults.innerHTML = `
        <p class="results-count">Se encontraron ${results.length} resultado(s) para "${query}":</p>
        ${resultsHTML}
    `;
}

function getPreview(content, query) {
    const index = content.toLowerCase().indexOf(query.toLowerCase());
    if (index === -1) return content.substring(0, 150) + '...';
    
    const start = Math.max(0, index - 75);
    const end = Math.min(content.length, index + query.length + 75);
    
    let preview = content.substring(start, end);
    if (start > 0) preview = '...' + preview;
    if (end < content.length) preview = preview + '...';
    
    // Resaltar término de búsqueda
    const regex = new RegExp(`(${query})`, 'gi');
    preview = preview.replace(regex, '<mark>$1</mark>');
    
    return preview;
}

function goToSection(sectionId) {
    // Cerrar modal de búsqueda
    const searchModal = document.getElementById('searchModal');
    searchModal.classList.remove('active');
    
    // Ir a la sección
    showSection(sectionId);
    
    // Actualizar navegación
    const navLink = document.querySelector(`a[href="#${sectionId}"]`);
    if (navLink) {
        document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
        navLink.classList.add('active');
    }
}

// ===== FAVORITOS =====
function setupFavorites() {
    const favoriteBtns = document.querySelectorAll('.favorite-btn');
    const favoritesBtn = document.getElementById('favoritesBtn');
    const favoritesModal = document.getElementById('favoritesModal');
    const closeFavorites = document.getElementById('closeFavorites');
    
    // Configurar botones de favoritos
    favoriteBtns.forEach(btn => {
        const topic = btn.dataset.topic;
        
        // Verificar si ya está en favoritos
        if (favorites.includes(topic)) {
            btn.classList.add('active');
            btn.innerHTML = '<i class="fas fa-star"></i>';
        }
        
        btn.addEventListener('click', function() {
            toggleFavorite(topic, this);
        });
    });
    
    // Modal de favoritos
    if (favoritesBtn) {
        favoritesBtn.addEventListener('click', function() {
            displayFavorites();
            favoritesModal.classList.add('active');
        });
    }
    
    if (closeFavorites) {
        closeFavorites.addEventListener('click', function() {
            favoritesModal.classList.remove('active');
        });
    }
    
    // Cerrar modal al hacer clic fuera
    if (favoritesModal) {
        favoritesModal.addEventListener('click', function(e) {
            if (e.target === favoritesModal) {
                favoritesModal.classList.remove('active');
            }
        });
    }
}

function toggleFavorite(topic, button) {
    const index = favorites.indexOf(topic);
    
    if (index === -1) {
        // Agregar a favoritos
        favorites.push(topic);
        button.classList.add('active');
        button.innerHTML = '<i class="fas fa-star"></i>';
        showNotification('Agregado a favoritos', 'success');
    } else {
        // Remover de favoritos
        favorites.splice(index, 1);
        button.classList.remove('active');
        button.innerHTML = '<i class="far fa-star"></i>';
        showNotification('Removido de favoritos', 'info');
    }
    
    // Guardar en localStorage
    localStorage.setItem('favorites', JSON.stringify(favorites));
    updateFavoritesCount();
}

function updateFavoritesCount() {
    const favoritesCount = document.getElementById('favoritesCount');
    if (favoritesCount) {
        favoritesCount.textContent = favorites.length;
    }
}

function displayFavorites() {
    const favoritesList = document.getElementById('favoritesList');
    
    if (favorites.length === 0) {
        favoritesList.innerHTML = `
            <div class="no-favorites">
                <p>No tienes temas favoritos aún.</p>
                <p>Haz clic en la estrella de cualquier tema para agregarlo a favoritos.</p>
            </div>
        `;
        return;
    }
    
    const favoritesHTML = favorites.map(topic => {
        const section = document.getElementById(topic);
        const title = section?.querySelector('h2')?.textContent || topic;
        
        return `
            <div class="favorite-item" onclick="goToFavorite('${topic}')">
                <div class="favorite-info">
                    <h4>${title}</h4>
                    <p>Tema de Estructuras Discretas</p>
                </div>
                <button class="remove-favorite" onclick="removeFavorite('${topic}', event)">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
    }).join('');
    
    favoritesList.innerHTML = favoritesHTML;
}

function goToFavorite(topic) {
    // Cerrar modal de favoritos
    const favoritesModal = document.getElementById('favoritesModal');
    favoritesModal.classList.remove('active');
    
    // Ir al tema
    goToSection(topic);
}

function removeFavorite(topic, event) {
    event.stopPropagation();
    
    const index = favorites.indexOf(topic);
    if (index !== -1) {
        favorites.splice(index, 1);
        localStorage.setItem('favorites', JSON.stringify(favorites));
        
        // Actualizar UI
        updateFavoritesCount();
        displayFavorites();
        
        // Actualizar botón de favorito
        const favoriteBtn = document.querySelector(`[data-topic="${topic}"]`);
        if (favoriteBtn) {
            favoriteBtn.classList.remove('active');
            favoriteBtn.innerHTML = '<i class="far fa-star"></i>';
        }
        
        showNotification('Removido de favoritos', 'info');
    }
}

// ===== HERRAMIENTAS INTERACTIVAS =====
function setupTools() {
    // Las funciones de herramientas se definen globalmente para poder ser llamadas desde onclick
    window.generateTruthTable = generateTruthTable;
    window.calculateSets = calculateSets;
    window.drawGraph = drawGraph;
    window.analyzeComplexity = analyzeComplexity;
    window.evaluateBoolean = evaluateBoolean;
    window.calculateCombinatorics = calculateCombinatorics;
}

// ===== GENERADOR DE TABLAS DE VERDAD =====
function generateTruthTable() {
    const input = document.getElementById('propositionInput').value.trim();
    const output = document.getElementById('truthTableOutput');
    
    if (!input) {
        output.innerHTML = '<p class="error">Por favor ingresa una proposición.</p>';
        output.className = 'output-area error';
        return;
    }
    
    try {
        // Parsear variables
        const variables = extractVariables(input);
        const numRows = Math.pow(2, variables.length);
        
        // Crear tabla
        let tableHTML = `
            <table class="truth-table">
                <thead>
                    <tr>
                        ${variables.map(v => `<th>${v}</th>`).join('')}
                        <th>${input}</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        // Generar filas
        for (let i = 0; i < numRows; i++) {
            const values = {};
            let rowHTML = '<tr>';
            
            // Asignar valores a variables
            for (let j = 0; j < variables.length; j++) {
                const value = Boolean((i >> (variables.length - 1 - j)) & 1);
                values[variables[j]] = value;
                rowHTML += `<td>${value ? 'V' : 'F'}</td>`;
            }
            
            // Evaluar expresión
            const result = evaluateExpression(input, values);
            rowHTML += `<td>${result ? 'V' : 'F'}</td>`;
            rowHTML += '</tr>';
            
            tableHTML += rowHTML;
        }
        
        tableHTML += '</tbody></table>';
        output.innerHTML = tableHTML;
        output.className = 'output-area success';
        
    } catch (error) {
        output.innerHTML = `<p class="error">Error al generar la tabla: ${error.message}</p>`;
        output.className = 'output-area error';
    }
}

function extractVariables(expression) {
    const matches = expression.match(/[a-zA-Z]/g);
    if (!matches) return [];
    
    const variables = [...new Set(matches)].sort();
    return variables;
}

function evaluateExpression(expression, values) {
    // Reemplazar operadores lógicos
    let expr = expression.toLowerCase()
        .replace(/\band\b/g, '&&')
        .replace(/\bor\b/g, '||')
        .replace(/\bnot\b/g, '!')
        .replace(/∧/g, '&&')
        .replace(/∨/g, '||')
        .replace(/¬/g, '!');
    
    // Reemplazar variables con valores
    for (const [variable, value] of Object.entries(values)) {
        const regex = new RegExp(`\\b${variable}\\b`, 'g');
        expr = expr.replace(regex, value);
    }
    
    // Evaluar expresión (simplificado)
    try {
        return eval(expr);
    } catch (error) {
        throw new Error('Expresión inválida');
    }
}

// ===== CALCULADORA DE CONJUNTOS =====
function calculateSets() {
    const setAInput = document.getElementById('setA').value.trim();
    const setBInput = document.getElementById('setB').value.trim();
    const operation = document.getElementById('setOperation').value;
    const output = document.getElementById('setOutput');
    
    try {
        const setA = parseSet(setAInput);
        const setB = parseSet(setBInput);
        
        let result;
        let operationName;
        
        switch (operation) {
            case 'union':
                result = union(setA, setB);
                operationName = 'A ∪ B';
                break;
            case 'intersection':
                result = intersection(setA, setB);
                operationName = 'A ∩ B';
                break;
            case 'difference':
                result = difference(setA, setB);
                operationName = 'A - B';
                break;
            case 'symmetric':
                result = symmetricDifference(setA, setB);
                operationName = 'A ⊕ B';
                break;
            default:
                throw new Error('Operación no válida');
        }
        
        output.innerHTML = `
            <strong>Resultado:</strong><br>
            A = {${Array.from(setA).join(', ')}}<br>
            B = {${Array.from(setB).join(', ')}}<br>
            ${operationName} = {${Array.from(result).join(', ')}}
        `;
        output.className = 'output-area success';
        
    } catch (error) {
        output.innerHTML = `<p class="error">Error: ${error.message}</p>`;
        output.className = 'output-area error';
    }
}

function parseSet(input) {
    if (!input) return new Set();
    
    // Remover llaves y espacios
    const cleanInput = input.replace(/[{}]/g, '').trim();
    if (!cleanInput) return new Set();
    
    // Dividir por comas y limpiar elementos
    const elements = cleanInput.split(',').map(elem => {
        const trimmed = elem.trim();
        // Intentar convertir a número si es posible
        const num = Number(trimmed);
        return isNaN(num) ? trimmed : num;
    });
    
    return new Set(elements);
}

function union(setA, setB) {
    return new Set([...setA, ...setB]);
}

function intersection(setA, setB) {
    return new Set([...setA].filter(x => setB.has(x)));
}

function difference(setA, setB) {
    return new Set([...setA].filter(x => !setB.has(x)));
}

function symmetricDifference(setA, setB) {
    const unionSet = union(setA, setB);
    const intersectionSet = intersection(setA, setB);
    return new Set([...unionSet].filter(x => !intersectionSet.has(x)));
}

// ===== VISUALIZADOR DE GRÁFICAS =====
function drawGraph() {
    const input = document.getElementById('graphInput').value.trim();
    const canvas = document.getElementById('graphCanvas');
    const info = document.getElementById('graphInfo');
    const ctx = canvas.getContext('2d');
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    if (!input) {
        info.innerHTML = '<p class="error">Por favor ingresa las aristas de la gráfica.</p>';
        return;
    }
    
    try {
        const edges = parseEdges(input);
        const vertices = getVerticesFromEdges(edges);
        
        // Posicionar vértices en círculo
        const positions = positionVertices(vertices, canvas.width, canvas.height);
        
        // Dibujar aristas
        ctx.strokeStyle = '#003366';
        ctx.lineWidth = 2;
        edges.forEach(edge => {
            const [v1, v2] = edge;
            const pos1 = positions[v1];
            const pos2 = positions[v2];
            
            ctx.beginPath();
            ctx.moveTo(pos1.x, pos1.y);
            ctx.lineTo(pos2.x, pos2.y);
            ctx.stroke();
        });
        
        // Dibujar vértices
        ctx.fillStyle = '#FFD700';
        ctx.strokeStyle = '#003366';
        ctx.lineWidth = 3;
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        Object.entries(positions).forEach(([vertex, pos]) => {
            // Círculo del vértice
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 20, 0, 2 * Math.PI);
            ctx.fill();
            ctx.stroke();
            
            // Etiqueta del vértice
            ctx.fillStyle = '#003366';
            ctx.fillText(vertex, pos.x, pos.y);
            ctx.fillStyle = '#FFD700';
        });
        
        // Mostrar información de la gráfica
        const numVertices = vertices.length;
        const numEdges = edges.length;
        const degrees = calculateDegrees(vertices, edges);
        
        info.innerHTML = `
            <strong>Información de la Gráfica:</strong><br>
            Vértices: ${numVertices}<br>
            Aristas: ${numEdges}<br>
            Grados: ${Object.entries(degrees).map(([v, d]) => `${v}(${d})`).join(', ')}
        `;
        info.className = 'output-area success';
        
    } catch (error) {
        info.innerHTML = `<p class="error">Error: ${error.message}</p>`;
        info.className = 'output-area error';
    }
}

function parseEdges(input) {
    const edgeStrings = input.split(',').map(s => s.trim());
    const edges = [];
    
    edgeStrings.forEach(edgeStr => {
        const parts = edgeStr.split('-').map(s => s.trim());
        if (parts.length !== 2) {
            throw new Error(`Formato de arista inválido: ${edgeStr}`);
        }
        edges.push(parts);
    });
    
    return edges;
}

function getVerticesFromEdges(edges) {
    const vertexSet = new Set();
    edges.forEach(edge => {
        vertexSet.add(edge[0]);
        vertexSet.add(edge[1]);
    });
    return Array.from(vertexSet).sort();
}

function positionVertices(vertices, width, height) {
    const positions = {};
    const centerX = width / 2;
    const centerY = height / 2;
    const radius = Math.min(width, height) * 0.35;
    const angleStep = (2 * Math.PI) / vertices.length;
    
    vertices.forEach((vertex, index) => {
        const angle = index * angleStep;
        positions[vertex] = {
            x: centerX + radius * Math.cos(angle),
            y: centerY + radius * Math.sin(angle)
        };
    });
    
    return positions;
}

function calculateDegrees(vertices, edges) {
    const degrees = {};
    vertices.forEach(v => degrees[v] = 0);
    
    edges.forEach(edge => {
        degrees[edge[0]]++;
        degrees[edge[1]]++;
    });
    
    return degrees;
}

// ===== ANALIZADOR DE COMPLEJIDAD =====
function analyzeComplexity() {
    const algorithmType = document.getElementById('algorithmType').value;
    const inputSize = parseInt(document.getElementById('inputSize').value);
    const canvas = document.getElementById('complexityChart');
    const output = document.getElementById('complexityOutput');
    const ctx = canvas.getContext('2d');
    
    // Limpiar canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    try {
        const complexityData = generateComplexityData(algorithmType, inputSize);
        drawComplexityChart(ctx, complexityData, canvas.width, canvas.height);
        
        const timeEstimate = calculateTimeEstimate(algorithmType, inputSize);
        
        output.innerHTML = `
            <strong>Análisis de Complejidad:</strong><br>
            Algoritmo: ${getAlgorithmName(algorithmType)}<br>
            Tamaño de entrada: ${inputSize}<br>
            Operaciones estimadas: ${complexityData[complexityData.length - 1].y.toLocaleString()}<br>
            Tiempo estimado: ${timeEstimate}
        `;
        output.className = 'output-area success';
        
    } catch (error) {
        output.innerHTML = `<p class="error">Error: ${error.message}</p>`;
        output.className = 'output-area error';
    }
}

function generateComplexityData(type, maxN) {
    const data = [];
    const step = Math.max(1, Math.floor(maxN / 50));
    
    for (let n = 1; n <= maxN; n += step) {
        let operations;
        
        switch (type) {
            case 'constant':
                operations = 1;
                break;
            case 'logarithmic':
                operations = Math.log2(n);
                break;
            case 'linear':
                operations = n;
                break;
            case 'linearithmic':
                operations = n * Math.log2(n);
                break;
            case 'quadratic':
                operations = n * n;
                break;
            case 'exponential':
                operations = Math.min(Math.pow(2, n), 1e12); // Limitar para evitar overflow
                break;
            default:
                operations = n;
        }
        
        data.push({ x: n, y: operations });
    }
    
    return data;
}

function drawComplexityChart(ctx, data, width, height) {
    const margin = 40;
    const chartWidth = width - 2 * margin;
    const chartHeight = height - 2 * margin;
    
    // Encontrar rangos
    const maxX = Math.max(...data.map(d => d.x));
    const maxY = Math.max(...data.map(d => d.y));
    
    // Dibujar ejes
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(margin, height - margin);
    ctx.lineTo(width - margin, height - margin); // X axis
    ctx.moveTo(margin, height - margin);
    ctx.lineTo(margin, margin); // Y axis
    ctx.stroke();
    
    // Etiquetas de ejes
    ctx.fillStyle = '#333';
    ctx.font = '12px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Tamaño de entrada (n)', width / 2, height - 10);
    
    ctx.save();
    ctx.translate(15, height / 2);
    ctx.rotate(-Math.PI / 2);
    ctx.fillText('Operaciones', 0, 0);
    ctx.restore();
    
    // Dibujar línea de datos
    ctx.strokeStyle = '#003366';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    data.forEach((point, index) => {
        const x = margin + (point.x / maxX) * chartWidth;
        const y = height - margin - (point.y / maxY) * chartHeight;
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
    });
    
    ctx.stroke();
    
    // Puntos de datos
    ctx.fillStyle = '#FFD700';
    data.forEach(point => {
        const x = margin + (point.x / maxX) * chartWidth;
        const y = height - margin - (point.y / maxY) * chartHeight;
        
        ctx.beginPath();
        ctx.arc(x, y, 3, 0, 2 * Math.PI);
        ctx.fill();
    });
}

function getAlgorithmName(type) {
    const names = {
        'constant': 'O(1) - Tiempo Constante',
        'logarithmic': 'O(log n) - Tiempo Logarítmico',
        'linear': 'O(n) - Tiempo Lineal',
        'linearithmic': 'O(n log n) - Tiempo Lineal-logarítmico',
        'quadratic': 'O(n²) - Tiempo Cuadrático',
        'exponential': 'O(2ⁿ) - Tiempo Exponencial'
    };
    return names[type] || type;
}

function calculateTimeEstimate(type, n) {
    // Estimaciones muy aproximadas asumiendo 1 operación = 1 nanosegundo
    let operations;
    
    switch (type) {
        case 'constant':
            operations = 1;
            break;
        case 'logarithmic':
            operations = Math.log2(n);
            break;
        case 'linear':
            operations = n;
            break;
        case 'linearithmic':
            operations = n * Math.log2(n);
            break;
        case 'quadratic':
            operations = n * n;
            break;
        case 'exponential':
            operations = Math.pow(2, Math.min(n, 50)); // Limitar para evitar números absurdos
            break;
        default:
            operations = n;
    }
    
    // Convertir nanosegundos a unidades legibles
    if (operations < 1000) return `${Math.round(operations)} ns`;
    if (operations < 1000000) return `${Math.round(operations / 1000)} μs`;
    if (operations < 1000000000) return `${Math.round(operations / 1000000)} ms`;
    if (operations < 1000000000000) return `${Math.round(operations / 1000000000)} s`;
    return `${Math.round(operations / 60000000000)} min`;
}

// ===== SIMULADOR DE ÁLGEBRA BOOLEANA =====
function evaluateBoolean() {
    const expression = document.getElementById('booleanExpression').value.trim();
    const output = document.getElementById('booleanOutput');
    
    if (!expression) {
        output.innerHTML = '<p class="error">Por favor ingresa una expresión booleana.</p>';
        output.className = 'output-area error';
        return;
    }
    
    try {
        // Obtener valores de variables
        const values = {
            A: document.getElementById('varA').checked,
            B: document.getElementById('varB').checked,
            C: document.getElementById('varC').checked,
            D: document.getElementById('varD').checked
        };
        
        // Evaluar expresión
        const result = evaluateBooleanExpression(expression, values);
        
        // Mostrar resultado
        const variableStates = Object.entries(values)
            .filter(([, value]) => value)
            .map(([variable, ]) => variable)
            .join(', ') || 'Ninguna';
        
        output.innerHTML = `
            <strong>Resultado:</strong><br>
            Expresión: ${expression}<br>
            Variables activas: ${variableStates}<br>
            Resultado: ${result ? 'VERDADERO (1)' : 'FALSO (0)'}
        `;
        output.className = 'output-area success';
        
    } catch (error) {
        output.innerHTML = `<p class="error">Error: ${error.message}</p>`;
        output.className = 'output-area error';
    }
}

function evaluateBooleanExpression(expression, values) {
    // Normalizar expresión
    let expr = expression.toUpperCase()
        .replace(/\bAND\b/g, '&&')
        .replace(/\bOR\b/g, '||')
        .replace(/\bNOT\b/g, '!')
        .replace(/∧/g, '&&')
        .replace(/∨/g, '||')
        .replace(/¬/g, '!')
        .replace(/'/g, '!'); // A' -> !A
    
    // Reemplazar variables con valores
    for (const [variable, value] of Object.entries(values)) {
        const regex = new RegExp(`\\b${variable}\\b`, 'g');
        expr = expr.replace(regex, value);
    }
    
    // Evaluar expresión
    try {
        return eval(expr);
    } catch (error) {
        throw new Error('Expresión booleana inválida');
    }
}

// ===== CALCULADORA COMBINATORIA =====
function calculateCombinatorics() {
    const n = parseInt(document.getElementById('combN').value);
    const r = parseInt(document.getElementById('combR').value);
    const output = document.getElementById('combinatoricsOutput');
    
    if (isNaN(n) || isNaN(r) || n < 0 || r < 0) {
        output.innerHTML = '<p class="error">Por favor ingresa números válidos no negativos.</p>';
        output.className = 'output-area error';
        return;
    }
    
    if (r > n) {
        output.innerHTML = '<p class="error">r no puede ser mayor que n.</p>';
        output.className = 'output-area error';
        return;
    }
    
    try {
        const factorial_n = factorial(n);
        const factorial_r = factorial(r);
        const factorial_n_minus_r = factorial(n - r);
        
        const permutations = factorial_n / factorial_n_minus_r;
        const combinations = factorial_n / (factorial_r * factorial_n_minus_r);
        
        output.innerHTML = `
            <strong>Resultados Combinatorios:</strong><br>
            n = ${n}, r = ${r}<br><br>
            <strong>Permutaciones P(n,r):</strong><br>
            P(${n},${r}) = ${n}! / (${n}-${r})! = ${permutations.toLocaleString()}<br><br>
            <strong>Combinaciones C(n,r):</strong><br>
            C(${n},${r}) = ${n}! / (${r}! × (${n}-${r})!) = ${combinations.toLocaleString()}<br><br>
            <strong>Factoriales:</strong><br>
            ${n}! = ${factorial_n.toLocaleString()}<br>
            ${r}! = ${factorial_r.toLocaleString()}<br>
            (${n}-${r})! = ${factorial_n_minus_r.toLocaleString()}
        `;
        output.className = 'output-area success';
        
    } catch (error) {
        output.innerHTML = `<p class="error">Error: ${error.message}</p>`;
        output.className = 'output-area error';
    }
}

function factorial(n) {
    if (n > 170) throw new Error('Número demasiado grande para calcular factorial');
    if (n < 0) throw new Error('No se puede calcular factorial de número negativo');
    if (n === 0 || n === 1) return 1;
    
    let result = 1;
    for (let i = 2; i <= n; i++) {
        result *= i;
    }
    return result;
}

// ===== UTILIDADES =====
function showNotification(message, type = 'info') {
    // Crear elemento de notificación
    const notification = document.createElement('div');
    notification.className = `notification ${type}`;
    notification.innerHTML = `
        <span>${message}</span>
        <button onclick="this.parentElement.remove()">×</button>
    `;
    
    // Estilos dinámicos
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : type === 'error' ? '#dc3545' : '#17a2b8'};
        color: white;
        padding: 12px 20px;
        border-radius: 8px;
        box-shadow: 0 4px 8px rgba(0,0,0,0.2);
        z-index: 3000;
        display: flex;
        align-items: center;
        gap: 10px;
        animation: slideIn 0.3s ease;
        max-width: 300px;
    `;
    
    // Agregar al DOM
    document.body.appendChild(notification);
    
    // Auto-remover después de 3 segundos
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}

// Agregar estilos de animación
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .notification button {
        background: none;
        border: none;
        color: white;
        font-size: 18px;
        cursor: pointer;
        padding: 0;
        width: 20px;
        height: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
    }
    
    .search-result {
        background: white;
        padding: 1rem;
        border-radius: 8px;
        margin-bottom: 1rem;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .search-result:hover {
        box-shadow: 0 4px 8px rgba(0,0,0,0.15);
        transform: translateY(-2px);
    }
    
    .search-result h4 {
        color: #003366;
        margin-bottom: 0.5rem;
    }
    
    .search-result h5 {
        color: #0066CC;
        margin-bottom: 0.5rem;
        font-size: 1rem;
    }
    
    .search-result p {
        color: #666;
        line-height: 1.6;
    }
    
    .search-result mark {
        background: #FFD700;
        padding: 2px 4px;
        border-radius: 3px;
    }
    
    .results-count {
        font-weight: bold;
        color: #003366;
        margin-bottom: 1rem;
        padding-bottom: 0.5rem;
        border-bottom: 2px solid #E6F3FF;
    }
    
    .no-results {
        text-align: center;
        padding: 2rem;
        color: #666;
    }
    
    .favorite-item {
        display: flex;
        align-items: center;
        justify-content: space-between;
        background: white;
        padding: 1rem;
        border-radius: 8px;
        margin-bottom: 1rem;
        box-shadow: 0 2px 4px rgba(0,0,0,0.1);
        cursor: pointer;
        transition: all 0.3s ease;
    }
    
    .favorite-item:hover {
        box-shadow: 0 4px 8px rgba(0,0,0,0.15);
        transform: translateY(-2px);
    }
    
    .favorite-info h4 {
        color: #003366;
        margin-bottom: 0.25rem;
    }
    
    .favorite-info p {
        color: #666;
        font-size: 0.9rem;
    }
    
    .remove-favorite {
        background: #dc3545;
        color: white;
        border: none;
        width: 30px;
        height: 30px;
        border-radius: 50%;
        cursor: pointer;
        display: flex;
        align-items: center;
        justify-content: center;
        transition: all 0.3s ease;
    }
    
    .remove-favorite:hover {
        background: #c82333;
        transform: scale(1.1);
    }
    
    .no-favorites {
        text-align: center;
        padding: 2rem;
        color: #666;
    }
`;
document.head.appendChild(style);