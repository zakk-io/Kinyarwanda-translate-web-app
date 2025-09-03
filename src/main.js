const swapLangBtn = document.getElementById('swap-lang');
const inputLangKinyBtn = document.getElementById('input-lang-kiny');
const inputLangEnBtn = document.getElementById('input-lang-en');
const outputLangEnBtn = document.getElementById('output-lang-en');
const outputLangKinyBtn = document.getElementById('output-lang-kiny');
const inputText = document.getElementById('input-text');
const outputText = document.getElementById('output-text');
const loadingSpinner = document.getElementById('loading-spinner');


const API_KEY = import.meta.env.VITE_GEMINI_API;

let isKinyarwandaInput = true;

const translateWithGemini = async (text, targetLang) => {
    

    loadingSpinner.classList.remove('hidden');
    outputText.value = '';

    const sourceLang = isKinyarwandaInput ? 'Kinyarwanda' : 'English';

    try {
        const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                contents: [{
                    parts: [{
                        text: `Translate "${text}" from ${sourceLang} to ${targetLang}. Only return the translated text.`,
                    }],
                }],
            }),
        });

        if (!response.ok) {
            throw new Error('Translation failed');
        }

        const data = await response.json();
        const translatedText = data.candidates[0].content.parts[0].text;
        outputText.value = translatedText;

    } catch (error) {
        console.error('Error:', error);
        outputText.value = 'Error: Could not translate text.';
    } finally {
        loadingSpinner.classList.add('hidden');
    }
};

const translate = () => {
    const text = inputText.value.trim();
    if (!text) {
        outputText.value = '';
        return;
    }

    const targetLang = isKinyarwandaInput ? 'English' : 'Kinyarwanda';
    translateWithGemini(text, targetLang);
};

const updateLanguageButtons = () => {
    if (isKinyarwandaInput) {
        inputLangKinyBtn.classList.add('bg-blue-500', 'text-white');
        inputLangKinyBtn.classList.remove('bg-gray-200', 'dark:bg-gray-700');
        inputLangEnBtn.classList.remove('bg-blue-500', 'text-white');
        inputLangEnBtn.classList.add('bg-gray-200', 'dark:bg-gray-700');

        outputLangEnBtn.classList.add('bg-blue-500', 'text-white');
        outputLangEnBtn.classList.remove('bg-gray-200', 'dark:bg-gray-700');
        outputLangKinyBtn.classList.remove('bg-blue-500', 'text-white');
        outputLangKinyBtn.classList.add('bg-gray-200', 'dark:bg-gray-700');

        inputText.placeholder = 'Andika hano...';
    } else {
        inputLangEnBtn.classList.add('bg-blue-500', 'text-white');
        inputLangEnBtn.classList.remove('bg-gray-200', 'dark:bg-gray-700');
        inputLangKinyBtn.classList.remove('bg-blue-500', 'text-white');
        inputLangKinyBtn.classList.add('bg-gray-200', 'dark:bg-gray-700');

        outputLangKinyBtn.classList.add('bg-blue-500', 'text-white');
        outputLangKinyBtn.classList.remove('bg-gray-200', 'dark:bg-gray-700');
        outputLangEnBtn.classList.remove('bg-blue-500', 'text-white');
        outputLangEnBtn.classList.add('bg-gray-200', 'dark:bg-gray-700');

        inputText.placeholder = 'Type here...';
    }
};

const swapLanguages = () => {
    isKinyarwandaInput = !isKinyarwandaInput;
    const tempText = inputText.value;
    inputText.value = outputText.value;
    outputText.value = tempText;
    updateLanguageButtons();
    translate();
};

swapLangBtn.addEventListener('click', swapLanguages);
inputText.addEventListener('input', translate);

inputLangKinyBtn.addEventListener('click', () => {
    if (!isKinyarwandaInput) {
        swapLanguages();
    }
});

inputLangEnBtn.addEventListener('click', () => {
    if (isKinyarwandaInput) {
        swapLanguages();
    }
});

// Initial setup
updateLanguageButtons();

// Copy to clipboard
const copyInputBtn = document.getElementById('copy-input');
const copyOutputBtn = document.getElementById('copy-output');

copyInputBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(inputText.value);
});

copyOutputBtn.addEventListener('click', () => {
    navigator.clipboard.writeText(outputText.value);
});

// TTS for input and output
const ttsInputBtn = document.getElementById('tts-input');
const ttsOutputBtn = document.getElementById('tts-output');

const playKinyarwandaTTS = async (text) => {
    if (!text) return;

    try {
        const response = await fetch('https://kinyarwanda-text-to-speach-model.onrender.com/kinyarwanda-tts', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ text }),
        });

        if (!response.ok) {
            throw new Error('TTS request failed');
        }

        const audioBlob = await response.blob();
        const audioUrl = URL.createObjectURL(audioBlob);
        const audio = new Audio(audioUrl);
        audio.play();

    } catch (error) {
        console.error('Error:', error);
        alert('Failed to play audio. Make sure the TTS server is running.');
    }
};

ttsInputBtn.addEventListener('click', () => {
    if (isKinyarwandaInput) {
        playKinyarwandaTTS(inputText.value);
    }
});

ttsOutputBtn.addEventListener('click', () => {
    if (!isKinyarwandaInput) {
        playKinyarwandaTTS(outputText.value);
    }
});