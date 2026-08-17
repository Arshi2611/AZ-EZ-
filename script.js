/* =========================================================
   ARIZONA EMERGENCY INFORMATION TRANSLATOR
   ========================================================= */

/* -----------------------------
   GLOBAL STATE
----------------------------- */

let englishHTML = "";
let currentLanguage = "en";
let speaking = false;
let currentA11yMode = "none";

let currentLocation = null;
let currentEmergency = null;


/* -----------------------------
   ACCESSIBILITY DESCRIPTIONS
----------------------------- */

const A11Y_DESCRIPTIONS = {
    dyslexia:
        "Dyslexia-friendly reading: warmer background, easier-to-read text, and wider spacing.",

    colorblind:
        "Color-blind-friendly reading: stronger contrast and clearer visual cues.",

    elderly:
        "Large print: larger text, larger controls, and more spacing.",

    highcontrast:
        "High contrast: dark background, bright text, and stronger borders.",

    none:
        "Standard reading mode."
};


/* -----------------------------
   LANGUAGES
----------------------------- */

const LANGUAGES = [

    {
        code: "en",
        label: "English",
        native: "English",
        group: "Arizona & U.S.",
        speech: "en-US"
    },

    {
        code: "es",
        label: "Spanish",
        native: "Español",
        group: "Arizona & U.S.",
        speech: "es-US",
        translate: "es"
    },

    {
        code: "zh-CN",
        label: "Chinese",
        native: "中文",
        group: "Arizona & U.S.",
        speech: "zh-CN",
        translate: "zh"
    },

    {
        code: "vi",
        label: "Vietnamese",
        native: "Tiếng Việt",
        group: "Arizona & U.S.",
        speech: "vi-VN",
        translate: "vi"
    },

    {
        code: "tl",
        label: "Tagalog",
        native: "Tagalog",
        group: "Arizona & U.S.",
        speech: "fil-PH",
        translate: "tl"
    },

    {
        code: "ar",
        label: "Arabic",
        native: "العربية",
        group: "Arizona & U.S.",
        speech: "ar-SA",
        translate: "ar"
    },

    {
        code: "hi",
        label: "Hindi",
        native: "हिन्दी",
        group: "Arizona & U.S.",
        speech: "hi-IN",
        translate: "hi"
    },

    {
        code: "so",
        label: "Somali",
        native: "Soomaali",
        group: "Arizona & U.S.",
        speech: "so-SO",
        translate: "so"
    },

    {
        code: "fr",
        label: "French",
        native: "Français",
        group: "More Languages",
        speech: "fr-FR",
        translate: "fr"
    },

    {
        code: "it",
        label: "Italian",
        native: "Italiano",
        group: "More Languages",
        speech: "it-IT",
        translate: "it"
    },

    {
        code: "de",
        label: "German",
        native: "Deutsch",
        group: "More Languages",
        speech: "de-DE",
        translate: "de"
    },

    {
        code: "pt",
        label: "Portuguese",
        native: "Português",
        group: "More Languages",
        speech: "pt-BR",
        translate: "pt"
    },

    {
        code: "ko",
        label: "Korean",
        native: "한국어",
        group: "More Languages",
        speech: "ko-KR",
        translate: "ko"
    },

    {
        code: "ja",
        label: "Japanese",
        native: "日本語",
        group: "More Languages",
        speech: "ja-JP",
        translate: "ja"
    },

    {
        code: "pl",
        label: "Polish",
        native: "Polski",
        group: "More Languages",
        speech: "pl-PL",
        translate: "pl"
    },

    {
        code: "ru",
        label: "Russian",
        native: "Русский",
        group: "More Languages",
        speech: "ru-RU",
        translate: "ru"
    },

    {
        code: "uk",
        label: "Ukrainian",
        native: "Українська",
        group: "More Languages",
        speech: "uk-UA",
        translate: "uk"
    },

    {
        code: "ne",
        label: "Nepali",
        native: "नेपाली",
        group: "More Languages",
        speech: "ne-NP",
        translate: "ne"
    },

    {
        code: "el",
        label: "Greek",
        native: "Ελληνικά",
        group: "More Languages",
        speech: "el-GR",
        translate: "el"
    }
];


