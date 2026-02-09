// Основная логика игры

const SaveManager = {
    key: 'word_wonders_simple',
    
    save(game) {
        const data = {
            l: game.state.level,    // level
            s: game.state.score,    // score
            d: game.state.dailyDate, // daily date
            c: game.state.dailyCompleted // daily completed
        };
        localStorage.setItem(this.key, JSON.stringify(data));
    },
    
    load(game) {
        const saved = localStorage.getItem(this.key);
        if (!saved) return;
        
        const data = JSON.parse(saved);
        game.state.level = data.l || 1;
        game.state.score = data.s || 0;
        game.state.dailyDate = data.d;
        game.state.dailyCompleted = data.c || false;
    },
    
    delete() {
        localStorage.removeItem(this.key);
    }
};
class Game {
    constructor() {
        this.animationManager = new AnimationManager();
        this.state = {
            mode: 'infinite',
            level: CONFIG.INITIAL_LEVEL,
            score: CONFIG.INITIAL_SCORE,
            attempts: CONFIG.INITIAL_ATTEMPTS,
            currentInput: [],
            foundWords: [],
            levelData: null,
            dailyCompleted: false,
            dailyDate: null
        };
        
        this.init();
        SaveManager.load(this);
    }
    
    init() {
        console.log('Игра инициализирована');
        this.setupEventListeners();
        this.updateUI();
    }

    // Настройка обработчиков событий
    setupEventListeners() {
        console.log('Настройка обработчиков событий');
        
        // Главный экран (один раз)
        document.getElementById('infiniteMode').addEventListener('click', () => this.start('infinite'));
        document.getElementById('dailyMode').addEventListener('click', () => {
            if (!this.state.dailyCompleted) {
                this.start('daily');
            } else {
                UI.showMessage("Вы уже прошли слово дня сегодня!", "⚠️");
            }
        });
        
        // Игровой экран (один раз)
        document.getElementById('backBtn').addEventListener('click', () => UI.showScreen('mainScreen'));
        document.getElementById('resetBtn').addEventListener('click', () => this.resetInput());
        
        // Экран результатов (один раз)
        document.getElementById('nextLevelBtn').addEventListener('click', () => this.nextLevel());
        document.getElementById('backToMenuBtn').addEventListener('click', () => {
            UI.showScreen('mainScreen');
        });
        
        // Клавиатура (один раз)
        document.addEventListener('keydown', (e) => {
            if (UI.currentScreen === 'gameScreen') {
                if (e.key === 'Enter') this.submitWord();
                if (e.key === 'Backspace') this.removeLastLetter();
                if (/^[а-яА-Яa-zA-Z]$/.test(e.key)) {
                    this.addLetter(e.key.toUpperCase());
                }
                UI.updateGameScreen(this.state);
            }
        });
        
        // НЕ добавляем обработчики для букв здесь!
    }

    // Начать игру
    start(mode) {
        console.log('Начать игру в режиме:', mode);
        this.state.mode = mode;
        this.state.currentInput = [];
        this.state.foundWords = [];
        this.state.attempts = CONFIG.INITIAL_ATTEMPTS + Math.floor(this.state.level / 3);
        
        // Генерация уровня
        if (mode === 'infinite') {
            this.generateLevel();
        } else {
            this.generateDailyLevel();
        }
        
        // Переключение экрана
        UI.showScreen('gameScreen');
        UI.updateGameScreen(this.state);
    }

    // Генерация обычного уровня
    generateLevel() {
        console.log('Генерация обычного уровня');
        
        const levelMultiplier = 1 + (this.state.level - 1) * CONFIG.LEVEL_MULTIPLIER;
        const wordCount = Math.min(
            CONFIG.MIN_WORDS_PER_LEVEL + Math.floor(this.state.level / 2),
            CONFIG.MAX_WORDS_PER_LEVEL
        );
        
        // Выбираем слова
        const selectedWords = [];
        const usedWords = new Set();
        
        for (let i = 0; i < wordCount; i++) {
            let word;
            do {
                word = Utils.randomElement(WORD_LIST.common);
            } while (usedWords.has(word) || word.length < 3);
            
            selectedWords.push(word);
            usedWords.add(word);
        }
        
        // Собираем все буквы из выбранных слов
        let allLetters = [];
        selectedWords.forEach(word => {
            allLetters = [...allLetters, ...word.split('')];
        });
        
        // Получаем уникальные буквы
        const uniqueLetters = [...new Set(allLetters)];
        
        // Добавляем случайные буквы для сложности
        while (uniqueLetters.length < CONFIG.MAX_LETTERS_IN_CIRCLE) {
            const randomLetter = Utils.randomElement(WORD_LIST.alphabet);
            if (!uniqueLetters.includes(randomLetter)) {
                uniqueLetters.push(randomLetter);
            }
        }
        
        this.state.levelData = {
            words: selectedWords,
            letters: Utils.shuffle(uniqueLetters)
        };
        
        console.log('Сгенерированы слова:', selectedWords);
        console.log('Буквы для круга:', uniqueLetters);
    }

