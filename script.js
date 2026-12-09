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