/* -----------------------------
   EMERGENCY ACTIONS
----------------------------- */

const EMERGENCY_ACTIONS = {

    wildfire: {

        who:
            "People in or near the affected area, especially people with limited transportation and older adults.",

        steps: [
            "Monitor official county, fire, and emergency-alert updates.",
            "Prepare medications, identification, water, chargers, and important documents.",
            "If officials issue an evacuation order, leave immediately using the route they provide.",
            "Keep windows and doors closed to reduce smoke entering your home.",
            "Do not drive toward the fire or use closed roads."
        ],

        place:
            "Call 2-1-1 or use 211 Arizona to find currently open shelters.",

        roads:
            "Check AZ 511 for current closures and follow official evacuation routes."
    },


    heat: {

        who:
            "Anyone without reliable cooling or water, especially older adults, infants, and outdoor workers.",

        steps: [
            "Move to an air-conditioned place when possible.",
            "Drink water regularly.",
            "Never leave a person or pet in a parked vehicle.",
            "Check on people who may need help staying cool.",
            "For a medical emergency, call 9-1-1."
        ],

        place:
            "Call 2-1-1 or use 211 Arizona to find an open cooling center or hydration station.",

        roads:
            "Carry water, keep your vehicle fueled, and check AZ 511 before longer trips."
    },


    dust: {

        who:
            "Drivers on open roads, people outdoors, and people with breathing conditions.",

        steps: [
            "Pull completely off the roadway as far as possible.",
            "Turn off headlights and interior lights.",
            "Set the parking brake and stay buckled.",
            "Wait until visibility improves.",
            "Do not drive through a dust wall."
        ],

        place:
            "Remain completely off the roadway in your vehicle until the storm passes.",

        roads:
            "Dust storms can close roads with little warning. Check AZ 511 before traveling."
    },


    flood: {

        who:
            "People near washes, creeks, low-lying roads, canyons, and recently burned areas.",

        steps: [
            "Move to higher ground if water is rising.",
            "Do not drive or walk into floodwater.",
            "Never go around a barricade or road-closure sign.",
            "Avoid washes and low-water crossings.",
            "Stay informed through official weather and local emergency updates."
        ],

        place:
            "Get to higher ground. Call 2-1-1 for open emergency shelters.",

        roads:
            "Do not cross flooded roads or washes. Check AZ 511 for closures."
    }
};


/* =========================================================
   BASIC HELPERS
========================================================= */

function escapeHTML(value) {

    return String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}


function linkifyText(text) {

    const safeText = escapeHTML(text);

    return safeText.replace(
        /(https?:\/\/[^\s<]+)/g,

        (url) => `
            <a
                href="${url}"
                target="_blank"
                rel="noopener noreferrer"
            >
                ${url}
            </a>
        `
    );
}


/* =========================================================
   INITIALIZATION
========================================================= */

document.addEventListener("DOMContentLoaded", () => {

    document
        .getElementById("getBriefBtn")
        ?.addEventListener("click", getAlert);

    document
        .getElementById("backBtn")
        ?.addEventListener("click", goBack);

    document
        .getElementById("speakBtn")
        ?.addEventListener("click", toggleSpeak);

    document
        .getElementById("languageToggle")
        ?.addEventListener("click", toggleLanguages);

    document
        .getElementById("closeLanguages")
        ?.addEventListener("click", () => {
            setLanguagePicker(false);
        });

    document
        .getElementById("accessibleBtn")
        ?.addEventListener("click", toggleA11yPanel);

    document
        .getElementById("a11yToggleBtn")
        ?.addEventListener("click", toggleA11yPanel);

    document
        .getElementById("a11yCloseBtn")
        ?.addEventListener("click", () => {
            setA11yPanel(false);
        });

    document
        .querySelectorAll("[data-a11y-mode]")
        .forEach(button => {

            button.addEventListener("click", () => {

                setA11yMode(
                    button.dataset.a11yMode
                );

            });

        });

    document
        .getElementById("saveBtn")
        ?.addEventListener("click", saveOffline);

    document
        .getElementById("languageSearch")
        ?.addEventListener(
            "input",
            renderLanguagePicker
        );

    const savedMode =
        localStorage.getItem("a11yMode");

    if (savedMode) {
        setA11yMode(savedMode);
    }

    renderLanguagePicker();

});


