// Funkcja do symulacji kliknięcia na element
function simulateClick(element) {
    if (element) {
        element.click();
    }
}

// Funkcja do wyszukiwania przycisku na stronie
function findButtonByText(text) {
    // Szukaj po tekście przycisku
    const buttons = document.querySelectorAll('button, .imageButton, [alt*="' + text + '"], [ng-click*="' + text + '"]');
    
    for (let button of buttons) {
        if (button.textContent && button.textContent.trim().toUpperCase().includes(text.toUpperCase())) {
            return button;
        }
        if (button.alt && button.alt.toUpperCase().includes(text.toUpperCase())) {
            return button;
        }
    }
    
    // Alternatywne wyszukiwanie dla konkretnych przycisków
    if (text === 'TAK') {
        return document.querySelector('button[ng-click*="TAK"], .examAnswerButton:first-child');
    }
    if (text === 'NIE') {
        return document.querySelector('button[ng-click*="NIE"], .examAnswerButton:nth-child(2)');
    }
    if (text === 'SPRAWDŹ ODPOWIEDŹ') {
        return document.querySelector('img[alt*="SPRAWDŹ"], [ng-click*="checkAnswer"]');
    }
    if (text === 'NASTĘPNE PYTANIE') {
        return document.querySelector('img[alt*="NASTĘPNE"], [ng-click*="nextQuestion"]');
    }
    if (text === 'POPRZEDNIE PYTANIE') {
        return document.querySelector('img[alt*="POPRZEDNIE"], [ng-click*="prevQuestion"]');
    }
    if (text === 'POKAŻ FILM' || text === 'POKAŻ VIDEO') {
        return document.querySelector('img[alt*="video"], img[alt*="film"], [ng-click*="showMedia"], .wait-image');
    }
    
    return null;
}

function findAnswerButton(letter) {
    const buttons = document.querySelectorAll('.examAnswerButton.specialisticAnswer');
    for (let btn of buttons) {
        if (btn.textContent.trim().toUpperCase() === letter) {
            return btn;
        }
    }
    return null;
}

// Funkcja do automatycznego kliknięcia "Pokaż film" po zmianie pytania
function autoClickShowVideo() {
    setTimeout(() => {
        const showVideoBtn = findButtonByText('POKAŻ FILM');
        if (showVideoBtn) {
            simulateClick(showVideoBtn);
        }
    }, 1000); // 1 sekunda opóźnienia
}

// Monitorowanie zmian w DOM (dla aplikacji Angular)
let lastQuestionText = '';

function monitorQuestionChanges() {
    const questionTextElement = document.querySelector('.question-text span');
    if (questionTextElement) {
        const currentText = questionTextElement.textContent;
        if (currentText !== lastQuestionText && lastQuestionText !== '') {
            autoClickShowVideo();
        }
        lastQuestionText = currentText;
    }
}

// Uruchom monitorowanie co 500ms
let monitorInterval = setInterval(monitorQuestionChanges, 500);

// Obsługa klawiatury
function handleKeydown(event) {
    // Ignoruj klawisze jeśli jesteśmy w polu tekstowym
    if (event.target.tagName === 'INPUT' || event.target.tagName === 'TEXTAREA') {
        return;
    }
    
    const key = event.key.toUpperCase();
    
    switch(key) {
        case 'T':
            event.preventDefault();
            const takBtn = findButtonByText('TAK');
            simulateClick(takBtn);
            break;
            
        case 'N':
            event.preventDefault();
            const nieBtn = findButtonByText('NIE');
            simulateClick(nieBtn);
            break;
        
        case ' ':
        case 'SPACE':
            event.preventDefault();
            const checkBtn = findButtonByText('SPRAWDŹ ODPOWIEDŹ');
            simulateClick(checkBtn);
            break;
            
        case 'ARROWRIGHT':
            event.preventDefault();
            const nextBtn = findButtonByText('NASTĘPNE PYTANIE');
            if (nextBtn) {
                simulateClick(nextBtn);
                autoClickShowVideo();
            }
            break;
            
        case 'ARROWLEFT':
            event.preventDefault();
            const prevBtn = findButtonByText('POPRZEDNIE PYTANIE');
            if (prevBtn) {
                simulateClick(prevBtn);
                autoClickShowVideo();
            }
            break;
            
        case 'V':
            event.preventDefault();
            const videoBtn = findButtonByText('POKAŻ FILM');
            simulateClick(videoBtn);
            break;

        case '1':
        case 'A':
            event.preventDefault();
            simulateClick(findAnswerButton('A'));
            break;

        case 'B':
        case '2':
            event.preventDefault();
            simulateClick(findAnswerButton('B'));
            break;

        case 'C':
        case '3':
            event.preventDefault();
            simulateClick(findAnswerButton('C'));
            break;
    }
}

