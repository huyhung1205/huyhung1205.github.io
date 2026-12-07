(() => {
    'use strict';

    const GITHUB_USER = 'huyhung1205';
    const GITHUB_API_URL = `https://api.github.com/users/${GITHUB_USER}/repos?sort=updated&per_page=100`;
    const CACHE_KEY = 'hh_github_repos_cache_v2';
    const CACHE_TTL_MS = 15 * 60 * 1000;
    const IGNORED_REPOS = ['huyhung1205', 'huyhung1205.github.io'];
    const THEME_KEY = 'hh_portfolio_theme';

    const FALLBACK_REPOS = [
        {
            name: 'esp8266-ws2812b-controller',
            description: 'ESP8266 firmware & offline Web UI for WS2812B LED rings using FastLED, with 26 effects, Ring Clock, EEPROM config, Web Flasher, and OTA.',
            language: 'C++',
            html_url: 'https://github.com/huyhung1205/esp8266-ws2812b-controller',
            fork: false,
            updated_at: '2026-12-07T07:47:16Z'
        },
        {
            name: 'lumina-photobooth',
            description: 'Browser-based online photobooth studio featuring real-time filters, frames, stickers, and client-side downloads.',
            language: 'TypeScript',
            html_url: 'https://github.com/huyhung1205/lumina-photobooth',
            fork: false,
            updated_at: '2026-12-04T17:22:15Z'
        },
        {
            name: 'dev-academy',
            description: 'A modern learning platform for programming, software engineering and computer science education.',
            language: 'HTML',
            html_url: 'https://github.com/huyhung1205/dev-academy',
            fork: false,
            updated_at: '2026-10-17T00:16:30Z'
        },
        {
            name: 'iot-lib',
            description: 'Thư viện hỗ trợ phát triển các dự án IoT, cung cấp module, driver và tích hợp giao thức MQTT, HTTP, CoAP.',
            language: 'C++',
            html_url: 'https://github.com/huyhung1205/iot-lib',
            fork: false,
            updated_at: '2026-08-30T14:27:42Z'
        },
        {
            name: 'iot-automated-fire-extinguisher',
            description: 'IoT-based automated fire monitoring and directed extinguishing system using ESP32, multi-sensor fusion, and Android/Firebase.',
            language: 'Java',
            html_url: 'https://github.com/huyhung1205/iot-automated-fire-extinguisher',
            fork: false,
            updated_at: '2026-06-13T07:03:04Z'
        },
        {
            name: '65131182-AndroidProgramming',
            description: 'Repository lưu trữ code, tài liệu và bài lab của môn học Android Programming (Native).',
            language: 'Java',
            html_url: 'https://github.com/huyhung1205/65131182-AndroidProgramming',
            fork: false,
            updated_at: '2026-05-10T15:52:19Z'
        },
        {
            name: 'HP40A-Firmware-Flasher',
            description: 'Firmware flashing tool for HP40A AndroidTV/Set-top Box devices with bootloader and USB drivers.',
            language: null,
            html_url: 'https://github.com/huyhung1205/HP40A-Firmware-Flasher',
            fork: false,
            updated_at: '2026-04-23T04:44:53Z'
        },
        {
            name: 'cam_vib_zoomnx',
            description: 'Ứng dụng điều khiển camera realtime trên Jetson Orin NX, tối ưu cho streaming và zoom quang học.',
            language: 'Python',
            html_url: 'https://github.com/huyhung1205/cam_vib_zoomnx',
            fork: false,
            updated_at: '2026-04-06T14:22:44Z'
        },
        {
            name: 'ntu-admission-portal',
            description: 'Online Admission Management System for Nha Trang University (.NET Framework, ASP.NET).',
            language: 'HTML',
            html_url: 'https://github.com/huyhung1205/ntu-admission-portal',
            fork: false,
            updated_at: '2026-01-21T02:57:15Z'
        }
    ];

    let toastTimer = null;

    function initTheme() {
        const saved = localStorage.getItem(THEME_KEY);
        const theme = saved === 'light' ? 'light' : 'dark';
        applyTheme(theme);

        const toggleBtn = document.getElementById('theme-toggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', () => {
                const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
                applyTheme(next);
                localStorage.setItem(THEME_KEY, next);
            });
        }
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        const icon = document.getElementById('theme-icon');
        if (icon) {
            icon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
        }
    }

    function initNavigation() {
        const menuToggle = document.getElementById('menu-toggle');
        const navMenu = document.getElementById('nav-menu');
        const menuIcon = document.getElementById('menu-icon');
        const navLinks = document.querySelectorAll('.nav__link');

        if (menuToggle && navMenu) {
            menuToggle.addEventListener('click', () => {
                const isOpen = navMenu.classList.toggle('open');
                menuToggle.setAttribute('aria-expanded', String(isOpen));
                if (menuIcon) {
                    menuIcon.className = isOpen ? 'fas fa-times' : 'fas fa-bars';
                }
            });

            navLinks.forEach((link) => {
                link.addEventListener('click', () => {
                    navMenu.classList.remove('open');
                    menuToggle.setAttribute('aria-expanded', 'false');
                    if (menuIcon) menuIcon.className = 'fas fa-bars';
                });
            });
        }

        const sections = document.querySelectorAll('main section[id]');
        if ('IntersectionObserver' in window && sections.length) {
            const observer = new IntersectionObserver(
                (entries) => {
                    entries.forEach((entry) => {
                        if (entry.isIntersecting) {
                            const id = entry.target.getAttribute('id');
                            navLinks.forEach((link) => {
                                link.classList.toggle('active', link.getAttribute('href') === `#${id}`);
                            });
                        }
                    });
                },
                { rootMargin: '-30% 0px -60% 0px' }
            );
            sections.forEach((sec) => observer.observe(sec));
        }
    }

    function initCopyEmail() {
        const buttons = document.querySelectorAll('.copy-email-btn');
        buttons.forEach((btn) => {
            btn.addEventListener('click', async () => {
                const email = btn.getAttribute('data-email') || 'hunghuy0925@gmail.com';
                try {
                    if (navigator.clipboard && navigator.clipboard.writeText) {
                        await navigator.clipboard.writeText(email);
                    } else {
                        const input = document.createElement('input');
                        input.value = email;
                        document.body.appendChild(input);
                        input.select();
                        document.execCommand('copy');
                        document.body.removeChild(input);
                    }
                    showToast(`Đã sao chép: ${email}`);
                } catch {
                    showToast(`Email: ${email}`);
                }
            });
        });
    }

    function showToast(message) {
        const toast = document.getElementById('toast');
        const msgEl = document.getElementById('toast-message');
        if (!toast || !msgEl) return;

        msgEl.textContent = message;
        toast.classList.add('show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => {
            toast.classList.remove('show');
        }, 2600);
    }

    function escapeHtml(str) {
        if (!str) return '';
        return String(str)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    }

    function normalizeRepos(repos) {
        return repos
            .filter((repo) => repo && repo.name && !IGNORED_REPOS.includes(repo.name.toLowerCase()))
            .sort((a, b) => {
                if (Boolean(a.fork) !== Boolean(b.fork)) {
                    return a.fork ? 1 : -1;
                }
                return new Date(b.updated_at || 0) - new Date(a.updated_at || 0);
            });
    }

    function renderRepos(repos) {
        const list = document.getElementById('repo-list');
        if (!list) return;

        list.innerHTML = repos
            .map((repo) => {
                const name = escapeHtml(repo.name);
                const desc = repo.description
                    ? escapeHtml(repo.description)
                    : 'Public repository trên GitHub.';
                const lang = repo.language ? escapeHtml(repo.language) : '—';
                const url = escapeHtml(repo.html_url);

                return `
                    <article class="repo-row">
                        <div class="repo-row__info">
                            <h4 class="repo-row__name">${name}</h4>
                            <p class="repo-row__desc">${desc}</p>
                        </div>
                        <div class="repo-row__right">
                            <span class="repo-row__lang">${lang}</span>
                            <a href="${url}" target="_blank" rel="noopener noreferrer" class="repo-row__link">
                                <span>GitHub</span>
                                <i class="fas fa-arrow-up-right-from-square" aria-hidden="true"></i>
                            </a>
                        </div>
                    </article>
                `;
            })
            .join('');
    }

    function setReposStatus(text) {
        const el = document.getElementById('repos-status');
        if (el) el.textContent = text;
    }

    async function loadRepos() {
        try {
            const cachedRaw = localStorage.getItem(CACHE_KEY);
            if (cachedRaw) {
                const cached = JSON.parse(cachedRaw);
                if (cached && Array.isArray(cached.data) && Date.now() - cached.timestamp < CACHE_TTL_MS) {
                    const repos = normalizeRepos(cached.data);
                    renderRepos(repos);
                    setReposStatus(`${repos.length} repositories · cached`);
                    return;
                }
            }
        } catch {
            // Ignore malformed cache
        }

        try {
            const response = await fetch(GITHUB_API_URL, {
                headers: { Accept: 'application/vnd.github+json' }
            });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            const data = await response.json();
            if (!Array.isArray(data)) throw new Error('Invalid response');

            try {
                localStorage.setItem(CACHE_KEY, JSON.stringify({ timestamp: Date.now(), data }));
            } catch {
                // Ignore storage quota issues
            }

            const repos = normalizeRepos(data);
            renderRepos(repos);
            setReposStatus(`${repos.length} repositories · GitHub API`);
        } catch {
            const repos = normalizeRepos(FALLBACK_REPOS);
            renderRepos(repos);
            setReposStatus(`${repos.length} repositories · offline snapshot`);
        }
    }

    document.addEventListener('DOMContentLoaded', () => {
        const yearEl = document.getElementById('current-year');
        if (yearEl) yearEl.textContent = String(new Date().getFullYear());

        initTheme();
        initNavigation();
        initCopyEmail();
        loadRepos();
    });
})();
