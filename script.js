const cerca = document.getElementById("cerca");

cerca.addEventListener("click", citySearch);

const risultati = document.getElementById("risultati");


function citySearch() {
    // Quando l'utente inserisce il nome della città e clicca su cerca verranno visualizzate la lista delle città

    const citta = document.getElementById("citta").value;

    fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(citta)}`)
    .then(risposta => risposta.json())
    .then(dati => {
        if(!dati.results || dati.results.length == 0) {
            alert("Città NON trovata, riprovare");
            return;
        }
        else {
                risultati.innerHTML = "";

                dati.results.forEach(citta => {
                    const li = document.createElement('li');

                    li.textContent = `${citta.name} - ${citta.admin1}`;

                    li.dataset.latitude = citta.latitude;
                    li.dataset.longitude = citta.longitude;
                    li.dataset.name = citta.name;

                    risultati.appendChild(li);

                    li.addEventListener("click", meteoSelect);
                });
        }
    });

}


function iconaPerCodice(weathercode) {

    // Restituisce l'URL dell'icona giusta in base al weathercode
    // (usata sia per il meteo attuale che per le card dei giorni successivi)

    if (weathercode == 0) {
        return "https://img.icons8.com/plasticine/100/sun--v1.png";
    }
    else if (weathercode == 1 || weathercode == 2) {
        return "https://img.icons8.com/plasticine/100/partly-cloudy-day--v1.png";
    }
    else if (weathercode == 3) {
        return "https://img.icons8.com/plasticine/100/cloud.png";
    }
    else if (weathercode >= 51 && weathercode <= 67) {
        return "https://img.icons8.com/plasticine/100/rain.png";
    }
    else if (weathercode >= 71 && weathercode <= 77) {
        return "https://img.icons8.com/plasticine/100/snow-storm.png";
    }
    else if (weathercode >= 80 && weathercode <= 82) {
        return "https://img.icons8.com/plasticine/100/rain.png";
    }
    else if (weathercode >= 95) {
        return "https://img.icons8.com/plasticine/100/storm--v1.png";
    }

    return "https://img.icons8.com/plasticine/100/cloud.png";
}


function cambiaIconaMeteo(weathercode) {

    const iconeTempo = document.getElementById("iconeTempo");
    const icona = iconaPerCodice(weathercode);

    iconeTempo.innerHTML = `<img width="150" height="150" src="${icona}" alt="Condizioni meteo">`;
}


function meteoSelect() {

    // Funzione che in base alla città scelta va a mostrare le informazioni metereologiche

    const lat = this.dataset.latitude;
    const long = this.dataset.longitude;
    const name = this.dataset.name;

    // "current" contiene SOLO variabili istantanee (o della preceding hour, per pioggia/evapotraspirazione)
    // sunrise/sunset/uv_index_max/shortwave_radiation_sum restano nel "daily" perché sono aggregati giornalieri
    fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${long}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,rain,showers,snowfall,weather_code,cloud_cover,pressure_msl,surface_pressure,wind_speed_10m,wind_direction_10m,wind_gusts_10m,shortwave_radiation,vapour_pressure_deficit,evapotranspiration,cape,visibility&hourly=soil_temperature_0cm,soil_temperature_6cm,soil_temperature_18cm,soil_temperature_54cm&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code,sunrise,shortwave_radiation_sum,uv_index_max,sunset&timezone=auto`)
        .then(risposta => risposta.json())
        .then(dati => {

            console.log(dati);

            if(dati.error) {
                console.log(dati.reason);
                return;
            }

            // Dati "current" (condizioni attuali)
            const temp = dati.current.temperature_2m;
            const umidita = dati.current.relative_humidity_2m;
            const temperaturaPercepita = dati.current.apparent_temperature;
            const windSpeed = dati.current.wind_speed_10m;
            const windDirection = dati.current.wind_direction_10m;
            const windGusts = dati.current.wind_gusts_10m;
            const precipitazione = dati.current.precipitation;
            const pioggia = dati.current.rain;
            const rovesci = dati.current.showers;
            const neve = dati.current.snowfall;
            const weathercode = dati.current.weather_code;
            const cloudcover = dati.current.cloud_cover;
            const pressure = dati.current.pressure_msl;
            const pressureSuperficie = dati.current.surface_pressure;
            const shortwave_radiation = dati.current.shortwave_radiation;
            const vpd = dati.current.vapour_pressure_deficit;
            const transpiration = dati.current.evapotranspiration;
            const cape = dati.current.cape;
            const visibility = dati.current.visibility;

            // Dati statici / top-level
            const elevation = dati.elevation;

            // Dati aggregati di oggi (indice 0 dell'array daily)
            const sunrise = dati.daily.sunrise[0];
            const sunset = dati.daily.sunset[0];
            const uvindex = dati.daily.uv_index_max[0];
            const soilTemp0 = dati.hourly.soil_temperature_0cm;
            const soilTemp6 = dati.hourly.soil_temperature_6cm;
            const soilTemp18 = dati.hourly.soil_temperature_18cm;
            const soilTemp54 = dati.hourly.soil_temperature_54cm;

            // Funzione che cambia icona tempo in base al valore di weathercode
            cambiaIconaMeteo(weathercode);

            const infoCondizioni = document.getElementById("infoCondizioni");
            const infoAmbiente = document.getElementById("infoAmbiente");

            risultati.innerHTML = "";
            infoCondizioni.innerHTML = "";
            infoAmbiente.innerHTML = "";

            document.getElementById("nomeCitta").textContent = name;
            document.getElementById("previsioniTempoReale").textContent = ("Informazioni Meteo Attuali");

            function creaLi(container, testo, icona, alt) {
                const li = document.createElement("li");

                const img = document.createElement("img");
                img.src = icona;
                img.width = 40;
                img.height = 40;
                img.alt = alt;

                li.appendChild(img);
                li.append(testo);

                container.appendChild(li);
            }

            // --- PANNELLO 1: CONDIZIONI ATTUALI (temperatura, vento, precipitazioni) ---

            creaLi(infoCondizioni, `Temperatura: ${temp}°C`,
                "https://img.icons8.com/external-flaticons-flat-flat-icons/64/external-temperature-vacation-planning-skiing-and-snowboarding-flaticons-flat-flat-icons.png",
                "Temperatura"
            );

            creaLi(infoCondizioni, `Temperatura percepita: ${temperaturaPercepita}°C`,
                "https://img.icons8.com/plasticine/100/fever.png",
                "Temperatura percepita"
            );

            creaLi(infoCondizioni, `Umidità relativa: ${umidita}%`,
                "https://img.icons8.com/external-filled-outline-design-circle/64/external-Humidity-weather-filled-outline-design-circle.png",
                "Umidità"
            );

            creaLi(infoCondizioni, `Velocità del vento: ${windSpeed} km/h`,
                "https://img.icons8.com/fluency/48/windsock.png",
                "Velocità del vento"
            );

            creaLi(infoCondizioni, `Direzione del vento: ${windDirection}°`,
                "https://img.icons8.com/stickers/100/wind-rose.png",
                "Direzione del vento"
            );

            creaLi(infoCondizioni, `Raffiche di vento: ${windGusts} km/h`,
                "https://img.icons8.com/doodle/48/windsock--v1.png",
                "Raffiche di vento"
            );

            if(precipitazione != 0) {
                creaLi(infoCondizioni, `Precipitazione (ultima ora): ${precipitazione} mm`,
                    "https://img.icons8.com/clouds/100/rain-sensor.png",
                    "Millimetri di pioggia"
                );
            }

            if(pioggia != 0) {
                creaLi(infoCondizioni, `Pioggia (ultima ora): ${pioggia} mm`,
                    "https://img.icons8.com/external-kosonicon-lineal-color-kosonicon/64/external-downpour-weather-kosonicon-lineal-color-kosonicon.png",
                    "Pioggia"
                );
            }

            if(rovesci != 0) {
                creaLi(infoCondizioni, `Rovesci (ultima ora): ${rovesci} mm`,
                    "https://img.icons8.com/external-kosonicon-lineal-color-kosonicon/64/external-rainy-day-weather-kosonicon-lineal-color-kosonicon-4.png",
                    "Rovesci"
                );
            }

            if(neve != 0) {
                creaLi(infoCondizioni, `Nevicata (ultima ora): ${neve} cm`,
                    "https://img.icons8.com/emoji/48/snowman-without-snow.png",
                    "Nevicata"
                );
            }

            creaLi(infoCondizioni, `Percentuale nuvole: ${cloudcover}%`,
                "https://img.icons8.com/clouds/100/clouds.png",
                "Percentuale nuvole"
            );

            // --- PANNELLO 2: DETTAGLI AMBIENTALI (sole, pressione, terreno, ecc.) ---

            creaLi(infoAmbiente, `Orario dell'alba: ${sunrise.slice(-5)}`,
                "https://img.icons8.com/clouds/100/sunrise.png",
                "Orario alba"
            );

            creaLi(infoAmbiente, `Orario del tramonto: ${sunset.slice(-5)}`,
                "https://img.icons8.com/external-prettycons-flat-prettycons/47/external-sunset-weather-prettycons-flat-prettycons-1.png",
                "Orario tramonto"
            );

            creaLi(infoAmbiente, `Radiazione solare attuale: ${shortwave_radiation} W/m²`,
                "https://img.icons8.com/bubbles/100/solar-panel.png",
                "Radiazione solare"
            );

            creaLi(infoAmbiente, `Valore massimo dell'indice UV: ${uvindex}`,
                "https://img.icons8.com/external-justicon-lineal-color-justicon/64/external-uv-index-weather-justicon-lineal-color-justicon-1.png",
                "Indice UV"
            );

            creaLi(infoAmbiente, `Metri sopra al livello del mare: ${elevation} m`,
                "https://img.icons8.com/arcade/64/ocean-wave.png",
                "Metri sopra il livello del mare"
            );

            creaLi(infoAmbiente, `Pressione atmosferica (livello del mare): ${pressure} hPa`,
                "https://img.icons8.com/arcade/64/sea-waves.png",
                "Pressione atmosferica livello del mare"
            );

            creaLi(infoAmbiente, `Pressione atmosferica (superficie): ${pressureSuperficie} hPa`,
                "https://img.icons8.com/color/48/ground.png",
                "Pressione atmosferica superficie"
            );

            creaLi(infoAmbiente, `VPD (quanto l'acqua facilmente può evaporare): ${vpd} kPa`,
                "https://img.icons8.com/bubbles/100/water.png",
                "Evaporazione"
            );

            creaLi(infoAmbiente, `Evapotraspirazione (ultima ora): ${transpiration} mm`,
                "https://img.icons8.com/arcade/64/plant-under-rain.png",
                "Evotraspirazione"
            );

            creaLi(infoAmbiente, `Quanto è favorevole l'atmosfera alla formazione di temporali: ${cape} J/Kg`,
                "https://img.icons8.com/external-filled-outline-geotatah/64/external-atmosphere-geological-exploration-color-filled-outline-geotatah-2.png",
                "Formazione temporali"
            );

            creaLi(infoAmbiente, `Livello di visibilità: ${visibility} m`,
                "https://img.icons8.com/bubbles/100/visible--v2.png",
                "Livello di visibilità"
            );

            creaLi(infoAmbiente, `Temperatura terreno superficie: ${soilTemp0[0]}°C`,
                "https://img.icons8.com/plasticine/100/ground.png",
                "Temperatura superficie"
            );

            creaLi(infoAmbiente, `Temperatura terreno 6 cm: ${soilTemp6[0]}°C`,
                "https://img.icons8.com/external-flaticons-lineal-color-flat-icons/64/external-excavation-archaeology-flaticons-lineal-color-flat-icons.png",
                "Temperatura a 6cm"
            );

            creaLi(infoAmbiente, `Temperatura terreno 18 cm: ${soilTemp18[0]}°C`,
                "https://img.icons8.com/external-flaticons-lineal-color-flat-icons/64/external-excavation-archaeology-flaticons-lineal-color-flat-icons-2.png",
                "Temperatura a 18cm"
            );

            creaLi(infoAmbiente, `Temperatura terreno 54 cm: ${soilTemp54[0]}°C`,
                "https://img.icons8.com/external-smashingstocks-flat-smashing-stocks/66/external-Digging-farming-smashingstocks-flat-smashing-stocks.png",
                "Teperatura a 54cm"
            );

            // --- PANNELLO 3: PROSSIMI GIORNI ---

            creaCardGiorni(dati.daily);

        });

}