// Dodaj nasłuchiwanie
document.addEventListener('keydown', handleKeydown);

// Dodatkowe nasłuchiwanie na kliknięcia przycisków nawigacji
document.addEventListener('click', function(event) {
    const target = event.target;
    const altText = target.alt || '';
    const parentAlt = target.parentElement ? target.parentElement.alt || '' : '';
    
    // Sprawdź czy kliknięto następne/poprzednie pytanie
    if (altText.includes('NASTĘPNE') || altText.includes('POPRZEDNIE') || 
        parentAlt.includes('NASTĘPNE') || parentAlt.includes('POPRZEDNIE')) {
        
        // Małe opóźnienie, żeby strona zdążyła się zaktualizować
        setTimeout(() => {
            autoClickShowVideo();
        }, 50);
    }
});

// Funkcja do zliczania zrobionych pytań
function countDoneQuestions() {
    let totalDone = 0;
    
    // Znajdź wszystkie elementy z liczbami pytań
    const questionElements = document.querySelectorAll('.ui-select-choices-row .ng-binding');
    
    questionElements.forEach(element => {
        // Znajdź tekst wewnątrz elementu
        const text = element.textContent || '';
        
        // Szukaj wzoru (liczba/liczba) np. (99/102) lub (1/133)
        const match = text.match(/\((\d+)\/(\d+)\)/);
        
        if (match) {
            const done = parseInt(match[1]);  // liczba zrobiona
            const total = parseInt(match[2]); // liczba całkowita
            
            if (done > 0) {
                totalDone += done;
            }
        }
    });
    
    return totalDone;
}

// Dodaj prosty licznik na stronie głównej
function addSimpleCounter() {
    const done = countDoneQuestions();
    
    // Sprawdź czy licznik już istnieje, jeśli tak - zaktualizuj
    let counterDiv = document.getElementById('simple-counter');
    
    if (!counterDiv) {
        // Utwórz prosty div z wynikiem
        counterDiv = document.createElement('div');
        counterDiv.id = 'simple-counter';
        counterDiv.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            background-color: rgba(0, 100, 0, 0.9);
            color: white;
            padding: 10px 15px;
            border-radius: 5px;
            font-family: Arial, sans-serif;
            font-size: 16px;
            font-weight: bold;
            z-index: 9999;
            border: 2px solid white;
        `;
        document.body.appendChild(counterDiv);
    }
    
    counterDiv.textContent = `${done}/2390`;
    counterDiv.title = `Zrobiono ${done} z 2390 pytań (${((done/2390)*100).toFixed(1)}%)`;
}

function waitForDropdownAndSetup() {
    const checkInterval = setInterval(() => {
        const dropdown = document.querySelector('.ui-select-container.ui-select-bootstrap.dropdown');
        
        if (dropdown) {
            console.log('✅ Znaleziono dropdown - dodaję nasłuchiwanie');
            
            dropdown.addEventListener("click", () => {
                console.log('🔄 Kliknięto dropdown - aktualizuję licznik');
                setTimeout(addSimpleCounter, 100);
            });
            
            addSimpleCounter();
            
            clearInterval(checkInterval);
            
            console.log('📊 Licznik pytań gotowy - kliknij w dropdown aby zaktualizować');
        }
    }, 500);
}

waitForDropdownAndSetup();

console.log('✅ Testy Krótkie Skróty - rozszerzenie aktywne!');
console.log('🎮 Skróty klawiaturowe:');
console.log('   T - Tak');
console.log('   N - Nie');
console.log('   Spacja - Sprawdź odpowiedź');
console.log('   → - Następne pytanie (+auto video)');
console.log('   ← - Poprzednie pytanie (+auto video)');
console.log('   V - Pokaż film/video');