/* =========================================================
   LOCATION
========================================================= */

async function getLocationFromZip(zipCode) {

    const response =
        await fetch(
            `https://api.zippopotam.us/us/${zipCode}`
        );

    if (!response.ok) {
        throw new Error("Invalid ZIP code.");
    }

    const data =
        await response.json();

    const place =
        data.places?.[0];

    if (!place) {
        throw new Error("Location not found.");
    }

    return {

        zipCode,

        city:
            place["place name"],

        state:
            place["state abbreviation"],

        latitude:
            Number(place.latitude),

        longitude:
            Number(place.longitude)
    };
}


/* =========================================================
   WEATHER
========================================================= */

async function getWeather(location) {

    const url =
        "https://api.open-meteo.com/v1/forecast" +

        `?latitude=${location.latitude}` +
        `&longitude=${location.longitude}` +

        "&current=" +
        "temperature_2m," +
        "apparent_temperature," +
        "relative_humidity_2m," +
        "wind_speed_10m" +

        "&temperature_unit=fahrenheit" +
        "&wind_speed_unit=mph" +
        "&timezone=auto";


    const response =
        await fetch(url);

    if (!response.ok) {
        throw new Error(
            "Weather data unavailable."
        );
    }

    return response.json();
}


/* =========================================================
   NWS ALERTS
========================================================= */

async function getNWSAlerts(location) {

    const response =
        await fetch(
            `https://api.weather.gov/alerts/active?point=${location.latitude},${location.longitude}`,
            {
                headers: {
                    Accept:
                        "application/geo+json"
                }
            }
        );

    if (!response.ok) {
        throw new Error(
            "Unable to retrieve National Weather Service alerts."
        );
    }

    const data =
        await response.json();

    return data.features || [];
}


function classifyAlert(alert) {

    const event =
        (
            alert.properties?.event ||
            ""
        ).toLowerCase();


    if (
        /excessive heat|heat warning|heat advisory|heat watch/.test(event)
    ) {
        return "heat";
    }


    if (
        /flash flood|flood warning|flood watch|flood advisory/.test(event)
    ) {
        return "flood";
    }


    if (
        /dust storm|blowing dust/.test(event)
    ) {
        return "dust";
    }


    if (
        /red flag|fire weather|wildfire/.test(event)
    ) {
        return "wildfire";
    }


    return null;
}


/* =========================================================
   GET EMERGENCY BRIEF
========================================================= */

async function getAlert() {

    const zipCode =
        document
            .getElementById("zipCode")
            .value
            .trim();

    const emergency =
        document
            .getElementById("emergency")
            .value;


    if (!/^\d{5}$/.test(zipCode)) {

        alert(
            "Please enter a valid 5-digit ZIP code."
        );

        return;
    }


    if (!emergency) {

        alert(
            "Please select an emergency."
        );

        return;
    }


    stopSpeaking();

    setLanguagePicker(false);
    setA11yPanel(false);


    document
        .getElementById("homeScreen")
        .hidden = true;

    document
        .getElementById("alertScreen")
        .hidden = false;


    document
        .getElementById("alertContent")
        .innerHTML = `
            <div class="card">
                <p>
                    Finding your location and checking
                    live emergency information...
                </p>
            </div>
        `;


    try {

        const location =
            await getLocationFromZip(zipCode);


        if (location.state !== "AZ") {

            throw new Error(
                "Please enter an Arizona ZIP code."
            );
        }


        currentLocation = location;
        currentEmergency = emergency;


        const [
            weather,
            alerts
        ] = await Promise.all([
            getWeather(location),
            getNWSAlerts(location)
        ]);


        const matchingAlerts =
            alerts.filter(
                alert =>
                    classifyAlert(alert)
                    === emergency
            );


        displayLiveAlert(
            location,
            emergency,
            weather,
            matchingAlerts
        );


    } catch (error) {

        console.error(error);

        document
            .getElementById("alertContent")
            .innerHTML = `
                <div class="card">

                    <h2>LOCATION ERROR</h2>

                    <p>
                        ${escapeHTML(
                            error.message ||
                            "We couldn't retrieve information right now."
                        )}
                    </p>

                </div>
            `;
    }
}