function creaCardGiorni(daily) {

    const previsioniGiorni = document.getElementById("previsioniGiorni");
    previsioniGiorni.innerHTML = "";

    const nomiGiorni = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];

    // Si parte da 1 per saltare il giorno corrente, già mostrato sopra
    for (let i = 1; i < daily.time.length; i++) {

        const data = new Date(daily.time[i]);
        const nomeGiorno = nomiGiorni[data.getDay()];
        const giornoMese = data.getDate();
        const meseAbbr = data.toLocaleDateString("it-IT", { month: "short" });

        const card = document.createElement("div");
        card.className = "giorno-card";

        const nome = document.createElement("div");
        nome.className = "giorno-nome";
        nome.textContent = `${nomeGiorno} ${giornoMese}`;
        nome.innerHTML += `<br>${meseAbbr}`;

        const img = document.createElement("img");
        img.src = iconaPerCodice(daily.weather_code[i]);
        img.width = 55;
        img.height = 55;
        img.alt = "Icona meteo";

        const temp = document.createElement("div");
        temp.className = "giorno-temp";
        temp.innerHTML = `<span class="max">${Math.round(daily.temperature_2m_max[i])}°</span> / <span class="min">${Math.round(daily.temperature_2m_min[i])}°</span>`;

        const pioggia = document.createElement("div");
        pioggia.className = "giorno-pioggia";
        pioggia.textContent = `☔ ${daily.precipitation_probability_max[i]}%`;

        card.append(nome, img, temp, pioggia);
        previsioniGiorni.appendChild(card);
    }
}