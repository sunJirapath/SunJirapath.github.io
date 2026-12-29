const root = document.documentElement;
const theme = document.querySelector('#theme');
theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
theme.onclick = () => {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    theme.setAttribute('aria-pressed', root.dataset.theme === 'dark');
    try { localStorage.theme = root.dataset.theme; } catch {}
};

const toggle = document.querySelector('.nav-toggle');
const nav = document.querySelector('.nav-links');
function setMenu(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
}
toggle.onclick = () => setMenu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
    if (event.target !== toggle) setMenu(false);
    const link = event.target.closest('a[href^="#"]');
    if (link) expand(link.hash);
});
function expand(hash) {
    const target = document.getElementById(hash.slice(1));
    const details = target?.closest('details') || target?.querySelector('details');
    if (target?.matches('section, main')) return;
    if (details) details.open = true;
}
expand(location.hash);
window.addEventListener('hashchange', () => expand(location.hash));
root.classList.add('js');

const links = [...nav.querySelectorAll('a')];
function updateScroll() {
    const distance = root.scrollHeight - innerHeight;
    root.style.setProperty('--progress', (distance > 0 ? scrollY / distance * 100 : 0) + '%');
    const current = scrollY >= distance - 2 ? links.at(-1) :
        links.findLast(link => document.querySelector(link.hash).getBoundingClientRect().top < innerHeight * .35);
    links.forEach(link => link.classList.toggle('active', link === current));
}
addEventListener('scroll', updateScroll, { passive:true });
updateScroll();

const caption = document.querySelector('figcaption span');
const original = caption.textContent;
document.querySelectorAll('.node').forEach(node => {
    node.onfocus = node.onmouseenter = node.onclick = () => caption.textContent = node.dataset.info;
    node.onblur = node.onmouseleave = () => caption.textContent = original;
});
const pause = document.querySelector('#pause');
pause.onclick = () => {
    const paused = document.querySelector('figure').classList.toggle('paused');
    pause.textContent = paused ? '▶' : 'Ⅱ';
    pause.setAttribute('aria-label', paused ? 'Resume animation' : 'Pause animation');
};

const message = document.querySelector('[role=status]');
let timer;
document.querySelectorAll('[data-copy]').forEach(button => {
    button.onclick = async () => {
        const value = button.dataset.copy || button.previousElementSibling.querySelector('code:not([hidden])').textContent;
        try {
            await navigator.clipboard.writeText(value.startsWith('#') ? new URL(value, location.href).href : value);
            message.textContent = 'Copied';
        } catch {
            message.textContent = 'Clipboard unavailable';
        }
        clearTimeout(timer);
        timer = setTimeout(() => message.textContent = '', 1800);
    };
});
document.querySelectorAll('select').forEach(select => {
    select.onchange = () => select.parentElement.nextElementSibling.querySelectorAll('code')
        .forEach((code, index) => code.hidden = index !== select.selectedIndex);
});

const dialog = document.querySelector('dialog');
const input = dialog.querySelector('input');
const results = dialog.querySelector('nav');
const items = document.querySelectorAll('main section[id], .case, .oss li[id], .job[id]');
function search() {
    const term = input.value.trim().toLowerCase();
    results.replaceChildren();
    if (term === '418') {
        results.textContent = "HTTP 418 · I’m a teapot. Try Java instead.";
        return;
    }
    for (const item of items) {
        const heading = item.querySelector('h2,h3')?.textContent || item.getAttribute('aria-label');
        const text = item.matches('#work, #experience, #open-source') ? heading : heading + ' ' + item.textContent;
        if (!text.toLowerCase().includes(term)) continue;
        const link = document.createElement('a');
        link.href = '#' + item.id;
        link.textContent = heading;
        link.onclick = () => dialog.close();
        results.append(link);
    }
    if (!results.childElementCount) results.textContent = 'No matches';
}
input.oninput = search;
input.onkeydown = event => {
    if (event.key === 'Enter') {
        event.preventDefault();
        results.querySelector('a')?.click();
    }
};
document.querySelector('#search').onclick = () => {
    input.value = '';
    search();
    dialog.showModal();
};
document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        document.querySelector('#search').click();
    }
    if (event.key === 'Escape') setMenu(false);
});

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const counter = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting) return;
        counter.disconnect();
        const start = performance.now();
        document.querySelectorAll('.metric-num').forEach(el => {
            const label = el.textContent;
            const value = parseInt(label, 10);
            if (value === 1) return;
            function tick(now) {
                const t = Math.max(0, Math.min(1, (now - start) / 650));
                el.textContent = label.replace(/^\d+/, Math.round(value * (1 - (1 - t) ** 3)));
                if (t < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        });
    });
    counter.observe(document.querySelector('.metrics'));
}

for (const project of document.querySelectorAll('#open-source li')) {
    fetch('https://api.github.com/repos/sunJirapath/' + project.id)
        .then(response => response.ok ? response.json() : null)
        .then(repo => {
            if (repo) project.querySelector('.case-meta').append(' · ☆ ' + repo.stargazers_count);
        }).catch(() => {});
}