/* =========================================================
   NWS DESCRIPTION
========================================================= */

function formatNWSDescription(description) {

    const normalized =
        String(description || "")
            .replace(/\r?\n+/g, " ")
            .trim();


    if (!normalized) return "";


    const sections =
        normalized
            .split(
                /(?=\*\s*(?:WHAT|WHERE|WHEN|IMPACTS|ADDITIONAL DETAILS)\.\.\.)/i
            )
            .filter(Boolean);


    return sections
        .map(section => {

            const match =
                section.match(
                    /^\*\s*(WHAT|WHERE|WHEN|IMPACTS|ADDITIONAL DETAILS)\.\.\.\s*/i
                );


            if (!match) {

                return `
                    <p>
                        ${linkifyText(section)}
                    </p>
                `;
            }


            const label =
                match[1];


            const text =
                section.slice(
                    match[0].length
                );


            return `
                <div class="nws-detail">

                    <h3>
                        ${escapeHTML(label)}
                    </h3>

                    <p>
                        ${linkifyText(text)}
                    </p>

                </div>
            `;

        })
        .join("");
}


/* =========================================================
   DISPLAY ALERT
========================================================= */

function displayLiveAlert(
    location,
    emergency,
    weather,
    alerts
) {

    const current =
        weather.current;


    const names = {

        heat:
            "Extreme Heat",

        wildfire:
            "Wildfire / Fire Weather",

        flood:
            "Flooding",

        dust:
            "Dust Storm"
    };


    const emergencyName =
        names[emergency] ||
        "Emergency";


    const temperature =
        Math.round(
            current.temperature_2m
        );


    const feelsLike =
        Math.round(
            current.apparent_temperature
        );


    const wind =
        Math.round(
            current.wind_speed_10m
        );


    let alertHTML = "";


    if (alerts.length === 0) {

        alertHTML = `

            <article class="card">

                <h2>
                    NO ACTIVE
                    ${escapeHTML(
                        emergencyName.toUpperCase()
                    )}
                    ALERT
                </h2>

                <p>
                    No matching active
                    National Weather Service
                    alert was found for
                    ${escapeHTML(location.city)},
                    ${escapeHTML(location.state)}.
                </p>

            </article>

        `;

    } else {

        alertHTML =
            alerts
                .map(alert => {

                    const props =
                        alert.properties || {};


                    const effective =
                        props.effective
                            ? new Date(
                                props.effective
                            ).toLocaleString()
                            : "Unknown";


                    const details =
                        formatNWSDescription(
                            props.description
                        );


                    return `

                        <article
                            class="card nws-alert-card"
                        >

                            <div
                                class="nws-alert-meta"
                            >

                                <span
                                    class="severity-badge"
                                >
                                    ${escapeHTML(
                                        props.severity ||
                                        "Unknown"
                                    )}
                                    severity
                                </span>

                                <span>
                                    Effective:
                                    ${escapeHTML(
                                        effective
                                    )}
                                </span>

                            </div>


                            <h2>
                                ${escapeHTML(
                                    props.event ||
                                    emergencyName
                                )}
                            </h2>


                            <p
                                class="nws-headline"
                            >
                                ${escapeHTML(
                                    props.headline ||
                                    "Active emergency alert."
                                )}
                            </p>


                            ${
                                details
                                    ? `
                                    <details
                                        class="nws-details"
                                        open
                                    >

                                        <summary>
                                            Official alert details
                                        </summary>

                                        <div
                                            class="nws-detail-list"
                                        >
                                            ${details}
                                        </div>

                                    </details>
                                    `
                                    : ""
                            }

                        </article>

                    `;

                })
                .join("");
    }


    document
        .getElementById("alertContent")
        .innerHTML = `

            <header class="alert-header">

                <p>
                    ● LIVE NWS INFORMATION
                </p>

                <h1>
                    ${escapeHTML(
                        emergencyName
                    )}
                </h1>

                <strong>
                    ${escapeHTML(
                        location.city
                    )},
                    ${escapeHTML(
                        location.state
                    )}
                    ·
                    ${escapeHTML(
                        location.zipCode
                    )}
                </strong>

            </header>


            <section
                class="weather-card"
            >

                <div>

                    <span
                        class="weather-label"
                    >
                        CURRENT CONDITIONS
                    </span>

                    <div
                        class="weather-temp"
                    >
                        ${temperature}°F
                    </div>

                    <p>
                        Feels like
                        ${feelsLike}°F
                    </p>

                </div>


                <div
                    class="weather-details"
                >

                    <div>
                        <strong>
                            ${wind} mph
                        </strong>

                        <span>
                            Wind
                        </span>
                    </div>


                    <div>
                        <strong>
                            ${current.relative_humidity_2m}%
                        </strong>

                        <span>
                            Humidity
                        </span>
                    </div>

                </div>

            </section>


            ${alertHTML}


            <article class="card">

                <h2>
                    DATA SOURCE
                </h2>

                <p>
                    National Weather Service
                    · Live active alerts
                </p>

            </article>

        `;


    renderActionSections(
        emergency,
        document.getElementById(
            "alertContent"
        )
    );


    const situationSection =
        document.getElementById(
            "situationSection"
        );


    if (situationSection) {
        situationSection.hidden = false;
    }


    /* Save ORIGINAL English version */
    englishHTML =
        document.getElementById(
            "alertContent"
        ).innerHTML;


    currentLanguage = "en";

    showTranslationNotice("");

    updateLanguageButtons();
}


