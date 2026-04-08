// DOM Elementleri
const startScreen = document.getElementById('start-screen');
const quizScreen = document.getElementById('quiz-screen');
const resultScreen = document.getElementById('result-screen');

const qText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options-container');
const btnNext = document.getElementById('next-btn');

const currentQLabel = document.getElementById('current-q');
const totalQLabel = document.getElementById('total-q');

let currentQuestions = [];
let currentIndex = 0;
let score = { correct: 0, wrong: 0 };
let wrongAnswersHistory = [];

// Fisher-Yates Shuffle
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
}

function startQuiz() {
    // Soruları kopyala
    currentQuestions = JSON.parse(JSON.stringify(questionsDB));
    
    // Gerçek Sınav Ortamı: Soruları da karıştır
    shuffleArray(currentQuestions);

    // Her sorunun kendi şıklarını karıştır ve doğru cevabı takip et
    currentQuestions.forEach(q => {
        const correctText = q.options[q.correct];
        shuffleArray(q.options);
        // Yeni doğru index'i bul
        q.correct = q.options.indexOf(correctText);
    });

    currentIndex = 0;
    score = { correct: 0, wrong: 0 };
    wrongAnswersHistory = [];
    
    totalQLabel.innerText = currentQuestions.length;

    startScreen.classList.add('hidden');
    quizScreen.classList.remove('hidden');

    loadQuestion();
}

function loadQuestion() {
    const q = currentQuestions[currentIndex];
    currentQLabel.innerText = currentIndex + 1;
    
    qText.innerHTML = q.question.replace(/\n/g, '<br>');
    optionsContainer.innerHTML = '';
    btnNext.classList.add('hidden');

    q.options.forEach((opt, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        // String problemi olmaması için direkt index veriyoruz (Önceki hatadan ders)
        btn.onclick = () => selectOption(btn, index, q);
        optionsContainer.appendChild(btn);
    });
}

function selectOption(selectedBtn, selectedIndex, questionData) {
    // Zaten tıklanmışsa işlem yapma
    if (!btnNext.classList.contains('hidden')) return;

    // Tüm butonları dondur
    const allBtns = optionsContainer.querySelectorAll('.option-btn');
    allBtns.forEach((b, idx) => {
        b.style.pointerEvents = 'none';
        b.style.cursor = 'default';
        
        // Doğruyu bul ve yeşile boya
        if (idx === questionData.correct) {
            b.classList.add('correct-btn');
        }
    });

    // Kullanıcının seçimi DOĞRU mu YANLIŞ mı?
    if (selectedIndex === questionData.correct) {
        score.correct++;
    } else {
        score.wrong++;
        selectedBtn.classList.add('wrong-btn'); // Yanlışsa kırmızı yap
        
        // Yanlışları kaydet
        wrongAnswersHistory.push({
            num: currentIndex + 1,
            qText: questionData.question,
            uAns: questionData.options[selectedIndex],
            cAns: questionData.options[questionData.correct]
        });
    }

    // Sonraki soru butonunu göster
    btnNext.classList.remove('hidden');
    
    if (currentIndex === currentQuestions.length - 1) {
        btnNext.innerText = "Sınavı Bitir";
    } else {
        btnNext.innerText = "Sonraki Soru";
    }
}

function nextQuestion() {
    currentIndex++;
    if (currentIndex < currentQuestions.length) {
        loadQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    quizScreen.classList.add('hidden');
    resultScreen.classList.remove('hidden');

    document.getElementById('res-total').innerText = currentQuestions.length;
    document.getElementById('res-correct').innerText = score.correct;
    document.getElementById('res-wrong').innerText = score.wrong;

    const wrongList = document.getElementById('wrong-answers-container');
    wrongList.innerHTML = '';

    if (wrongAnswersHistory.length === 0) {
        wrongList.innerHTML = `
            <div style="background: rgba(16, 185, 129, 0.1); border: 1px solid rgba(16, 185, 129, 0.3); padding: 20px; border-radius: 12px; text-align: center;">
                <h3 style="color: #10b981; margin-bottom: 10px; border:none;">🌟 Kusursuz!</h3>
                <p style="color: #f8fafc;">Tebrikler, tek bir fire vermeden tüm soruları bildin.</p>
            </div>
        `;
    } else {
        wrongList.innerHTML = `<h3>📋 Yanlış Yaptığınız Sorular</h3>`;
        wrongAnswersHistory.forEach(w => {
            const div = document.createElement('div');
            div.className = 'wrong-answer-item';
            div.innerHTML = `
                <h4 style="margin-bottom:10px; color:#ef4444;">Soru ${w.num}</h4>
                <div style="background:rgba(255,255,255,0.05); padding:15px; border-radius:8px; margin-bottom:15px;">
                    ${w.qText.replace(/\n/g, '<br>')}
                </div>
                <div class="answer-comparison">
                    <div class="user-answer"><strong>❌ Senin Cevabın:</strong><br>${w.uAns}</div>
                    <div class="correct-answer-box"><strong>✅ Doğru Cevap:</strong><br>${w.cAns}</div>
                </div>
            `;
            wrongList.appendChild(div);
        });
    }
}