    // Генерация ежедневного уровня
    generateDailyLevel() {
        console.log('Генерация ежедневного уровня');
        
        // Проверяем дату
        const today = new Date().toDateString();
        if (this.state.dailyDate !== today) {
            this.state.dailyDate = today;
            this.state.dailyCompleted = false;
        }
        
        // Если уже пройдено сегодня
        if (this.state.dailyCompleted) {
            UI.showMessage("Вы уже прошли слово дня сегодня!", "⚠️");
            UI.showScreen('mainScreen');
            return;
        }
        
        // Генерируем уровень
        const wordCount = 1; // Одно слово для режима дня
        const selectedWords = [];
        
        // Выбираем случайное слово
        let word;
        do {
            word = Utils.randomElement(WORD_LIST.common);
        } while (word.length < 5 || word.length > 8);
        
        selectedWords.push(word);
        
        // Получаем уникальные буквы
        const letters = [...new Set(word.split(''))];
        
        // Добавляем случайные буквы для сложности
        while (letters.length < 8) {
            const randomLetter = Utils.randomElement(WORD_LIST.alphabet);
            if (!letters.includes(randomLetter)) {
                letters.push(randomLetter);
            }
        }
        
        this.state.levelData = {
            words: selectedWords,
            letters: Utils.shuffle(letters)
        };
        
        this.state.dailyCompleted = true;
    }
    // Эта функция проверяет доступность звукового генератора
    initSoundSystem() {
    // Проверяем, что GameSoundGenerator загружен
    if (typeof GameSoundGenerator === 'undefined') {
        console.warn('⚠️ Sound generator not loaded! Check script order in HTML');
        return false;
    }
    
    // Инициализируем звуковую систему
    GameSoundGenerator.init();
    
    // Активируем после первого клика пользователя
    document.addEventListener('click', function activateSound() {
        GameSoundGenerator.activate();
        document.removeEventListener('click', activateSound);
    }, { once: true });
    
    return true;
}

    // Добавить букву
    addLetter(letter) {
        if (this.state.currentInput.length < 15) {
            this.state.currentInput.push(letter);
            UI.updateGameScreen(this.state);
            
            // Проигрываем звук
            if (typeof GameSoundGenerator !== 'undefined') {
                GameSoundGenerator.playClick();
            }
        }
    }

    // Удалить последнюю букву
    removeLastLetter() {
        if (this.state.currentInput.length > 0) {
            this.state.currentInput.pop();
            UI.updateGameScreen(this.state);
            
            // Проигрываем звук
            if (typeof GameSoundGenerator !== 'undefined') {
                GameSoundGenerator.play8BitClick();
            }
            GameSoundGenerator.play8BitClick();
        }
    }

    // Сбросить ввод
    resetInput() {
        this.state.currentInput = [];
        UI.updateGameScreen(this.state);
        
        // Проигрываем звук
        if (typeof GameSoundGenerator !== 'undefined') {
            GameSoundGenerator.play8BitClick();
        }
    }

    // Отправить слово
    submitWord() {
        const word = this.state.currentInput.join('');
        
        if (!word || word.length < 3) {
            UI.showMessage("Слишком короткое слово!", "❌");
            return;
        }
        
        if (this.state.levelData.words.includes(word)) {
            if (!this.state.foundWords.includes(word)) {
                // Слово найдено
                this.state.foundWords.push(word);
                const points = word.length * CONFIG.POINTS_PER_LETTER;
                this.state.score += points;
                
                // Показываем сообщение
                UI.showMessage(`+${points} очков!`, "✨");
                SaveManager.save(this);
                // Проигрываем звук
                if (typeof GameSoundGenerator !== 'undefined') {
                    GameSoundGenerator.playLevelUp();
                }
                
                // Проверка завершения уровня
                if (this.state.foundWords.length === this.state.levelData.words.length) {
                    setTimeout(() => this.levelComplete(), 500);
                }
            } else {
                UI.showMessage("Это слово уже найдено!", "ℹ️");
            }
        } else {
            // Неправильное слово
            this.state.attempts--;
            UI.showMessage('Нет такого слова', '❌');
            
            // Проигрываем звук ошибки
            if (typeof GameSoundGenerator !== 'undefined') {
                GameSoundGenerator.playError();
            }
            
            if (this.state.attempts <= 0) {
                setTimeout(() => this.levelFailed(), 500);
            }
        }
        
        this.resetInput();
        UI.updateGameScreen(this.state);
    }

    // Обновить UI
    updateUI() {
        if (UI.currentScreen === 'gameScreen' && this.state.levelData) {
            UI.updateGameScreen(this.state);
        }
    }

    // Уровень завершен
    levelComplete() {
        this.state.level++;
        this.state.score += CONFIG.BONUS_PER_LEVEL;
        
        UI.showLevelComplete(this.state);
        UI.showScreen('resultScreen');
        
        // Проигрываем звук победы
        if (typeof GameSoundGenerator !== 'undefined') {
            GameSoundGenerator.playAchievement();
        }
    }
    
    // Уровень провален
    levelFailed() {
        UI.showLevelFailed(this.state);
        UI.showScreen('resultScreen');
    }
    
    // Следующий уровень
    nextLevel() {
        if (this.state.level <= CONFIG.MAX_LEVEL) {
            this.start('infinite');
        } else {
            UI.showScreen('mainScreen');
        }
    }
}