/* =========================================================
   ACTION SECTIONS
========================================================= */

function renderActionSections(
    emergencyType,
    containerElement
) {

    const data =
        EMERGENCY_ACTIONS[
            emergencyType
        ];


    if (!data) return;


    const steps =
        data.steps
            .map(
                step =>
                    `<li>${escapeHTML(step)}</li>`
            )
            .join("");


    containerElement.insertAdjacentHTML(
        "beforeend",

        `

        <section
            class="card action-sections"
        >

            <h2>
                WHAT TO DO NOW
            </h2>


            <div class="action-block">

                <h3>
                    👥 Who is affected
                </h3>

                <p>
                    ${escapeHTML(
                        data.who
                    )}
                </p>

            </div>


            <div class="action-block">

                <h3>
                    ✅ What you should do
                </h3>

                <ol>
                    ${steps}
                </ol>

            </div>


            <div class="action-block">

                <h3>
                    🏠 Where to go
                </h3>

                <p>
                    ${escapeHTML(
                        data.place
                    )}
                </p>

            </div>


            <div class="action-block">

                <h3>
                    🚗 Road conditions
                </h3>

                <p>
                    ${escapeHTML(
                        data.roads
                    )}
                </p>

            </div>


            <p class="official-resource">

                Live road updates:
                <a
                    href="https://az511.com"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    AZ 511
                </a>

                ·

                Local help:
                <a
                    href="https://211arizona.org"
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    211 Arizona
                </a>

            </p>

        </section>

        `
    );
}


/* =========================================================
   LANGUAGE SIDE PANEL
========================================================= */

