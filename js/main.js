// js/main.js

document.addEventListener('DOMContentLoaded', () => {
    // --- 1. Логика переключения темы со сменой SVG-иконок ---
    const themeToggle = document.getElementById('theme-toggle');
    const html = document.documentElement;

    const sunIconSvg = `<svg class="icon theme-icon" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5"><circle cx="12" cy="12" r="4.625"/><path d="M12 2.75V4.6"/><path d="M12 19.4V21.25"/><path d="M4.6 12L2.75 12"/><path d="M21.25 12L19.4 12"/><path d="M19.194 4.806L17.139 6.685"/><path d="M4.806 4.806L6.861 6.685"/><path d="M6.862 17.139L4.806 19.195"/><path d="M19.194 19.194L17.139 17.139"/></g></svg>`;
    const moonIconSvg = `<svg class="icon theme-icon" width="15" height="15" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5" d="M12 21.25C17.109 21.25 21.25 17.109 21.25 12C21.25 11.572 20.609 11.501 20.387 11.868C19.334 13.61 17.422 14.775 15.238 14.775C11.917 14.775 9.225 12.083 9.225 8.763C9.225 6.578 10.39 4.666 12.132 3.613C12.499 3.391 12.428 2.75 12 2.75C6.891 2.75 2.75 6.891 2.75 12C2.75 17.109 6.891 21.25 12 21.25Z"/></svg>`;

    const savedTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    function applyTheme(theme) {
        html.setAttribute('data-theme', theme);
        if (themeToggle) {
            themeToggle.innerHTML = theme === 'dark' ? sunIconSvg : moonIconSvg;
            themeToggle.setAttribute('aria-label', theme === 'dark' ? 'Включить светлую тему' : 'Включить тёмную тему');
        }
    }

    if (savedTheme === 'dark' || (!savedTheme && systemPrefersDark)) {
        applyTheme('dark');
    } else {
        applyTheme('light');
    }

    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = html.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            localStorage.setItem('theme', newTheme);
            applyTheme(newTheme);
        });
    }

    // --- 2. Универсальное модальное окно (Проекты и Документы) ---
    const modalOverlay = document.createElement('div');
    modalOverlay.className = 'modal-overlay';
    modalOverlay.innerHTML = `
        <div class="modal-card" role="dialog" aria-modal="true" aria-labelledby="modal-title" style="max-width: 820px; max-height: 90vh; overflow-y: auto;">
            <button class="modal-close" aria-label="Закрыть модальное окно">
                <svg class="icon" width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><g fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5"><path d="M18.481 5.525L5.531 18.475"/><path d="M18.475 18.475L5.525 5.525"/></g></svg>
            </button>
            <h2 class="card-title" id="modal-title" style="font-size: var(--text-2xl); margin-top: 4px;"></h2>
            <div class="card-tech" id="modal-tech" style="margin: var(--space-sm) 0 var(--space-md);"></div>
            <div class="modal-body">
                <div id="modal-image-wrapper" style="display: none; margin-bottom: var(--space-md); border-radius: var(--radius-md); overflow: hidden; border: 1px solid var(--border-subtle); background: rgba(0, 0, 0, 0.4); text-align: center;">
                    <img id="modal-image" src="" alt="Документ" style="width: 100%; height: auto; max-height: 70vh; object-fit: contain; display: block; margin: 0 auto;" loading="lazy">
                </div>
                <p class="card-text" id="modal-desc" style="font-size: var(--text-base);"></p>
                <div id="modal-extra" style="color: var(--text-secondary); font-size: var(--text-sm); line-height: 1.6;"></div>
            </div>
        </div>
    `;
    document.body.appendChild(modalOverlay);

    const modalTitle = document.getElementById('modal-title');
    const modalTech = document.getElementById('modal-tech');
    const modalImageWrapper = document.getElementById('modal-image-wrapper');
    const modalImage = document.getElementById('modal-image');
    const modalDesc = document.getElementById('modal-desc');
    const modalExtra = document.getElementById('modal-extra');
    const modalClose = modalOverlay.querySelector('.modal-close');

    function openModal() {
        modalOverlay.classList.add('active');
        document.body.classList.add('modal-open');
        if (modalClose) modalClose.focus();
    }

    function closeModal() {
        modalOverlay.classList.remove('active');
        document.body.classList.remove('modal-open');
        if (modalImage) modalImage.src = '';
    }

    if (modalClose) modalClose.addEventListener('click', closeModal);
    modalOverlay.addEventListener('click', (e) => {
        if (e.target === modalOverlay) closeModal();
    });
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modalOverlay.classList.contains('active')) closeModal();
    });

    // --- 2.1 Открытие проектов в модальном окне ---
    const projectDetails = {
        'РемонтTrack': {
            title: 'РемонтTrack',
            tech: ['Python', 'Aiogram', 'SQLite', 'sentence-transformers'],
            desc: 'Полнофункциональный Telegram-бот для автоматизации учёта ремонтов оборудования на промышленном предприятии.',
            extra: '<strong>Архитектура и особенности:</strong> Реализован семантический поиск неисправностей с использованием эмбеддингов (paraphrase-multilingual-MiniLM-L12-v2), что позволяет находить похожие поломки даже при разной формулировке текста. Ведется строгая ролевая модель доступа (инженеры, слесари, администраторы) и детальная статистика простоев оборудования.'
        },
        'WorkTimeBot': {
            title: 'WorkTimeBot',
            tech: ['Python', 'python-telegram-bot', 'SQLite', 'openpyxl'],
            desc: 'Инструмент автоматизации фиксации рабочего времени и генерации официальных отчетов для бухгалтерии.',
            extra: '<strong>Архитектура и особенности:</strong> Бот парсит сообщения из рабочего чата, автоматически распознавая смены, перерывы и сверхурочные часы сотрудников. С помощью библиотеки openpyxl на выходе формируется готовый табель учета рабочего времени в формате Excel, экономящий часы рутинной работы.'
        },
        'OpenIsland': {
            title: 'OpenIsland',
            tech: ['C# / .NET 10', 'WPF / XAML', 'HLSL Shader', 'xUnit (104 теста)', 'GitHub Actions'],
            desc: 'Нативный Dynamic Island для Windows 10/11 с дизайном Liquid Glass, пружинной физикой и интеграцией ИИ-агентов.',
            extra: '<strong>Архитектура и ключевые модули:</strong><br>' +
            '• <strong>Liquid Glass &amp; 60 fps:</strong> кастомный HLSL-шейдер преломления и физика <code>Morph / RubberStack / JellySlider</code>.<br>' +
            '• <strong>Медиа и система:</strong> SMTC-плеер, живой WASAPI FFT-эквалайзер, погода MET Norway, системный монитор, буфер, OCR и полка файлов.<br>' +
            '• <strong>AI Hub и безопасность:</strong> интеграция с OpenCode, Claude Code и Codex через локальный мост хуков, шифрование токенов через Windows DPAPI и автообновление по SHA-256.<br><br>' +
            '<a href="https://github.com/mmmatveyz/OpenIsland" target="_blank" rel="noopener noreferrer" style="color: var(--accent-secondary); display: inline-flex; align-items: center; gap: 4px; font-weight: 500;"><span style="text-decoration: underline;">Репозиторий OpenIsland на GitHub</span><svg class="icon" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5" d="M6.45 17.55L17.55 6.45M17.55 14.775V6.45H9.225"/></svg></a>'
        },
        'VoltGroup': {
            title: 'VoltGroup',
            tech: ['HTML5 / CSS3 / JS', 'Python / Flask', 'Google Sheets CRM', 'Cloudinary', 'Telegram API'],
            desc: 'Коммерческая веб-платформа (v4.7) для электромонтажа и промавтоматизации в СПб/ЛО с интерактивным DIN-щитом и CRM-ботом.',
            extra: '<strong>Инженерные решения и функционал:</strong><br>' +
            '• <strong>Калькулятор и документы:</strong> расчёт по 81 позиции прайса с автоматической генерацией КП, договора, сметы и акта.<br>' +
            '• <strong>CRM-бот и личный кабинет:</strong> бэкенд на Python/Flask + gspread (Google Таблицы), загрузка фотоотчётов в Cloudinary и сквозная UTM-атрибуция.<br>' +
            '• <strong>Качество и надёжность:</strong> 66 автопроверок перед релизом и чистый статический фронтенд без сборщиков.<br><br>' +
            '<a href="https://voltgroup-spb.ru" target="_blank" rel="noopener noreferrer" style="color: var(--accent-secondary); display: inline-flex; align-items: center; gap: 4px; font-weight: 500;"><span style="text-decoration: underline;">Перейти на voltgroup-spb.ru</span><svg class="icon" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5" d="M6.45 17.55L17.55 6.45M17.55 14.775V6.45H9.225"/></svg></a>'
        },
        'FitnesAssistantBot': {
            title: 'FitnesAssistantBot',
            tech: ['Python 3.12', 'Aiogram 3', 'SQLAlchemy 2', 'SQLite WAL', 'OpenAI SDK', 'ЮKassa / Docker'],
            desc: 'Telegram-бот ИИ-фитнес-тренер и дневник питания с распознаванием еды по фото (Food Vision AI).',
            extra: '<strong>Архитектура и возможности:</strong><br>' +
            '• <strong>AI и аналитика:</strong> анализ блюд по фотографии, подсчёт КБЖУ и воды, генерация персональных планов и графиков веса в PDF/PNG (<code>reportlab</code>, <code>Pillow</code>, <code>Matplotlib</code>).<br>' +
            '• <strong>Надёжность и биллинг:</strong> атомарное списание монет и оплата через ЮKassa / Telegram Stars, планировщик <code>APScheduler</code>, ежедневные WAL-safe бэкапы в Docker на VPS.<br><br>' +
            '<a href="https://t.me/FitnesAssistantBot" target="_blank" rel="noopener noreferrer" style="color: var(--accent-secondary); display: inline-flex; align-items: center; gap: 4px; font-weight: 500;"><span style="text-decoration: underline;">Открыть @FitnesAssistantBot в Telegram</span><svg class="icon" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5" d="M6.45 17.55L17.55 6.45M17.55 14.775V6.45H9.225"/></svg></a>'
        },
        'Дурак Clash': {
            title: 'Дурак Clash',
            tech: ['Python 3.12', 'Aiogram 3', 'SQLAlchemy 2', 'SQLite WAL', 'Playwright + Pillow', 'Docker / Pytest'],
            desc: 'Многопользовательская игра в Подкидного и Переводного Дурака (2–6 игроков) в Telegram-группах через Inline-режим и стикеры.',
            extra: '<strong>Архитектура и особенности:</strong><br>' +
            '• <strong>Стикер-движок:</strong> 2 колоды (208 WebP-стикеров, сгенерированных через Playwright + Pillow), перехват ходов без Mini App и поддержка тем форума <code>(chat_id, thread_id)</code>.<br>' +
            '• <strong>Геймификация и качество:</strong> 30 достижений, стрики, мировой рейтинг <code>/top</code>, работа без прав администратора в группах, 53 pytest-теста и 24/7 работа в Docker.<br><br>' +
            '<a href="https://t.me/DurakClashBot" target="_blank" rel="noopener noreferrer" style="color: var(--accent-secondary); display: inline-flex; align-items: center; gap: 4px; font-weight: 500;"><span style="text-decoration: underline;">Открыть @DurakClashBot в Telegram</span><svg class="icon" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path fill="none" stroke="currentColor" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.5" d="M6.45 17.55L17.55 6.45M17.55 14.775V6.45H9.225"/></svg></a>'
        },
        'AI Knowledge Base': {
            title: 'AI Knowledge Base & tg-kb-inbox',
            tech: ['Python 3.12 stdlib', 'GitHub Contents API', 'Docker Alpine', 'Obsidian Vault', 'AI Agent Skill'],
            desc: 'Приватная Obsidian-база знаний для проектов и ИИ-агентов с круглосуточным Docker-коллектором заметок из Telegram.',
            extra: '<strong>Архитектура и особенности:</strong><br>' +
            '• <strong>Zero-dependency бот:</strong> коллектор <code>tg-kb-inbox</code> написан на чистой стандартной библиотеке Python 3.12 в Docker Alpine.<br>' +
            '• <strong>Пайплайн заметок:</strong> long polling 10 проектных тем (Forum Topics), сохранение текста и фото в репозиторий через GitHub Contents API и подтверждение реакцией в чате.<br>' +
            '• <strong>Контекст для ИИ:</strong> единый граф решений и фиксов в Obsidian с токен-экономичным чтением через <code>_index.md</code>.'
        },
        'Портфолио инженера': {
            title: 'Портфолио инженера',
            tech: ['JavaScript Vanilla', 'Google Apps Script', 'CSS3', 'Яндекс.Метрика'],
            desc: 'Статический сайт-портфолио инженера-электроника с адаптивным интерфейсом и серверлесс-формой обратной связи.',
            extra: '<strong>Архитектура и особенности:</strong> Чистый Frontend на Vanilla JS и CSS без тяжёлых фреймворков, калиброванные тёмная и светлая темы, динамическая фильтрация проектов, модальный просмотр документов и защита формы обратной связи (honeypot + time-gate) на базе Google Apps Script.'
        }
    };

    const projectCardsList = document.querySelectorAll('.projects-grid .card, .projects-grid .bento-card, .projects-grid .project-card, .bento-grid .project-card');
    projectCardsList.forEach(card => {
        card.style.cursor = 'pointer';
        card.addEventListener('click', (e) => {
            if (e.target.closest('a') || e.target.closest('button') || e.target.closest('.segmented-tab-btn') || e.target.closest('.project-tab-btn')) return;

            const titleEl = card.querySelector('.project-title, .card-title');
            if (!titleEl) return;

            const cardKey = Object.keys(projectDetails).find(key => titleEl.textContent.includes(key));

            if (cardKey && projectDetails[cardKey]) {
                const data = projectDetails[cardKey];
                modalTitle.textContent = data.title;
                modalTech.className = 'badge-list';
                modalTech.style.display = 'flex';
                modalTech.innerHTML = data.tech.map(t => `<span class="tag-chip">${t}</span>`).join('');
                modalImageWrapper.style.display = 'none';
                modalDesc.textContent = data.desc;
                modalDesc.style.display = 'block';
                modalExtra.innerHTML = data.extra;

                openModal();
            }
        });
    });

    // --- 2.2 Открытие документов и дипломов в модальном окне ---
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.doc-modal-btn');
        if (btn) {
            e.preventDefault();
            const title = btn.getAttribute('data-doc-title') || 'Документ об образовании';
            const src = btn.getAttribute('data-doc-src') || btn.getAttribute('data-doc-img') || btn.getAttribute('href');
            const desc = btn.getAttribute('data-doc-desc') || '';

            modalTitle.textContent = title;
            modalTech.style.display = 'none';
            modalDesc.textContent = desc;
            modalDesc.style.display = desc ? 'block' : 'none';
            modalExtra.innerHTML = '';

            if (src) {
                modalImage.src = src;
                modalImageWrapper.style.display = 'block';
            } else {
                modalImageWrapper.style.display = 'none';
            }

            openModal();
        }
    });

    // --- Установка текущего года в футере ---
    const yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    // --- 4. Мобильное меню ---
    const menuToggle = document.querySelector('.menu-toggle');
    const nav = document.querySelector('.nav');
    if (menuToggle && nav) {
        menuToggle.addEventListener('click', () => {
            const isActive = nav.classList.toggle('active');
            menuToggle.setAttribute('aria-expanded', isActive);
        });
    }

    // --- 5. Активная ссылка в меню ---
    const currentPath = window.location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
        if (link.getAttribute('href') === currentPath) link.classList.add('active');
    });

    // --- 7. Баннер согласия с Cookie ---
    const cookieBanner = document.getElementById('cookie-banner');
    const acceptCookiesBtn = document.getElementById('accept-cookies');

    if (!localStorage.getItem('cookiesAccepted') && cookieBanner) {
        setTimeout(() => {
            cookieBanner.classList.add('active');
        }, 1000);
    } else if (cookieBanner) {
        cookieBanner.style.display = 'none';
    }

    if (acceptCookiesBtn && cookieBanner) {
        acceptCookiesBtn.addEventListener('click', () => {
            localStorage.setItem('cookiesAccepted', 'true');
            cookieBanner.style.opacity = '0';
            setTimeout(() => {
                cookieBanner.style.display = 'none';
            }, 300);
        });
    }

    // --- Табы внутри карточек проектов ---
    document.querySelectorAll('.card, .bento-card, .project-card').forEach(card => {
        const tabBtns = card.querySelectorAll('.project-tab-btn, .segmented-tab-btn');
        const tabPanes = card.querySelectorAll('.tab-pane');

        tabBtns.forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const targetTab = btn.getAttribute('data-tab');

                tabBtns.forEach(b => b.classList.remove('active'));
                tabPanes.forEach(p => p.classList.remove('active'));

                btn.classList.add('active');
                const activePane = card.querySelector(`.tab-pane[data-pane="${targetTab}"]`);
                if (activePane) activePane.classList.add('active');
            });
        });
    });

    // --- Фильтрация портфолио ---
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.projects-grid .card, .projects-grid .bento-card, .projects-grid .project-card, .bento-grid .project-card');

    function applyFilter(filter) {
        projectCards.forEach(card => {
            const rawCat = card.getAttribute('data-category') || '';
            const categories = rawCat.split(/\s+/);
            if (filter === 'all' || categories.includes(filter)) {
                card.style.display = 'flex';
                setTimeout(() => {
                    card.style.opacity = '1';
                    card.style.transform = 'scale(1)';
                }, 50);
            } else {
                card.style.opacity = '0';
                card.style.transform = 'scale(0.95)';
                setTimeout(() => { card.style.display = 'none'; }, 300);
            }
        });
    }

    if (filterBtns.length > 0) {
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                applyFilter(btn.getAttribute('data-filter'));
            });
        });

        // Initialize active filter on page load if one is marked active
        const initialActiveBtn = document.querySelector('.filter-btn.active');
        if (initialActiveBtn) {
            const initialFilter = initialActiveBtn.getAttribute('data-filter');
            if (initialFilter && initialFilter !== 'all') {
                applyFilter(initialFilter);
            }
        }
    }

    // --- Оптимизация воспроизведения видео при скролле ---
    const projectVideos = document.querySelectorAll('.project-screenshot video, .project-preview-wrapper video');
    if (projectVideos.length > 0 && 'IntersectionObserver' in window) {
        const videoObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                const video = entry.target;
                if (entry.isIntersecting) {
                    video.play().catch(() => {});
                } else {
                    video.pause();
                }
            });
        }, { threshold: 0.15 });

        projectVideos.forEach(video => videoObserver.observe(video));
    }

    // --- 11. Пасхалка: Инженерная консоль диагностики ---
    const logo = document.querySelector('.logo');
    let clickCount = 0;
    let clickTimer;

    if (logo) {
        logo.addEventListener('click', (e) => {
            if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
                e.preventDefault();
            }

            clickCount++;
            clearTimeout(clickTimer);

            if (clickCount >= 5) {
                activateDiagnosticsMode();
                clickCount = 0;
            } else {
                clickTimer = setTimeout(() => { clickCount = 0; }, 400);
            }
        });
    }

    function activateDiagnosticsMode() {
        const terminal = document.createElement('div');
        terminal.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(8, 11, 17, 0.96); color: #34d399; font-family: var(--font-mono); font-size: 1rem;
            padding: 2.5rem; z-index: 999999; box-sizing: border-box; overflow: hidden;
            cursor: pointer; backdrop-filter: blur(12px);
        `;
        document.body.appendChild(terminal);

        const lines = [
            "[SYSTEM DIAGNOSTICS: INITIALIZED]",
            "Checking kernel modules... OK",
            "Connecting to industrial PLC nodes... OK",
            "Sinumerik 840D telemetry stream active.",
            "Loading Telegram bot microservices... OK",
            "Vector search embeddings (MiniLM-L12) loaded.",
            "Status: All systems operational. Designed & built by Matvey Zryachikh.",
            "[Click anywhere to return to interface]"
        ];

        let delay = 0;
        lines.forEach((line, index) => {
            setTimeout(() => {
                const p = document.createElement('p');
                p.style.margin = '8px 0';
                p.textContent = '> ' + line;
                terminal.appendChild(p);
            }, delay);
            delay += (index >= lines.length - 2) ? 900 : 400;
        });

        terminal.addEventListener('click', () => {
            terminal.remove();
        });
    }

    // --- 12. Обработка форм с антиспамом (Honeypot + Time-gate + предотвращение дублирования) ---
    const pageLoadTimestamp = Date.now();

    function setupForm(formId, successMsgText) {
        const form = document.getElementById(formId);
        if (!form) return;

        form.addEventListener('submit', (e) => {
            e.preventDefault();

            // Антиспам-проверка 1: Honeypot ловушка
            const trap = form.querySelector('input[name="_hp_trap"]');
            if (trap && trap.value.trim() !== '') {
                console.warn('Bot submission blocked.');
                form.reset();
                return;
            }

            // Антиспам-проверка 2: Time-gate (блокировка мгновенной бот-отправки)
            if (Date.now() - pageLoadTimestamp < 1500) {
                console.warn('Submission too fast, blocked.');
                return;
            }

            const submitBtn = form.querySelector('button[type="submit"]');
            const originalContent = submitBtn ? submitBtn.innerHTML : '';
            if (submitBtn) {
                submitBtn.textContent = 'Отправка...';
                submitBtn.disabled = true;
            }

            // Удаляем старое сообщение о статусе
            const existingMsg = form.parentNode.querySelector('.form-status-msg');
            if (existingMsg) existingMsg.remove();

            const formData = new FormData(form);

            fetch(form.action, {
                method: 'POST',
                body: formData,
                mode: 'cors'
            }).then(() => {
                const msg = document.createElement('div');
                msg.className = 'form-status-msg card-text mt-sm';
                msg.style.color = '#34d399';
                msg.style.fontFamily = 'var(--font-mono)';
                msg.style.fontSize = 'var(--text-sm)';
                msg.textContent = successMsgText;
                form.parentNode.insertBefore(msg, form.nextSibling);

                form.reset();
                if (submitBtn) {
                    submitBtn.innerHTML = originalContent;
                    submitBtn.disabled = false;
                }
            }).catch(error => {
                console.error('Ошибка отправки:', error);
                const msg = document.createElement('div');
                msg.className = 'form-status-msg card-text mt-sm';
                msg.style.color = '#f87171';
                msg.style.fontFamily = 'var(--font-mono)';
                msg.style.fontSize = 'var(--text-sm)';
                msg.textContent = 'Произошла ошибка при отправке. Пожалуйста, попробуйте еще раз.';
                form.parentNode.insertBefore(msg, form.nextSibling);

                if (submitBtn) {
                    submitBtn.innerHTML = originalContent;
                    submitBtn.disabled = false;
                }
            });
        });
    }

    setupForm('contactForm', 'Сообщение успешно отправлено. Я свяжусь с вами в ближайшее время.');
});
