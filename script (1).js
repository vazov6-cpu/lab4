const countrySelect = document.getElementById('countrySelect');
const countryCard = document.getElementById('countryCard');
const errorMessage = document.getElementById('errorMessage');

const countryNameEl = document.getElementById('countryName');
const countryCapitalEl = document.getElementById('countryCapital');
const countryPopulationEl = document.getElementById('countryPopulation');
const countryAreaEl = document.getElementById('countryArea');
const countryRegionEl = document.getElementById('countryRegion');
const countryLanguagesEl = document.getElementById('countryLanguages');
const countryCurrenciesEl = document.getElementById('countryCurrencies');
const countryFlagEl = document.getElementById('countryFlag');

const COUNTRIES_CDN = 'https://' + 'cdn.jsdelivr.net/npm/world-countries@latest/countries.json';
const WORLDBANK_POP = 'https://' + 'api.worldbank.org/v2/country/all/indicator/SP.POP.TOTL?format=json&mrnev=1&per_page=300';

let allCountriesData = [];

async function loadAllCountries() {
    try {
        errorMessage.textContent = '';
        countrySelect.innerHTML = '<option value="">Завантаження списку країн...</option>';

        const [countriesRes, popRes] = await Promise.all([
            fetch(COUNTRIES_CDN),
            fetch(WORLDBANK_POP).catch(() => null)
        ]);

        if (!countriesRes.ok) {
            throw new Error(`Помилка сервера: ${countriesRes.status}`);
        }

        allCountriesData = await countriesRes.json();

        if (popRes && popRes.ok) {
            const popJson = await popRes.json();
            const records = Array.isArray(popJson) ? popJson[1] : [];
            const popMap = {};

            if (Array.isArray(records)) {
                records.forEach(item => {
                    if (item.countryiso3code && typeof item.value === 'number') {
                        popMap[item.countryiso3code] = item.value;
                    }
                });
            }

            allCountriesData.forEach(country => {
                if (country.cca3 && popMap[country.cca3] !== undefined) {
                    country.population = popMap[country.cca3];
                }
            });
        }

        allCountriesData.sort((a, b) => {
            const nameA = a.name?.common || '';
            const nameB = b.name?.common || '';
            return nameA.localeCompare(nameB);
        });

        countrySelect.innerHTML = '<option value="">-- Оберіть країну --</option>';
        allCountriesData.forEach((country, index) => {
            const option = document.createElement('option');
            option.value = index;
            option.textContent = country.name?.common || 'Країна';
            countrySelect.appendChild(option);
        });

    } catch (error) {
        countrySelect.innerHTML = '<option value="">Помилка завантаження</option>';
        errorMessage.textContent = `Не вдалося завантажити дані: ${error.message}`;
        console.error('Деталі помилки:', error);
    }
}

function displayCountryDetails(index) {
    if (index === "" || index === undefined || !allCountriesData[index]) {
        countryCard.style.display = 'none';
        return;
    }

    const country = allCountriesData[index];
    const name = country.name?.common || '—';

    // 1. Назва країни
    countryNameEl.textContent = name;

    // 2. Столиця
    countryCapitalEl.textContent = Array.isArray(country.capital) && country.capital.length
        ? country.capital.join(', ')
        : (country.capital || 'Немає столиці');

    // 3. Населення
    const pop = Number(country.population);
    if (country.population !== undefined && !isNaN(pop) && pop >= 0) {
        countryPopulationEl.textContent = pop.toLocaleString('uk-UA');
    } else {
        countryPopulationEl.textContent = 'Невідомо';
    }

    // 4. Площа
    const area = Number(country.area);
    if (!isNaN(area) && area > 0) {
        countryAreaEl.textContent = area.toLocaleString('uk-UA');
    } else {
        countryAreaEl.textContent = '—';
    }

    // 5. Регіон
    countryRegionEl.textContent = country.region || '—';

    // 6. Мови
    if (country.languages && typeof country.languages === 'object') {
        countryLanguagesEl.textContent = Object.values(country.languages).join(', ');
    } else {
        countryLanguagesEl.textContent = '—';
    }

    // 7. Валюти
    if (country.currencies && typeof country.currencies === 'object') {
        countryCurrenciesEl.textContent = Object.values(country.currencies)
            .map(c => `${c.name || ''} (${c.symbol || ''})`.trim())
            .filter(Boolean)
            .join(', ');
    } else {
        countryCurrenciesEl.textContent = '—';
    }

    // 8. Прапор (через CDN jsDelivr)
    const cca2 = (country.cca2 || '').toLowerCase();
    if (cca2) {
        countryFlagEl.src = 'https://' + `cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/flags/4x3/${cca2}.svg`;
        countryFlagEl.style.display = 'block';
    } else {
        countryFlagEl.style.display = 'none';
    }
    countryFlagEl.alt = `Прапор ${name}`;

    // Показуємо картку
    countryCard.style.display = 'block';
}

countrySelect.addEventListener('change', (e) => {
    displayCountryDetails(e.target.value);
});

loadAllCountries();