function setLanguagePicker(open) {

    const picker =
        document.getElementById(
            "langPicker"
        );


    const toggle =
        document.getElementById(
            "languageToggle"
        );


    if (!picker) return;


    picker.hidden = !open;


    if (toggle) {

        toggle.setAttribute(
            "aria-expanded",
            String(open)
        );

    }


    /* IMPORTANT:
       This class is what your CSS uses
       to move the page to the side.
    */

    document.body.classList.toggle(
        "language-open",
        open
    );


    /* Never allow both panels open */
    if (open) {

        setA11yPanel(false);

    }


    if (open) {

        document
            .getElementById(
                "languageSearch"
            )
            ?.focus();

    }
}


function toggleLanguages() {

    const picker =
        document.getElementById(
            "langPicker"
        );


    if (!picker) return;


    setLanguagePicker(
        picker.hidden
    );
}


/* =========================================================
   LANGUAGE LIST
========================================================= */

function renderLanguagePicker() {

    const list =
        document.getElementById(
            "languageList"
        );


    const search =
        document.getElementById(
            "languageSearch"
        );


    if (!list || !search) return;


    const query =
        search.value
            .trim()
            .toLowerCase();


    const visible =
        LANGUAGES.filter(
            language =>
                `${language.label} ${language.native}`
                    .toLowerCase()
                    .includes(query)
        );


    const groups =
        [
            ...new Set(
                visible.map(
                    language =>
                        language.group
                )
            )
        ];


    list.innerHTML =
        groups
            .map(
                group => `

                    <section
                        class="language-group"
                    >

                        <h3>
                            ${escapeHTML(
                                group
                            )}
                        </h3>

                        <div
                            class="language-grid"
                        >

                            ${
                                visible
                                    .filter(
                                        language =>
                                            language.group ===
                                            group
                                    )
                                    .map(
                                        language => `

                                            <button
                                                class="btn-lang ${
                                                    language.code ===
                                                    currentLanguage
                                                        ? "active"
                                                        : ""
                                                }"
                                                type="button"
                                                data-language="${escapeHTML(
                                                    language.code
                                                )}"
                                            >

                                                <span>
                                                    ${escapeHTML(
                                                        language.native
                                                    )}
                                                </span>

                                                <small>
                                                    ${escapeHTML(
                                                        language.label
                                                    )}
                                                </small>

                                            </button>

                                        `
                                    )
                                    .join("")
                            }

                        </div>

                    </section>

                `
            )
            .join("");


    list
        .querySelectorAll(
            "[data-language]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () =>
                    doTranslate(
                        button.dataset.language
                    )
            );

        });
}


function updateLanguageButtons() {
    renderLanguagePicker();
}


function showTranslationNotice(
    message = ""
) {

    const notice =
        document.getElementById(
            "translationNotice"
        );


    if (notice) {
        notice.textContent =
            message;
    }
}


/* =========================================================
   TRANSLATION
========================================================= */

/*
   IMPORTANT:
   We use the public LibreTranslate-compatible
   endpoint here instead of OpenAI.

   No API key is required.
*/

async function translateChunk(
    text,
    targetLang
) {

    if (!text.trim()) {
        return text;
    }


    const response =
        await fetch(
            "https://translate.fedilab.app/translate",
            {

                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body:
                    JSON.stringify({

                        q: text,

                        source: "en",

                        target:
                            targetLang,

                        format: "text"

                    })
            }
        );


    if (!response.ok) {

        throw new Error(
            `Translation server error: ${response.status}`
        );
    }


    const data =
        await response.json();


    if (
        !data.translatedText
    ) {

        throw new Error(
            "No translation returned."
        );
    }


    return data.translatedText;
}


/*
   Translate actual text nodes,
   while keeping HTML structure intact.
*/

async function translateElement(
    element,
    targetLang
) {

    const walker =
        document.createTreeWalker(
            element,
            NodeFilter.SHOW_TEXT
        );


    const nodes = [];

    let node;


    while (
        node =
            walker.nextNode()
    ) {

        const parent =
            node.parentElement;


        if (
            node.nodeValue.trim() &&
            parent &&
            ![
                "SCRIPT",
                "STYLE"
            ].includes(
                parent.tagName
            )
        ) {

            nodes.push(node);

        }

    }


    for (
        const textNode of nodes
    ) {

        const original =
            textNode.nodeValue;


        try {

            const translated =
                await translateChunk(
                    original,
                    targetLang
                );


            textNode.nodeValue =
                translated;


        } catch (error) {

            console.warn(
                "Translation skipped:",
                original,
                error
            );

        }

    }
}


