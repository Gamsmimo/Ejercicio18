// Variables globales
let currentLanguage = '';
let currentRepositories = [];
let languageColors = {
    'JavaScript': '#f1e05a',
    'Python': '#3572A5',
    'Java': '#b07219',
    'TypeScript': '#3178c6',
    'C++': '#f34b7d',
    'C#': '#178600',
    'PHP': '#4F5D95',
    'Ruby': '#701516',
    'Go': '#00ADD8',
    'Rust': '#dea584',
    'Swift': '#ffac45',
    'Kotlin': '#A97BFF'
};

// Elementos del DOM
const languageSelect = document.getElementById('language-select');
const searchBtn = document.getElementById('search-btn');
const refreshBtn = document.getElementById('refresh-btn');
const retryBtn = document.getElementById('retry-btn');

// Estados de la UI
const emptyState = document.getElementById('empty-state');
const loadingState = document.getElementById('loading-state');
const errorState = document.getElementById('error-state');
const resultState = document.getElementById('result-state');

// Elementos del resultado
const repoName = document.getElementById('repo-name');
const repoDescription = document.getElementById('repo-description');
const repoLanguage = document.getElementById('repo-language');
const repoStars = document.getElementById('repo-stars');
const repoForks = document.getElementById('repo-forks');
const repoIssues = document.getElementById('repo-issues');
const repoUpdated = document.getElementById('repo-updated');
const repoLink = document.getElementById('repo-link');
const languageColor = document.getElementById('language-color');
const errorMessage = document.getElementById('error-message');

// Lenguajes de programación populares
const programmingLanguages = [
    'JavaScript', 'Python', 'Java', 'TypeScript', 'C++', 'C#', 'PHP',
    'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin', 'R', 'Scala', 'Dart',
    'Elixir', 'Clojure', 'Haskell', 'Perl', 'Lua'
];

// Inicializar la aplicación
function initApp() {
    // Llenar el select con los lenguajes
    populateLanguageSelect();
    
    // Configurar event listeners
    setupEventListeners();
    
    // Mostrar estado inicial
    showState('empty');
}

// Llenar el select con lenguajes
function populateLanguageSelect() {
    programmingLanguages.forEach(lang => {
        const option = document.createElement('option');
        option.value = lang;
        option.textContent = lang;
        languageSelect.appendChild(option);
    });
}

// Configurar event listeners
function setupEventListeners() {
    // Cambio en la selección de lenguaje
    languageSelect.addEventListener('change', function() {
        currentLanguage = this.value;
        searchBtn.disabled = !currentLanguage;
    });
    
    // Botón de búsqueda
    searchBtn.addEventListener('click', fetchRandomRepository);
    
    // Botón de actualización
    refreshBtn.addEventListener('click', fetchRandomRepository);
    
    // Botón de reintentar
    retryBtn.addEventListener('click', fetchRandomRepository);
}

// Mostrar un estado específico de la UI
function showState(state) {
    // Ocultar todos los estados primero
    emptyState.classList.add('hidden');
    loadingState.classList.add('hidden');
    errorState.classList.add('hidden');
    resultState.classList.add('hidden');
    refreshBtn.disabled = true;
    
    // Mostrar el estado solicitado
    switch(state) {
        case 'empty':
            emptyState.classList.remove('hidden');
            break;
        case 'loading':
            loadingState.classList.remove('hidden');
            break;
        case 'error':
            errorState.classList.remove('hidden');
            break;
        case 'result':
            resultState.classList.remove('hidden');
            refreshBtn.disabled = !currentLanguage;
            break;
    }
}

// Obtener un repositorio aleatorio
async function fetchRandomRepository() {
    if (!currentLanguage) return;
    
    // Mostrar estado de carga
    showState('loading');
    
    try {
        // Construir la URL de la API de GitHub
        const query = `language:${encodeURIComponent(currentLanguage)}`;
        const url = `https://api.github.com/search/repositories?q=${query}&sort=stars&order=desc&per_page=100`;
        
        // Hacer la petición a la API
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.items && data.items.length > 0) {
            // Guardar los repositorios para selección aleatoria
            currentRepositories = data.items;
            
            // Seleccionar un repositorio aleatorio
            const randomIndex = Math.floor(Math.random() * Math.min(data.items.length, 100));
            const repo = data.items[randomIndex];
            
            // Actualizar la UI con el repositorio
            updateRepositoryUI(repo);
            
            // Mostrar estado de resultado
            showState('result');
        } else {
            throw new Error('No se encontraron repositorios para este lenguaje');
        }
    } catch (error) {
        console.error('Error fetching repositories:', error);
        errorMessage.textContent = `Error: ${error.message}. Por favor, intenta de nuevo.`;
        showState('error');
    }
}

// Actualizar la UI con la información del repositorio
function updateRepositoryUI(repo) {
    // Información básica
    repoName.textContent = repo.name || 'Sin nombre';
    repoDescription.textContent = repo.description || 'Sin descripción disponible';
    repoLanguage.textContent = repo.language || 'Desconocido';
    
    // Estadísticas
    repoStars.textContent = formatNumber(repo.stargazers_count);
    repoForks.textContent = formatNumber(repo.forks_count);
    repoIssues.textContent = formatNumber(repo.open_issues_count);
    
    // Fecha de actualización
    const updatedDate = new Date(repo.updated_at);
    repoUpdated.textContent = updatedDate.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
    
    // Enlace al repositorio
    repoLink.href = repo.html_url;
    
    // Color del lenguaje
    const lang = repo.language || currentLanguage;
    languageColor.style.backgroundColor = languageColors[lang] || '#ccc';
    
    // Actualizar el color del lenguaje si no está en nuestro objeto
    if (!languageColors[lang] && lang !== 'Desconocido') {
        languageColors[lang] = getRandomColor();
        languageColor.style.backgroundColor = languageColors[lang];
    }
}

// Formatear números (miles, millones)
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'k';
    }
    return num.toString();
}

// Generar un color aleatorio para lenguajes no predefinidos
function getRandomColor() {
    const colors = [
        '#FF6B6B', '#4ECDC4', '#FFD166', '#06D6A0', '#118AB2',
        '#EF476F', '#073B4C', '#7209B7', '#3A86FF', '#FB5607'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
}

// Inicializar la aplicación cuando se carga la página
document.addEventListener('DOMContentLoaded', initApp);