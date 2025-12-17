// ====================================================================
// ==      ملف السكربت الرئيسي (app.js) - النسخة النهائية والمصححة
// ====================================================================

document.addEventListener('DOMContentLoaded', () => {
    // ====================================================================
    // ==      1. مصنع الأسئلة (Question Factory)
    // ====================================================================
    const shuffleArray = array => [...array].sort(() => 0.5 - Math.random());

    function createHandleResultCallback(displayNextButton, updateScore) {
        return (isCorrect, correctAnswerText, element) => {
            // تعطيل جميع الخيارات لمنع النقر المزدوج
            document.querySelectorAll('.option-div, .scrambled-word, .sequence-option, .audio-choice-btn, #scrambled-submit-btn, .option-button').forEach(el => {
                el.style.pointerEvents = 'none';
                if (el.tagName === 'BUTTON') el.disabled = true;
            });

            if (isCorrect) {
                updateScore();
                element.classList.add('correct');
            } else {
                element.classList.add('incorrect');
                const parent = element.closest('#question-container');
                
                // إظهار الإجابة الصحيحة
                if (element.classList.contains('option-div') || element.classList.contains('option-button')) {
                    for (let opt of element.parentElement.children) {
                        if (opt.dataset.answer === 'true' || opt.dataset.number == correctAnswerText || opt.textContent.trim() === correctAnswerText.toString().trim()) {
                            opt.classList.add('correct');
                            break;
                        }
                    }
                } else {
                    const correctAnswerDiv = document.createElement('div');
                    correctAnswerDiv.className = 'correct-answer-feedback';
                    correctAnswerDiv.innerHTML = `<strong>الإجابة الصحيحة:</strong> ${correctAnswerText}`;
                    parent.appendChild(correctAnswerDiv);
                }
            }
            displayNextButton();
        };
    }

    // --- دوال إنشاء الأسئلة (8 أنواع) ---
    function generateChooseNext(pageAyahs, handleResultCallback, optionsCount, isAudio) { if (pageAyahs.length < 2) return null; const startIndex = Math.floor(Math.random() * (pageAyahs.length - 1)); const questionAyah = pageAyahs[startIndex]; const correctNextAyah = pageAyahs[startIndex + 1]; const wrongOptions = shuffleArray(pageAyahs.filter(a => a.number !== correctNextAyah.number && a.number !== questionAyah.number)).slice(0, optionsCount - 1); if (wrongOptions.length < optionsCount - 1) return null; const options = shuffleArray([correctNextAyah, ...wrongOptions]); const questionHTML = `<h3>${isAudio ? 'استمع واختر الآية التالية' : 'ما هي الآية التالية لهذه الآية؟'}</h3>${isAudio ? `<audio controls src="${questionAyah.audio}"></audio>` : `<p class="question-text">${questionAyah.text}</p>`}<hr>${options.map(opt => `<div class="option-div" data-number="${opt.number}">${opt.text}</div>`).join('')}`; const setupListeners = (area) => area.querySelectorAll('.option-div').forEach(el => el.addEventListener('click', () => handleResultCallback(el.dataset.number == correctNextAyah.number, correctNextAyah.text, el))); return { questionHTML, setupListeners }; }
    function generateChoosePrevious(pageAyahs, handleResultCallback, optionsCount, isAudio) { if (pageAyahs.length < 2) return null; const startIndex = Math.floor(Math.random() * (pageAyahs.length - 1)) + 1; const questionAyah = pageAyahs[startIndex]; const correctPreviousAyah = pageAyahs[startIndex - 1]; const wrongOptions = shuffleArray(pageAyahs.filter(a => a.number !== correctPreviousAyah.number && a.number !== questionAyah.number)).slice(0, optionsCount - 1); if (wrongOptions.length < optionsCount - 1) return null; const options = shuffleArray([correctPreviousAyah, ...wrongOptions]); const questionHTML = `<h3>${isAudio ? 'استمع واختر الآية السابقة' : 'ما هي الآية السابقة لهذه الآية؟'}</h3>${isAudio ? `<audio controls src="${questionAyah.audio}"></audio>` : `<p class="question-text">${questionAyah.text}</p>`}<hr>${options.map(opt => `<div class="option-div" data-number="${opt.number}">${opt.text}</div>`).join('')}`; const setupListeners = (area) => area.querySelectorAll('.option-div').forEach(el => el.addEventListener('click', () => handleResultCallback(el.dataset.number == correctPreviousAyah.number, correctPreviousAyah.text, el))); return { questionHTML, setupListeners }; }
    function generateFindIntruder(pageAyahs, intruderAyahs, handleResultCallback, optionsCount) { if (pageAyahs.length < optionsCount - 1 || !intruderAyahs || intruderAyahs.length < 1) return null; const intruderAyah = shuffleArray(intruderAyahs)[0]; const correctOptions = shuffleArray(pageAyahs).slice(0, optionsCount - 1); if (correctOptions.length < optionsCount - 1) return null; const options = shuffleArray([...correctOptions, intruderAyah]); const questionHTML = `<h3>إحدى الآيات التالية ليست من النطاق المحدد. أيها هي؟</h3><hr>${options.map(opt => `<div class="option-div" data-is-intruder="${opt.number === intruderAyah.number}">${opt.text}</div>`).join('')}`; const setupListeners = (area) => area.querySelectorAll('.option-div').forEach(el => el.addEventListener('click', () => handleResultCallback(el.dataset.isIntruder === 'true', intruderAyah.text, el))); return { questionHTML, setupListeners }; }
    function generateCompleteAyah(pageAyahs, handleResultCallback, wordCount, optionsCount) { const validAyahs = pageAyahs.filter(a => a.text.split(' ').length > wordCount); if (validAyahs.length === 0) return null; const questionAyah = shuffleArray(validAyahs)[0]; const words = questionAyah.text.split(' '); const partialText = words.slice(0, words.length - wordCount).join(' '); const correctEnding = words.slice(words.length - wordCount).join(' '); const wrongOptions = shuffleArray(pageAyahs.filter(a => a.number !== questionAyah.number)).slice(0, optionsCount - 1).map(a => a.text.split(' ').slice(-wordCount).join(' ')); if (wrongOptions.length < optionsCount - 1) return null; const options = shuffleArray([correctEnding, ...wrongOptions]); const questionHTML = `<h3>أكمل الآية التالية:</h3><p class="question-text">${partialText} ...</p><hr>${options.map(opt => `<div class="option-div" data-answer="${opt === correctEnding}">${opt}</div>`).join('')}`; const setupListeners = (area) => area.querySelectorAll('.option-div').forEach(el => el.addEventListener('click', () => handleResultCallback(el.dataset.answer === 'true', correctEnding, el))); return { questionHTML, setupListeners }; }
    function generateScrambledWords(pageAyahs, handleResultCallback) { const validAyahs = pageAyahs.filter(a => a.text.split(' ').length >= 4 && a.text.split(' ').length <= 10); if (validAyahs.length === 0) return null; const questionAyah = shuffleArray(validAyahs)[0]; const correctWords = questionAyah.text.split(' '); const scrambledWords = shuffleArray(correctWords); let selectedWords = []; const questionHTML = `<h3>رتب الكلمات التالية لتكوين آية صحيحة:</h3><div class="scrambled-answer" id="scrambled-answer-area"></div><hr><div class="scrambled-options" id="scrambled-options-area">${scrambledWords.map((word, index) => `<button class="scrambled-word" data-index="${index}">${word}</button>`).join('')}</div><button id="scrambled-submit-btn" class="hidden">تحقق من الإجابة</button>`; const setupListeners = (area) => { const optionsArea = area.querySelector('#scrambled-options-area'); const answerArea = area.querySelector('#scrambled-answer-area'); const submitBtn = area.querySelector('#scrambled-submit-btn'); optionsArea.addEventListener('click', e => { if (e.target.classList.contains('scrambled-word') && !e.target.disabled) { selectedWords.push(e.target.textContent); answerArea.textContent = selectedWords.join(' '); e.target.disabled = true; if (selectedWords.length === correctWords.length) submitBtn.classList.remove('hidden'); } }); submitBtn.addEventListener('click', () => handleResultCallback(selectedWords.join(' ') === correctWords.join(' '), correctWords.join(' '), answerArea)); }; return { questionHTML, setupListeners }; }
    function generateOrderSequence(pageAyahs, handleResultCallback, optionsCount) { if (pageAyahs.length < optionsCount) return null; const startIndex = Math.floor(Math.random() * (pageAyahs.length - optionsCount + 1)); const correctSequence = pageAyahs.slice(startIndex, startIndex + optionsCount); const scrambledSequence = shuffleArray(correctSequence); let selectedOrder = []; const questionHTML = `<h3>رتب الآيات التالية حسب تسلسلها الصحيح في المصحف:</h3><div class="sequence-answer" id="sequence-answer-area"></div><hr><div class="sequence-options" id="sequence-options-area">${scrambledSequence.map(ayah => `<button class="sequence-option" data-number="${ayah.number}">${ayah.text}</button>`).join('')}</div>`; const setupListeners = (area) => { const optionsArea = area.querySelector('#sequence-options-area'); const answerArea = area.querySelector('#sequence-answer-area'); optionsArea.addEventListener('click', e => { if (e.target.classList.contains('sequence-option') && !e.target.disabled) { selectedOrder.push(e.target.dataset.number); answerArea.innerHTML += `<div class="option-div">${e.target.textContent}</div>`; e.target.disabled = true; if (selectedOrder.length === optionsCount) { const isCorrect = selectedOrder.join(',') === correctSequence.map(a => a.number).join(','); handleResultCallback(isCorrect, correctSequence.map(a => a.text).join(''), answerArea); } } }); }; return { questionHTML, setupListeners }; }
    function generateFindBoundary(pageAyahs, handleResultCallback, optionsCount, isFirst) { if (state.testParams.type !== 'page' || pageAyahs.length < optionsCount) return null; const correctAnswer = isFirst ? pageAyahs[0] : pageAyahs[pageAyahs.length - 1]; const wrongOptions = shuffleArray(pageAyahs.filter(a => a.number !== correctAnswer.number)).slice(0, optionsCount - 1); if (wrongOptions.length < optionsCount - 1) return null; const options = shuffleArray([correctAnswer, ...wrongOptions]); const questionHTML = `<h3>ما هي ${isFirst ? 'أول' : 'آخر'} آية في هذه الصفحة؟</h3><hr>${options.map(opt => `<div class="option-div" data-number="${opt.number}">${opt.text}</div>`).join('')}`; const setupListeners = (area) => area.querySelectorAll('.option-div').forEach(el => el.addEventListener('click', () => handleResultCallback(el.dataset.number == correctAnswer.number, correctAnswer.text, el))); return { questionHTML, setupListeners }; }
    function generateLocatePosition(pageAyahs, handleResultCallback, optionsCount, isAudio) { if (pageAyahs.length < 1) return null; const questionAyah = shuffleArray(pageAyahs)[0]; const correctPosition = pageAyahs.findIndex(a => a.number === questionAyah.number) + 1; const wrongPositions = []; while (wrongPositions.length < optionsCount - 1) { const randomPos = Math.floor(Math.random() * pageAyahs.length) + 1; if (randomPos !== correctPosition && !wrongPositions.includes(randomPos)) wrongPositions.push(randomPos); } if (wrongPositions.length < optionsCount - 1) return null; const options = shuffleArray([correctPosition, ...wrongPositions]); const questionHTML = `<h3>ما هو الترتيب الرقمي ${isAudio ? 'للآية التي ستستمع إليها' : 'لهذه الآية'} في الصفحة؟</h3>${isAudio ? `<audio controls src="${questionAyah.audio}"></audio>` : `<p class="question-text">${questionAyah.text}</p>`}<hr><div class="options-grid">${options.map(opt => `<button class="option-button" data-answer="${opt}">${opt}</button>`).join('')}</div>`; const setupListeners = (area) => area.querySelectorAll('.option-button').forEach(el => el.addEventListener('click', () => handleResultCallback(el.dataset.answer == correctPosition, correctPosition, el))); return { questionHTML, setupListeners }; }

    const allQuestionGenerators = [
        (p, i, h) => generateChooseNext(p, h, 4, true), (p, i, h) => generateChoosePrevious(p, h, 4, true),
        (p, i, h) => generateFindIntruder(p, i, h, 4), (p, i, h) => generateCompleteAyah(p, h, 2, 4),
        (p, i, h) => generateScrambledWords(p, h), (p, i, h) => generateOrderSequence(p, h, 3),
        (p, i, h) => generateFindBoundary(p, h, 4, Math.random() > 0.5), (p, i, h) => generateLocatePosition(p, h, 4, true),
    ];
    
    // ====================================================================
    // ==      2. محرك التطبيق الرئيسي (Main App Engine)
    // ====================================================================
    const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwon8fU3smsqZsFIKzoPqoeMqhuvJNiDixI1_spvz_cmIgRjLAHe8Hm9Kz74RrZRBSz/exec'; // !!! استبدل هذا الرابط لاحقاً

    // --- اختيار عناصر الواجهة ---
    const mainContent = document.getElementById('main-content');
    const loadingDiv = document.getElementById('loading');
    const navLinks = document.querySelectorAll('.nav-link');
    const pages = document.querySelectorAll('.page-content');
    
    const setupArea = document.getElementById('setup-area');
    const quizArea = document.getElementById('quiz-area');
    const resultArea = document.getElementById('result-area');
    const leaderboardArea = document.getElementById('leaderboard-area');
    const profileArea = document.getElementById('profile-area');

    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const nextQuestionBtn = document.getElementById('next-question-btn');
    const questionContainer = document.getElementById('question-container');
    const progressIndicator = document.getElementById('progress-indicator');
    
    const testTypeSelect = document.getElementById('test-type');
    const testValueGroup = document.getElementById('test-value-group');
    const challengeOptionsGroup = document.getElementById('challenge-options-group');

    const challengeLinkContainer = document.getElementById('challenge-link-container');
    const challengeLinkInput = document.getElementById('challenge-link-input');
    const copyChallengeLinkBtn = document.getElementById('copy-challenge-link-btn');

    // --- إدارة حالة التطبيق ---
    let state = {};
    function resetState() {
        state = { currentUser: '', qari: '', testParams: {}, pageAyahs: [], intruderAyahs: [], questions: [], currentQuestionIndex: 0, score: 0, isChallenge: false };
    }

    // --- نظام التنقل بين الصفحات (Routing) ---
    function navigateTo(targetId) {
        // إخفاء جميع الصفحات
        pages.forEach(page => page.classList.remove('active'));
        
        // إظهار الصفحة المطلوبة
        const targetPage = document.getElementById(targetId);
        if (targetPage) {
            targetPage.classList.add('active');
        }

        // تحديث حالة شريط التنقل
        navLinks.forEach(link => {
            link.classList.toggle('active', link.dataset.target === targetId);
        });

        // استدعاء دوال جلب البيانات للصفحات التي تحتاجها
        if (targetId === 'leaderboard-area') loadLeaderboard();
        if (targetId === 'profile-area') loadProfile();
    }

    // معالج حدث النقر على روابط التنقل (الإصلاح الجوهري)
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            // استخدام e.currentTarget لضمان قراءة data-target من العنصر <a> نفسه
            const targetId = e.currentTarget.dataset.target;

            if (!targetId) return;

            // منطق منع الخروج من الاختبار
            if (quizArea.classList.contains('active')) {
                if (!confirm('هل أنت متأكد من رغبتك في إنهاء الاختبار الحالي والعودة؟')) {
                    return;
                }
                quizArea.classList.remove('active');
                quizArea.style.display = 'none';
            }
            
            navigateTo(targetId);
        });
    });

    // --- معالجات الأحداث الرئيسية ---
    testTypeSelect.addEventListener('change', (e) => {
        const isChallenge = e.target.value === 'challenge';
        testValueGroup.classList.toggle('hidden', isChallenge);
        challengeOptionsGroup.classList.toggle('hidden', !isChallenge);
    });

    startBtn.addEventListener('click', async () => {
        resetState();
        state.currentUser = document.getElementById('name').value.trim();
        if (!state.currentUser) { alert('الرجاء إدخال اسم المستخدم.'); return; }
        localStorage.setItem('quranQuizUser', state.currentUser);

        state.qari = document.getElementById('qari').value;
        const testType = testTypeSelect.value;
        state.isChallenge = testType === 'challenge';

        if (state.isChallenge) {
            const start = document.getElementById('challenge-start').value;
            const end = document.getElementById('challenge-end').value;
            if (!start || !end || +start >= +end) { alert('الرجاء إدخال نطاق آيات صحيح للتحدي.'); return; }
            state.testParams = { type: 'ayah', value: `${start}:${end}`, key: `challenge-${start}-${end}` };
        } else {
            state.testParams = { type: testType, value: document.getElementById('test-value').value, key: `${testType}-${document.getElementById('test-value').value}` };
        }

        mainContent.style.display = 'none';
        loadingDiv.style.display = 'flex';

        try {
            await fetchData();
            generateTestQuestions();
            if (state.questions.length === 0) throw new Error('لم نتمكن من إنشاء أسئلة كافية لهذا النطاق. الرجاء تجربة نطاق آخر.');
            startQuiz();
        } catch (error) {
            alert(`حدث خطأ: ${error.message}`);
        } finally {
            mainContent.style.display = 'block';
            loadingDiv.style.display = 'none';
        }
    });

    nextQuestionBtn.addEventListener('click', () => {
        state.currentQuestionIndex++;
        displayCurrentQuestion();
    });

    restartBtn.addEventListener('click', () => {
        resultArea.style.display = 'none';
        resultArea.classList.remove('active');
        navigateTo('setup-area');
    });

    copyChallengeLinkBtn.addEventListener('click', () => {
        challengeLinkInput.select();
        document.execCommand('copy');
        alert('تم نسخ رابط التحدي!');
    });

    // --- دوال منطق الاختبار ---
    async function fetchData() {
        const textEdition = 'quran-uthmani';
        const audioEdition = state.qari;
        try {
            let url;
            if (state.testParams.type === 'ayah' && state.testParams.value.includes(':')) {
                url = `https://api.alquran.cloud/v1/ayah/${state.testParams.value}/${textEdition}`;
            } else {
                url = `https://api.alquran.cloud/v1/${state.testParams.type}/${state.testParams.value}/${textEdition}`;
            }
            
            const mainResponse = await fetch(url );
            if (!mainResponse.ok) throw new Error(`فشل في جلب نصوص الآيات. رمز الحالة: ${mainResponse.status}`);
            const mainData = await mainResponse.json();
            if (mainData.code !== 200 || !mainData.data) throw new Error('صيغة البيانات النصية المستلمة غير صالحة.');
            
            let textAyahs = Array.isArray(mainData.data) ? mainData.data[0].ayahs : mainData.data.ayahs;

            const audioPromises = textAyahs.map(ayah => fetch(`https://api.alquran.cloud/v1/ayah/${ayah.number}/${audioEdition}` ).then(res => res.json()));
            const audioResults = await Promise.all(audioPromises);

            state.pageAyahs = textAyahs.map((ayah, i) => {
                const audioData = audioResults[i];
                return (audioData.code === 200 && audioData.data.audio) ? { ...ayah, audio: audioData.data.audio } : { ...ayah, audio: null };
            }).filter(ayah => ayah.audio !== null);

            if (state.pageAyahs.length < 3) throw new Error("عدد الآيات المسموعة في هذا النطاق غير كافٍ لإنشاء اختبار.");

            let randomSurahNumber = Math.floor(Math.random() * 114) + 1;
            const intruderUrl = `https://api.alquran.cloud/v1/surah/${randomSurahNumber}/${textEdition}`;
            const intruderResponse = await fetch(intruderUrl );
            if (intruderResponse.ok) {
                const intruderData = await intruderResponse.json();
                if (intruderData.code === 200) state.intruderAyahs = intruderData.data.ayahs;
            }
        } catch (error) {
            console.error("Error in fetchData:", error);
            throw new Error(`حدث خطأ أثناء تحضير البيانات: ${error.message}`);
        }
    }

    function generateTestQuestions() {
        const stats = getUserStats();
        let totalQuestions = 5;
        if (!state.isChallenge) {
            const perfectScoresInBlock = Math.floor((stats[state.testParams.key] || 0) / 10);
            totalQuestions = 5 + (perfectScoresInBlock * 2);
        }

        const handleResult = createHandleResultCallback(() => nextQuestionBtn.classList.remove('hidden'), () => state.score++);

        let attempts = 0;
        const shuffledGenerators = shuffleArray(allQuestionGenerators);
        while (state.questions.length < totalQuestions && attempts < 50) {
            const generator = shuffledGenerators[state.questions.length % shuffledGenerators.length];
            if (generator) {
                const question = generator(state.pageAyahs, state.intruderAyahs, handleResult);
                if (question) state.questions.push(question);
            }
            attempts++;
        }
    }

    function startQuiz() {
        state.currentQuestionIndex = 0;
        state.score = 0;
        pages.forEach(p => p.classList.remove('active'));
        quizArea.style.display = 'block';
        quizArea.classList.add('active');
        nextQuestionBtn.classList.add('hidden');
        displayCurrentQuestion();
    }

    function displayCurrentQuestion() {
        if (state.currentQuestionIndex >= state.questions.length) { endQuiz(); return; }
        progressIndicator.textContent = `السؤال ${state.currentQuestionIndex + 1} من ${state.questions.length}`;
        const question = state.questions[state.currentQuestionIndex];
        questionContainer.innerHTML = question.questionHTML;
        question.setupListeners(questionContainer);
        nextQuestionBtn.classList.add('hidden');
    }

    function endQuiz() {
        quizArea.style.display = 'none';
        quizArea.classList.remove('active');
        resultArea.style.display = 'block';
        resultArea.classList.add('active');

        const scoreEl = document.getElementById('score');
        const feedbackEl = document.getElementById('feedback');
        const isPerfectScore = state.score === state.questions.length;

        scoreEl.textContent = `نتيجتك: ${state.score} من ${state.questions.length}`;
        
        if (state.isChallenge) {
            challengeLinkContainer.classList.remove('hidden');
            const url = new URL(window.location.href);
            url.searchParams.set('challenge', btoa(`${state.testParams.value}`));
            challengeLinkInput.value = url.href;
            feedbackEl.textContent = 'تحدي جاهز للمشاركة!';
        } else if (isPerfectScore && state.questions.length > 0) {
            const stats = getUserStats();
            const oldPerfectScores = stats[state.testParams.key] || 0;
            stats[state.testParams.key] = oldPerfectScores + 1;
            saveUserStats(stats);
            
            const nextMilestone = (Math.floor(oldPerfectScores / 10) + 1) * 10;
            const remainingTests = nextMilestone - (oldPerfectScores + 1);
            
            if ((oldPerfectScores + 1) % 10 === 0) {
                feedbackEl.textContent = `ممتاز! علامة كاملة! لقد أتممت ${oldPerfectScores + 1} اختباراً ناجحاً. في الاختبار القادم، سيزيد عدد الأسئلة إلى ${state.questions.length + 2}!`;
            } else {
                feedbackEl.textContent = `رائع! علامة كاملة. (بقي ${remainingTests} اختبارات ناجحة للوصول إلى المستوى التالي).`;
            }
        } else {
            feedbackEl.textContent = 'حاول مرة أخرى لتحقيق علامة أفضل!';
        }
        
        logResultToSheet();
    }
    
    function getUserStats() { try { const stats = localStorage.getItem(`stats_${state.currentUser}`); return stats ? JSON.parse(stats) : {}; } catch (e) { return {}; } }
    function saveUserStats(stats) { localStorage.setItem(`stats_${state.currentUser}`, JSON.stringify(stats)); }

    // --- دوال لوحة الصدارة والملف الشخصي ---
    async function loadLeaderboard() {
        const container = document.getElementById('leaderboard-table-container');
        container.innerHTML = '<p>جاري تحميل البيانات...</p>';
        try {
            if (WEB_APP_URL === 'YOUR_WEB_APP_URL_HERE') throw new Error('لم يتم تكوين رابط الواجهة الخلفية بعد.');
            const response = await fetch(`${WEB_APP_URL}?action=getLeaderboard`);
            if (!response.ok) throw new Error('فشل تحميل بيانات لوحة الصدارة.');
            const data = await response.json();
            
            if (data.length === 0) {
                container.innerHTML = '<p>لا توجد بيانات لعرضها. كن أول من يحقق علامة كاملة!</p>';
                return;
            }

            let tableHTML = '<table><thead><tr><th>الترتيب</th><th>اسم المستخدم</th><th>العلامات الكاملة</th></tr></thead><tbody>';
            data.forEach((row, index) => {
                tableHTML += `<tr><td class="rank">${index + 1}</td><td>${row.userName}</td><td>${row.perfectScores}</td></tr>`;
            });
            tableHTML += '</tbody></table>';
            container.innerHTML = tableHTML;
        } catch (error) {
            container.innerHTML = `<p style="color: red;">${error.message}</p>`;
        }
    }

    async function loadProfile() {
        const container = document.getElementById('profile-stats-container');
        const badgesContainer = document.getElementById('profile-badges-container');
        const userName = document.getElementById('name').value.trim();
        if (!userName) {
            container.innerHTML = '<p>الرجاء إدخال اسم المستخدم في صفحة الاختبار أولاً لعرض ملفك الشخصي.</p>';
            badgesContainer.innerHTML = '';
            return;
        }
        container.innerHTML = '<p>جاري تحميل إحصائياتك...</p>';
        badgesContainer.innerHTML = '';

        try {
            if (WEB_APP_URL === 'YOUR_WEB_APP_URL_HERE') throw new Error('لم يتم تكوين رابط الواجهة الخلفية بعد.');
            const response = await fetch(`${WEB_APP_URL}?action=getProfile&userName=${encodeURIComponent(userName)}`);
            if (!response.ok) throw new Error('فشل تحميل بيانات ملفك الشخصي.');
            const data = await response.json();

            if (data.error) {
                container.innerHTML = `<p>${data.error}</p>`;
                return;
            }

            const statsHTML = `
                <div class="stat-card"><div class="stat-value">${data.totalTests}</div><div class="stat-label">إجمالي الاختبارات</div></div>
                <div class="stat-card"><div class="stat-value">${data.perfectScores}</div><div class="stat-label">العلامات الكاملة</div></div>
                <div class="stat-card"><div class="stat-value">${data.perfectScoreRate}%</div><div class="stat-label">معدل الإتقان</div></div>
            `;
            container.innerHTML = `<div class="badges-grid">${statsHTML}</div>`;

            let badgesHTML = '';
            data.badges.forEach(badge => {
                badgesHTML += `<div class="badge"><div class="badge-icon">🏆</div><div class="badge-name">${badge}</div></div>`;
            });
            badgesContainer.innerHTML = badgesHTML || '<p>لم تحقق أي أوسمة بعد. أكمل اختبار سورة كاملة بعلامة تامة للحصول على وسام!</p>';

        } catch (error) {
            container.innerHTML = `<p style="color: red;">${error.message}</p>`;
        }
    }

    // --- دوال الاتصال بـ Google Sheets ---
    async function logResultToSheet() {
        if (WEB_APP_URL === 'YOUR_WEB_APP_URL_HERE') { console.warn('لم يتم تكوين رابط Google Sheets.'); return; }
        const dataToLog = { userName: state.currentUser, testParams: { type: state.testParams.type, value: state.testParams.value, mode: state.isChallenge ? 'challenge' : 'random' }, score: state.score, totalQuestions: state.questions.length };
        try {
            await fetch(WEB_APP_URL, { method: 'POST', mode: 'no-cors', cache: 'no-cache', headers: { 'Content-Type': 'application/json' }, redirect: 'follow', body: JSON.stringify(dataToLog) });
        } catch (error) { console.error('فشل إرسال النتيجة إلى Google Sheets:', error); }
    }

    // --- دالة بدء التشغيل ---
    function initialize() {
        if (localStorage.getItem('quranQuizUser')) {
            document.getElementById('name').value = localStorage.getItem('quranQuizUser');
        }

        // التحقق من وجود رابط تحدي عند تحميل الصفحة
        const urlParams = new URLSearchParams(window.location.search);
        const challengeData = urlParams.get('challenge');
        if (challengeData) {
            try {
                const decoded = atob(challengeData);
                const [start, end] = decoded.split(':');
                if (start && end) {
                    document.getElementById('name').value = prompt('أدخل اسمك للمشاركة في التحدي:', localStorage.getItem('quranQuizUser') || '');
                    testTypeSelect.value = 'challenge';
                    testTypeSelect.dispatchEvent(new Event('change'));
                    document.getElementById('challenge-start').value = start;
                    document.getElementById('challenge-end').value = end;
                    startBtn.click();
                    window.history.replaceState({}, document.title, window.location.pathname);
                }
            } catch (e) { console.error('فشل في قراءة رابط التحدي:', e); }
        }
    }

    initialize();
});