async function doTranslate(
    targetLang
) {

    const content =
        document.getElementById(
            "alertContent"
        );


    const language =
        LANGUAGES.find(
            item =>
                item.code ===
                targetLang
        );


    if (!content) return;


    if (!englishHTML) {

        alert(
            "Please load an emergency briefing first."
        );

        return;
    }


    stopSpeaking();


    /* English = restore original */
    if (targetLang === "en") {

        content.innerHTML =
            englishHTML;

        currentLanguage =
            "en";

        showTranslationNotice("");

        updateLanguageButtons();

        setLanguagePicker(false);

        return;
    }


    /* Some language codes need API codes */
    const apiLanguage =
        language?.translate ||
        targetLang;


    content.innerHTML = `

        <div class="card translation-loading">

            <h2>
                TRANSLATING
            </h2>

            <p>
                Translating into
                ${escapeHTML(
                    language?.label ||
                    targetLang
                )}...
            </p>

        </div>

    `;


    try {

        /*
           ALWAYS translate the original English.
           Never translate an already translated page.
        */

        const temporary =
            document.createElement(
                "div"
            );


        temporary.innerHTML =
            englishHTML;


        await translateElement(
            temporary,
            apiLanguage
        );


        content.innerHTML =
            temporary.innerHTML;


        currentLanguage =
            targetLang;


        showTranslationNotice(
            `Translated to ${language?.label || targetLang}.`
        );


        updateLanguageButtons();


        setLanguagePicker(false);


    } catch (error) {

        console.error(
            "TRANSLATION FAILED:",
            error
        );


        content.innerHTML =
            englishHTML;


        currentLanguage =
            "en";


        showTranslationNotice(
            "Translation is temporarily unavailable. Showing English."
        );


        updateLanguageButtons();

    }
}


/* =========================================================
   READING OPTIONS SIDE PANEL
========================================================= */

function setA11yPanel(open) {

    const panel =
        document.getElementById(
            "a11yPanel"
        );


    if (!panel) return;


    panel.hidden =
        !open;


    document
        .querySelectorAll(
            "[data-a11y-toggle]"
        )
        .forEach(button => {

            button.setAttribute(
                "aria-expanded",
                String(open)
            );

        });


    /*
       IMPORTANT:
       This class moves the page when
       reading options opens.
    */

    document.body.classList.toggle(
        "a11y-open",
        open
    );


    if (open) {

        /* Close language panel */
        setLanguagePicker(false);

    }
}


function toggleA11yPanel() {

    const panel =
        document.getElementById(
            "a11yPanel"
        );


    if (!panel) return;


    setA11yPanel(
        panel.hidden
    );
}


/* =========================================================
   READING MODE
========================================================= */

function setA11yMode(mode) {

    const validModes = [
        "none",
        "dyslexia",
        "colorblind",
        "elderly",
        "highcontrast"
    ];


    if (
        !validModes.includes(mode)
    ) {

        mode = "none";

    }


    currentA11yMode =
        mode;


    document.body.classList.remove(
        "a11y-dyslexia",
        "a11y-colorblind",
        "a11y-elderly",
        "a11y-highcontrast"
    );


    if (mode !== "none") {

        document.body.classList.add(
            `a11y-${mode}`
        );

    }


    localStorage.setItem(
        "a11yMode",
        mode
    );


    const description =
        document.getElementById(
            "a11yDescription"
        );


    if (description) {

        description.textContent =
            A11Y_DESCRIPTIONS[
                mode
            ];

    }


    document
        .querySelectorAll(
            "[data-a11y-mode]"
        )
        .forEach(button => {

            button.classList.toggle(
                "active",
                button.dataset.a11yMode ===
                mode
            );

        });
}


