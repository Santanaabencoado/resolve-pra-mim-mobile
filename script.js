document.addEventListener('DOMContentLoaded', () => {
    const searchForm = document.getElementById('searchForm');
    const serviceForm = document.getElementById('serviceForm');
    const cityInput = document.getElementById('cityInput');
    const serviceInput = document.getElementById('serviceInput');
    const backToCityBtn = document.getElementById('backToCity');

    let selectedCity = '';
    let citySuggestions = [];
    let selectedSuggestionIndex = -1;

    // Criar container para sugestões
    const suggestionsContainer = document.createElement('div');
    suggestionsContainer.id = 'city-suggestions';
    suggestionsContainer.style.cssText = `
        position: absolute;
        top: 100%;
        left: 0;
        right: 0;
        background: white;
        border: 1px solid #ddd;
        border-top: none;
        border-radius: 0 0 8px 8px;
        max-height: 200px;
        overflow-y: auto;
        z-index: 1000;
        display: none;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
    `;
    
    // Adicionar container de sugestões ao formulário
    if (searchForm) {
        searchForm.style.position = 'relative';
        searchForm.appendChild(suggestionsContainer);
    }

    // Função para buscar cidades
    async function searchCities(query) {
        if (query.length < 2) {
            hideSuggestions();
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/cities?q=${encodeURIComponent(query)}`);
            const result = await response.json();
            
            if (result.success) {
                citySuggestions = result.data;
                showSuggestions();
            }
        } catch (error) {
            console.error('Erro ao buscar cidades:', error);
        }
    }

    // Função para mostrar sugestões
    function showSuggestions() {
        suggestionsContainer.innerHTML = '';
        
        if (citySuggestions.length === 0) {
            hideSuggestions();
            return;
        }

        citySuggestions.forEach((city, index) => {
            const suggestion = document.createElement('div');
            suggestion.style.cssText = `
                padding: 12px 16px;
                cursor: pointer;
                border-bottom: 1px solid #eee;
                display: flex;
                justify-content: space-between;
                align-items: center;
            `;
            
            suggestion.innerHTML = `
                <span>${city.name}</span>
                <small style="color: #666;">${city.state}</small>
            `;
            
            suggestion.addEventListener('click', () => {
                selectCity(city.name);
            });
            
            suggestion.addEventListener('mouseenter', () => {
                suggestion.style.backgroundColor = '#f5f5f5';
            });
            
            suggestion.addEventListener('mouseleave', () => {
                suggestion.style.backgroundColor = 'white';
            });
            
            suggestionsContainer.appendChild(suggestion);
        });
        
        suggestionsContainer.style.display = 'block';
    }

    // Função para esconder sugestões
    function hideSuggestions() {
        suggestionsContainer.style.display = 'none';
        selectedSuggestionIndex = -1;
    }

    // Função para selecionar cidade
    function selectCity(cityName) {
        cityInput.value = cityName;
        selectedCity = cityName;
        hideSuggestions();
        validateAndContinue();
    }

    // Função para validar cidade e continuar
    async function validateAndContinue() {
        const city = cityInput.value.trim();
        
        if (!city) {
            alert('Por favor, digite sua cidade.');
            return;
        }

        try {
            const response = await fetch(`http://localhost:3000/api/cities/validate?city=${encodeURIComponent(city)}`);
            const result = await response.json();
            
            if (result.success) {
                selectedCity = result.data.name;
                searchForm.style.display = 'none';
                serviceForm.style.display = 'block';
                serviceInput.focus();
            } else {
                alert('Cidade não encontrada. Por favor, verifique o nome e tente novamente.');
            }
        } catch (error) {
            console.error('Erro ao validar cidade:', error);
            alert('Erro ao validar cidade. Tente novamente.');
        }
    }

    // Event listeners
    if (cityInput) {
        cityInput.addEventListener('input', (e) => {
            searchCities(e.target.value);
        });

        cityInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                validateAndContinue();
            } else if (e.key === 'Escape') {
                hideSuggestions();
            }
        });

        cityInput.addEventListener('blur', () => {
            setTimeout(hideSuggestions, 200);
        });
    }

    // Primeira etapa: busca por cidade
    if (searchForm) {
        searchForm.addEventListener('submit', (event) => {
            event.preventDefault();
            validateAndContinue();
        });
    }

    // Segunda etapa: busca por serviço
    if (serviceForm) {
        serviceForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const service = serviceInput.value.trim();

            if (service) {
                window.location.href = `resultados.html?servico=${encodeURIComponent(service)}&cidade=${encodeURIComponent(selectedCity)}`;
            } else {
                alert('Por favor, digite um serviço para buscar.');
            }
        });
    }

    // Botão voltar para cidade
    if (backToCityBtn) {
        backToCityBtn.addEventListener('click', () => {
            serviceForm.style.display = 'none';
            searchForm.style.display = 'block';
            cityInput.focus();
        });
    }
});