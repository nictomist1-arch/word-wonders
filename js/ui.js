// Управление интерфейсом
const UI = {
    currentScreen: 'mainScreen',
    
    // Показать экран
    showScreen(screenId) {
        this.currentScreen = screenId;
        // Показать выбранный экран и его элементы
        document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
        // Присваиваем класс стилей для отображения
        document.getElementById(screenId).classList.add('active');
    },
    
    // Обновить игровой экран
    updateGameScreen(state) {
        if (!state.levelData) return;
        
        // Обновить статистику
        document.getElementById('currentLevel').textContent = state.level;
        document.getElementById('score').textContent = state.score;
        document.getElementById('attempts').textContent = state.attempts;
        
        // Обновить информацию
        const foundCount = state.foundWords.length;
        const totalWords = state.levelData.words.length;
        document.getElementById('wordInfo').textContent = 
            `Найдено слов: ${foundCount}/${totalWords}`;
        
        // Отрисовать слова
        this.renderWordsGrid(state);
        
        // Отрисовать текущий ввод
        this.renderCurrentInput(state);
        
        // Отрисовать круг с буквами
        this.renderCircleInput(state);
    },
    
    // Отрисовать сетку слов
    // Отрисовать сетку слов с анимациями
    renderWordsGrid(state) {
        const container = document.getElementById('wordsGrid');
        container.innerHTML = '';
        container.className = 'words-grid';
        
        // Создаем контейнер для каждого слова
        state.levelData.words.forEach((word, wordIndex) => {
            const row = document.createElement('div');
            row.className = 'word-row';
            
            // Добавляем буквы в контейнер слова
            word.split('').forEach((letter, index) => {
                const cell = document.createElement('div');
                cell.className = 'letter-cell';
                
                if (state.foundWords.includes(word)) {
                    cell.textContent = letter;
                    cell.classList.add('revealed', 'celebrate');
                    
                    // Задержка для каждой буквы
                    setTimeout(() => {
                        cell.classList.add('bounce-in');
                        
                        // Радужный эффект для букв в найденном слове
                        setTimeout(() => {
                            cell.classList.add('rainbow-letter');
                        }, 500);
                    }, index * 100);
                }
                
                row.appendChild(cell);
            });
            
            container.appendChild(row);
            
            // Анимация для всего слова
            if (state.foundWords.includes(word)) {
                setTimeout(() => {
                    row.classList.add('wobble-letter');
                    
                    // Эффект конфетти для найденного слова
                    if (wordIndex === state.foundWords.length - 1) {
                        createWordConfetti(row);
                    }
                }, word.length * 100);
            }
        });
        
        // Функция для конфетти при нахождении слова
        function createWordConfetti(wordRow) {
            const rect = wordRow.getBoundingClientRect();
            const colors = ['#ff6b6b', '#4ecdc4', '#feca57', '#ff9ff3', '#54a0ff', '#1dd1a1', '#ff9ff3'];
            
            for (let i = 0; i < 15; i++) {
                setTimeout(() => {
                    const confetti = document.createElement('div');
                    confetti.style.position = 'fixed';
                    confetti.style.width = `${Math.random() * 10 + 5}px`;
                    confetti.style.height = `${Math.random() * 10 + 5}px`;
                    confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
                    confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
                    confetti.style.left = `${rect.left + Math.random() * rect.width}px`;
                    confetti.style.top = `${rect.top}px`;
                    confetti.style.zIndex = '1000';
                    confetti.style.pointerEvents = 'none';
                    confetti.style.animation = `confetti ${Math.random() * 0.5 + 0.5}s ease-out forwards`;
                    
                    document.body.appendChild(confetti);
                    
                    setTimeout(() => {
                        if (confetti.parentNode) {
                            confetti.parentNode.removeChild(confetti);
                        }
                    }, 1000);
                }, i * 50);
            }
        }
    },
    
    // Отрисовать текущий ввод
    renderCurrentInput(state) {
        const container = document.getElementById('currentInput');
        container.innerHTML = '';
        
        state.currentInput.forEach(letter => {
            const div = document.createElement('div');
            div.className = 'input-letter';
            div.textContent = letter;
            container.appendChild(div);
        });
    },
    
    renderCircleInput(state) {
        const container = document.getElementById('circleInput');
        container.innerHTML = '';
        
        // Центральная кнопка с анимацией
        const center = document.createElement('div');
        center.className = 'circle-center pulse-glow';
        center.textContent = '✓';
        center.title = 'Проверить слово';
        
        center.addEventListener('click', function() {
            if (window.game) {
                // Просто меняем фон на мгновение
                const originalBg = this.style.background;
                this.style.background = 'linear-gradient(45deg, #10b981, #059669)';
                
                window.game.submitWord();
                
                // Возвращаем оригинальный фон через 200мс
                setTimeout(() => {
                    this.style.background = originalBg;
                }, 200);
            }
        });
        
        container.appendChild(center);
        
        // Буквы по кругу с анимациями
        const letters = state.levelData.letters;
        const radius = CONFIG.CIRCLE_RADIUS;
        const centerX = CONFIG.CIRCLE_CENTER_X;
        const centerY = CONFIG.CIRCLE_CENTER_Y;
        
        // Случайные анимации для разных букв
        const animations = ['bounce-in', 'wobble-letter', 'shake-letter', 'pulse-glow'];
        
        letters.forEach((letter, index) => {
            const angle = (index / letters.length) * 2 * Math.PI;
            const x = centerX + radius * Math.cos(angle);
            const y = centerY + radius * Math.sin(angle);
            
            const btn = document.createElement('div');
            btn.className = 'circle-letter bounce-in';
            btn.textContent = letter;
            btn.style.left = `${x - CONFIG.CIRCLE_LETTER_SIZE / 2}px`;
            btn.style.top = `${y - CONFIG.CIRCLE_LETTER_SIZE / 2}px`;
            btn.title = `Добавить букву ${letter}`;
            
            // Случайная анимация для каждой буквы
            const randomAnim = animations[Math.floor(Math.random() * animations.length)];
            setTimeout(() => {
                btn.classList.add(randomAnim);
                
                // Удаляем анимацию через время
                setTimeout(() => {
                    btn.classList.remove(randomAnim);
                }, 1000);
            }, index * 100);
            
            // Анимация при наведении
            btn.addEventListener('mouseenter', () => {
                btn.classList.add('bounce-click', 'pulse-glow');
                
                // Случайный цвет при наведении
                const colors = [
                    'linear-gradient(45deg, #ff6b6b, #ffa726)',
                    'linear-gradient(45deg, #4ecdc4, #45b7d1)',
                    'linear-gradient(45deg, #96ceb4, #ffeaa7)',
                    'linear-gradient(45deg, #dda0dd, #98d8c8)',
                    'linear-gradient(45deg, #feca57, #ff9ff3)'
                ];
                btn.style.background = colors[Math.floor(Math.random() * colors.length)];
            });
            
            btn.addEventListener('mouseleave', () => {
                btn.classList.remove('bounce-click', 'pulse-glow');
                btn.style.background = 'linear-gradient(45deg, #374151, #4b5563)';
            });
            
            // Обработчик клика с анимацией
            btn.addEventListener('click', function(e) {
                e.stopPropagation();
                
                // Веселая анимация при клике
                this.classList.add('bounce-click', 'spin-letter');
                this.classList.add('happy');
                
                // Конфетти эффект
                createConfetti(this);
                
                setTimeout(() => {
                    this.classList.remove('bounce-click', 'spin-letter');
                    this.classList.remove('happy');
                    this.style.background = 'linear-gradient(45deg, #374151, #4b5563)';
                }, 500);
                
                if (window.game) {
                    window.game.addLetter(btn.textContent);
                }
            });
            
            container.appendChild(btn);
        });
        
        // Функция для создания эффекта конфетти
        function createConfetti(element) {
            const rect = element.getBoundingClientRect();
            const colors = ['#ff6b6b', '#4ecdc4', '#feca57', '#ff9ff3', '#54a0ff'];
            
            for (let i = 0; i < 5; i++) {
                const confetti = document.createElement('div');
                confetti.style.position = 'fixed';
                confetti.style.width = '10px';
                confetti.style.height = '10px';
                confetti.style.background = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.borderRadius = '50%';
                confetti.style.left = `${rect.left + rect.width / 2}px`;
                confetti.style.top = `${rect.top + rect.height / 2}px`;
                confetti.style.zIndex = '1000';
                confetti.style.pointerEvents = 'none';
                confetti.style.animation = `confetti 1s ease-out forwards`;
                
                document.body.appendChild(confetti);
                
                setTimeout(() => {
                    if (confetti.parentNode) {
                        confetti.parentNode.removeChild(confetti);
                    }
                }, 1000);
            }
        }
    },
    
    // Настройка обработчиков для букв в круге

    
    // Обновить игровой экран (исправленная версия)
    updateGameScreen(state) {
        if (!state.levelData) return;
        
        // Обновить статистику
        document.getElementById('currentLevel').textContent = state.level;
        document.getElementById('score').textContent = state.score;
        document.getElementById('attempts').textContent = state.attempts;
        
        // Обновить информацию
        const foundCount = state.foundWords.length;
        const totalWords = state.levelData.words.length;
        document.getElementById('wordInfo').textContent = 
            `Найдено слов: ${foundCount}/${totalWords}`;
        
        // Отрисовать слова
        this.renderWordsGrid(state);
        
        // Отрисовать текущий ввод
        this.renderCurrentInput(state);
        
        // Отрисовать круг с буквами
        this.renderCircleInput(state); // Здесь автоматически вызовется setupCircleLetterListeners
    },
    
    // Показать уровень завершен
    showLevelComplete(state) {
        document.getElementById('resultIcon').textContent = '🎉';
        document.getElementById('resultTitle').textContent = 'Уровень пройден!';
        document.getElementById('resultMessage').textContent = 
            `Отлично! Вы нашли все ${state.levelData.words.length} слов.`;
        
        document.getElementById('resultFound').textContent = 
            `${state.foundWords.length}/${state.levelData.words.length}`;
        document.getElementById('resultScore').textContent = state.score;
        document.getElementById('resultNextLevel').textContent = state.level + 1;
        
        document.getElementById('nextLevelBtn').style.display = 'block';
    },
    
    // Показать уровень провален
    showLevelFailed(state) {
        document.getElementById('resultIcon').textContent = '😔';
        document.getElementById('resultTitle').textContent = 'Попытки закончились';
        document.getElementById('resultMessage').textContent = 
            'Попробуйте еще раз!';
        
        document.getElementById('resultFound').textContent = 
            `${state.foundWords.length}/${state.levelData.words.length}`;
        document.getElementById('resultScore').textContent = state.score;
        document.getElementById('resultNextLevel').textContent = state.level;
        
        document.getElementById('nextLevelBtn').style.display = 'none';
    },
    
    // Показать всплывающее сообщение
    showMessage(text, icon = '') {
        const message = document.createElement('div');
        message.className = 'floating-message';
        message.innerHTML = icon ? `${icon} ${text}` : text;
        
        document.body.appendChild(message);
        
        setTimeout(() => {
            if (message.parentNode) {
                message.parentNode.removeChild(message);
            }
        }, 1500);
    },

    
};

// В ui.js в конце файла добавьте:
document.addEventListener('DOMContentLoaded', function() {
    // Обработчики для букв в круге (будут настроены после отрисовки)
    document.body.addEventListener('click', function(e) {
        // Проверяем, была ли нажата буква в круге
        if (e.target.classList.contains('circle-letter')) {
            if (window.game) {
                window.game.addLetter(e.target.textContent);
            }
        }
        
        // Проверяем, была ли нажата центральная кнопка
        if (e.target.classList.contains('circle-center')) {
            if (window.game) {
                window.game.submitWord();
            }
        }
    });
});