/* =========================================================
   TEXT TO SPEECH
========================================================= */

function toggleSpeak() {

    if (speaking) {

        stopSpeaking();

        return;
    }


    const content =
        document.getElementById(
            "alertContent"
        );


    if (!content) return;


    const text =
        content.innerText.trim();


    if (!text) {

        alert(
            "No briefing loaded yet."
        );

        return;
    }


    if (
        !("speechSynthesis" in window)
    ) {

        alert(
            "Text-to-speech is not available in this browser."
        );

        return;
    }


    const language =
        LANGUAGES.find(
            item =>
                item.code ===
                currentLanguage
        );


    const utterance =
        new SpeechSynthesisUtterance(
            text
        );


    utterance.lang =
        language?.speech ||
        "en-US";


    utterance.rate =
        0.87;


    utterance.onend =
        () => {

            speaking = false;

            updateSpeakButton();

        };


    utterance.onerror =
        () => {

            speaking = false;

            updateSpeakButton();

        };


    window.speechSynthesis.cancel();

    window.speechSynthesis.speak(
        utterance
    );


    speaking = true;

    updateSpeakButton();
}


function updateSpeakButton() {

    const button =
        document.getElementById(
            "speakBtn"
        );


    if (button) {

        button.textContent =
            speaking
                ? "⏹ Stop"
                : "🔊 Listen";

    }
}


function stopSpeaking() {

    if (
        "speechSynthesis" in window
    ) {

        window.speechSynthesis.cancel();

    }


    speaking = false;

    updateSpeakButton();
}


/* =========================================================
   SAVE OFFLINE
========================================================= */

function saveOffline() {

    const content =
        document.getElementById(
            "alertContent"
        );


    if (!content) return;


    const text =
        content.innerText.trim();


    if (!text) {

        alert(
            "Please load an emergency briefing first."
        );

        return;
    }


    const blob =
        new Blob(
            [text],
            {
                type:
                    "text/plain;charset=utf-8"
            }
        );


    const url =
        URL.createObjectURL(
            blob
        );


    const link =
        document.createElement(
            "a"
        );


    link.href =
        url;


    link.download =
        "arizona-emergency-brief.txt";


    link.click();


    setTimeout(
        () =>
            URL.revokeObjectURL(
                url
            ),
        1000
    );
}


/* =========================================================
   BACK BUTTON
========================================================= */

function goBack() {

    stopSpeaking();

    setLanguagePicker(false);

    setA11yPanel(false);


    document.body.classList.remove(
        "language-open",
        "a11y-open"
    );


    document
        .getElementById(
            "alertScreen"
        )
        .hidden = true;


    document
        .getElementById(
            "homeScreen"
        )
        .hidden = false;


    currentLocation =
        null;

    currentEmergency =
        null;

    englishHTML =
        "";

    currentLanguage =
        "en";


    const situation =
        document.getElementById(
            "situationSection"
        );


    if (situation) {

        situation.hidden =
            true;

    }
}
/* =========================================
   READING / ACCESSIBILITY MODES
   ========================================= */

function setA11yMode(mode) {
    const body = document.body;

    // Remove every previous reading mode
    body.classList.remove(
        "a11y-dyslexia",
        "a11y-colorblind",
        "a11y-elderly",
        "a11y-highcontrast"
    );

    // Apply the selected mode
    if (mode !== "none") {
        body.classList.add(`a11y-${mode}`);
    }

    currentA11yMode = mode;

    // Save the user's choice
    localStorage.setItem("a11yMode", mode);

    // Update description
    const description = document.getElementById("a11yDescription");

    if (description) {
        description.textContent =
            A11Y_DESCRIPTIONS[mode] || "";
    }

    // Highlight selected button
    document.querySelectorAll("[data-a11y-mode]").forEach(button => {
        button.classList.toggle(
            "active",
            button.dataset.a11yMode === mode
        );
    });
}