/* ═══════════════════════════════════════════════════════════
   KAIQUE LOPES — site remoldado
   Sem dependências (pdf.js só é carregado quando o currículo é aberto).
═══════════════════════════════════════════════════════════ */
(() => {
    'use strict';

    const $  = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => [...r.querySelectorAll(s)];
    const root = document.documentElement;
    const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
    const smooth = t => t * t * (3 - 2 * t);
    const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const behavior = () => (reduce.matches ? 'auto' : 'smooth');

    /* ───────── texto dividido em palavras (títulos animados) ───────── */
    function splitWords(el) {
        if (!el) return [];
        const label = el.getAttribute('aria-label') || (() => {
            const c = el.cloneNode(true);
            c.querySelectorAll('br').forEach(b => b.replaceWith(' '));
            return c.textContent.replace(/\s+/g, ' ').trim();
        })();
        el.setAttribute('aria-label', label);
        let i = 0;
        (function walk(node) {
            [...node.childNodes].forEach(n => {
                if (n.nodeType === 3) {
                    const frag = document.createDocumentFragment();
                    n.textContent.split(/(\s+)/).forEach(part => {
                        if (!part) return;
                        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(' ')); return; }
                        const s = document.createElement('span');
                        s.className = 'w';
                        s.style.setProperty('--i', i++);
                        s.setAttribute('aria-hidden', 'true');
                        s.textContent = part;
                        frag.appendChild(s);
                    });
                    n.replaceWith(frag);
                } else if (n.nodeType === 1 && n.tagName !== 'BR') walk(n);
            });
        })(el);
        return $$('.w', el);
    }
    function splitChars(el) {
        if (!el) return;
        const label = el.textContent.trim();
        el.setAttribute('aria-label', label);
        el.textContent = '';
        [...label].forEach((ch, i) => {
            const s = document.createElement('span');
            s.className = 'ch'; s.style.setProperty('--i', i);
            s.setAttribute('aria-hidden', 'true'); s.textContent = ch;
            el.appendChild(s);
        });
    }
    splitWords($('.hero-title'));
    const pinWords = splitWords($('#pinText'));
    // títulos de seção e e-mail entram palavra por palavra / letra por letra (pelo observador abaixo)
    const heads = $$('.h-lg');
    heads.forEach(h => { h.classList.remove('rv'); splitWords(h); });
    const mail = $('.contact-mail');
    if (mail) { mail.classList.remove('rv'); splitChars(mail); }

    /* ───────── aparecer ao rolar ───────── */
    const rvs = [...$$('.rv'), ...heads, ...(mail ? [mail] : [])];
    if ('IntersectionObserver' in window) {
        const io = new IntersectionObserver(es => es.forEach(e => {
            if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
        }), { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
        rvs.forEach(el => io.observe(el));
    } else rvs.forEach(el => el.classList.add('in'));

    /* ───────── menu (celular) ───────── */
    const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
    $$('a', menu).forEach((a, i) => a.style.setProperty('--i', i));
    function setMenu(open) {
        burger.setAttribute('aria-expanded', String(open));
        burger.setAttribute('aria-label', open ? 'Fechar menu' : 'Abrir menu');
        menu.classList.toggle('open', open);
        menu.setAttribute('aria-hidden', String(!open));
        root.classList.toggle('lock', open);
    }
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    window.matchMedia('(min-width: 900px)').addEventListener('change', e => { if (e.matches) setMenu(false); });

    /* ───────── dock: indicador que desliza + seção atual ───────── */
    const dockLinks = $('#dockLinks'), dockPill = $('.dock-pill');
    const dockItems = $$('a', dockLinks).map(a => ({ a, sec: $(a.getAttribute('href')) })).filter(x => x.sec);
    let activeLink = null, hoverLink = null, pillShown = false;

    function pillTo(a) {
        if (!dockPill) return;
        if (!a || dockLinks.offsetParent === null) { dockPill.style.opacity = '0'; pillShown = false; return; }
        const wr = dockLinks.getBoundingClientRect(), r = a.getBoundingClientRect();
        if (!pillShown) dockPill.style.transition = 'none';     // primeira aparição: nasce no lugar, sem deslizar do zero
        dockPill.style.width = r.width + 'px';
        dockPill.style.transform = 'translateX(' + (r.left - wr.left) + 'px)';
        if (!pillShown) { void dockPill.offsetWidth; dockPill.style.transition = ''; }
        dockPill.style.opacity = '1';
        pillShown = true;
    }
    dockItems.forEach(({ a }) => {
        a.addEventListener('pointerenter', () => { hoverLink = a; pillTo(a); });
        a.addEventListener('focus', () => pillTo(a));
    });
    dockLinks.addEventListener('pointerleave', () => { hoverLink = null; pillTo(activeLink); });
    dockLinks.addEventListener('focusout', () => { if (!hoverLink) pillTo(activeLink); });

    /* ───────── movimento guiado pela rolagem ───────── */
    const pin = $('#home'), stage = $('#pinStage'), heroCopy = $('.hero-copy');
    const steps = $$('.step'), procList = $('.proc-list'), procFill = $('#procFill'), procCount = $('#procCount');
    const tiles = $$('.tile'), chapters = $$('.chapter');
    const motionMQ = window.matchMedia('(prefers-reduced-motion: no-preference)');
    const pinMQ    = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-height: 621px)');
    const stackMQ  = window.matchMedia('(prefers-reduced-motion: no-preference) and (min-width: 1000px) and (min-height: 800px)');
    let curStep = -1;

    function frameNav() {
        nav.classList.toggle('is-scrolled', window.scrollY > 8);
        const y = window.innerHeight * 0.4;
        let cur = null;
        for (const it of dockItems) {
            const r = it.sec.getBoundingClientRect();
            if (r.top <= y && r.bottom > y) { cur = it.a; break; }
        }
        if (cur !== activeLink) {
            activeLink = cur;
            dockItems.forEach(it => it.a.classList.toggle('on', it.a === cur));
            if (!hoverLink) pillTo(cur);
        }
    }

    // sequência fixa: o hero é só texto sobre preto; ao rolar, a foto sobe do rodapé até a tela inteira
    // e a frase se acende palavra por palavra por cima dela
    function framePin() {
        if (!pin || !stage || !pinMQ.matches) return;
        const total = pin.offsetHeight - stage.offsetHeight;
        if (total <= 0) return;
        const p = clamp(-pin.getBoundingClientRect().top / total);
        const e = smooth(clamp(p / 0.4));
        const k = clamp((p - 0.38) / 0.08);
        const f = clamp((p - 0.46) / 0.44) * pinWords.length;
        pin.style.setProperty('--e', e.toFixed(4));
        pin.style.setProperty('--k', k.toFixed(3));
        pinWords.forEach((w, i) => { w.style.opacity = (0.16 + 0.84 * clamp(f - i)).toFixed(3); });
        heroCopy.style.visibility = e > 0.5 ? 'hidden' : '';
    }
    function resetPin() {
        if (!pin) return;
        pin.style.removeProperty('--e'); pin.style.removeProperty('--k');
        pinWords.forEach(w => { w.style.opacity = ''; });
        if (heroCopy) heroCopy.style.visibility = '';
    }

    // processo: destaca a etapa mais próxima do centro da tela
    function frameProcess() {
        if (!procList || !steps.length) return;
        const lr = procList.getBoundingClientRect();
        if (lr.bottom < 0 || lr.top > window.innerHeight) return;
        const mid = window.innerHeight * 0.48;
        let best = 0, bd = Infinity;
        steps.forEach((s, i) => {
            const r = s.getBoundingClientRect();
            const d = Math.abs(r.top + r.height / 2 - mid);
            if (d < bd) { bd = d; best = i; }
        });
        if (best === curStep) return;
        curStep = best;
        steps.forEach((s, i) => s.classList.toggle('on', i === best));
        procCount.textContent = String(best + 1).padStart(2, '0') + ' / ' + String(steps.length).padStart(2, '0');
        procFill.style.width = ((best + 1) / steps.length * 100) + '%';
    }

    // prints dos cartões: leve paralaxe conforme o cartão cruza a tela
    function frameTiles() {
        if (!motionMQ.matches) return;
        const vh = window.innerHeight;
        tiles.forEach(t => {
            const r = t.getBoundingClientRect();
            if (r.bottom < -120 || r.top > vh + 120) return;
            t.style.setProperty('--py', (((r.top + r.height / 2 - vh / 2) / vh) * -34).toFixed(1));
        });
    }
    // cartões da Casa OPOCA: o de baixo recua e escurece quando o próximo sobe por cima
    function frameChapters() {
        if (!stackMQ.matches) return;
        const vh = window.innerHeight;
        chapters.forEach((c, i) => {
            const nx = chapters[i + 1];
            if (!nx) return;
            const t = clamp((vh * 0.95 - nx.getBoundingClientRect().top) / (vh * 0.75));
            c.style.setProperty('--sc', (1 - t * 0.05).toFixed(4));
            c.style.setProperty('--br', (1 - t * 0.32).toFixed(3));
        });
    }
    const clearChapters = () => chapters.forEach(c => { c.style.removeProperty('--sc'); c.style.removeProperty('--br'); });

    const projSec = $('#projetos'), chaptersWrap = $('.chapters');
    const near = (el, m = 240) => {
        if (!el) return false;
        const r = el.getBoundingClientRect();
        return r.bottom > -m && r.top < window.innerHeight + m;
    };

    let ticking = false;
    const frame = () => {
        ticking = false;
        frameNav(); framePin(); frameProcess();
        if (near(projSec)) frameTiles();
        if (near(chaptersWrap)) frameChapters();
    };
    const onScroll = () => { if (!ticking) { ticking = true; requestAnimationFrame(frame); } };
    const remeasure = () => { if (activeLink || hoverLink) pillTo(hoverLink || activeLink); onScroll(); };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', remeasure);
    window.addEventListener('load', remeasure);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(remeasure);
    pinMQ.addEventListener('change', () => { if (!pinMQ.matches) resetPin(); onScroll(); });
    stackMQ.addEventListener('change', () => { if (!stackMQ.matches) clearChapters(); onScroll(); });
    frame();

    /* ───────── efeitos de ponteiro (só mouse, só com movimento permitido) ───────── */
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    if (finePointer.matches && motionMQ.matches) {
        // luz suave que segue o cursor no hero
        pin.addEventListener('pointermove', e => {
            if (!pinMQ.matches) return;
            const r = stage.getBoundingClientRect();
            heroCopy.style.setProperty('--gx', (e.clientX - r.left) + 'px');
            heroCopy.style.setProperty('--gy', (e.clientY - r.top) + 'px');
            heroCopy.classList.add('glow');
        }, { passive: true });
        pin.addEventListener('pointerleave', () => heroCopy.classList.remove('glow'));
        // brilho que segue o cursor nos cartões de projeto
        tiles.forEach(t => t.addEventListener('pointermove', e => {
            const r = t.getBoundingClientRect();
            t.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            t.style.setProperty('--my', (e.clientY - r.top) + 'px');
        }, { passive: true }));
        // botões que puxam levemente em direção ao cursor
        $$('.btn, .contact-links a, .nav-cta').forEach(el => {
            el.addEventListener('pointermove', e => {
                const r = el.getBoundingClientRect();
                el.style.setProperty('--tx', ((e.clientX - (r.left + r.width / 2)) * 0.16).toFixed(1) + 'px');
                el.style.setProperty('--ty', ((e.clientY - (r.top + r.height / 2)) * 0.26).toFixed(1) + 'px');
            }, { passive: true });
            el.addEventListener('pointerleave', () => { el.style.removeProperty('--tx'); el.style.removeProperty('--ty'); });
        });
    }

    /* ───────── perguntas frequentes ───────── */
    $$('.faq-q').forEach(b => b.addEventListener('click', () => {
        const item = b.closest('.faq-item');
        const open = !item.classList.contains('open');
        item.classList.toggle('open', open);
        b.setAttribute('aria-expanded', String(open));
    }));

    /* ───────── orçamento → WhatsApp ───────── */
    (function initBudget() {
        const form = $('#bform');
        if (!form) return;
        const data = { servico: '', prazo: '' };
        const panels = $$('.bstep', form), bars = $$('.bar i', form), count = $('#bCount'), err = $('#bErr');
        let step = 1, ready = false;

        function go(n) {
            step = clamp(n, 1, 4);
            panels.forEach(p => p.classList.toggle('active', +p.dataset.step === step));
            bars.forEach((b, i) => b.classList.toggle('on', i < step));
            count.textContent = '0' + step + ' / 04';
            if (err) err.hidden = true;
            if (ready) {   // teclado/leitor de tela: leva o foco para o novo passo
                const h = $('.bstep.active h3', form);
                if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
            }
        }
        function send() {
            const val = id => ($('#' + id).value || '').trim();
            const nome = val('nome'), contato = val('contato');
            if (!nome || !contato) {
                err.hidden = false;
                (nome ? $('#contato') : $('#nome')).focus();
                return;
            }
            const msg = '*Orçamento via Portfólio*\n\nServiço: ' + data.servico +
                '\nPrazo: ' + data.prazo +
                '\nOrçamento: ' + (val('orcamento') || 'Não informado') +
                '\nNome: ' + nome +
                '\nContato: ' + contato +
                '\nDetalhes: ' + (val('detalhes') || 'Não informado');
            window.open('https://api.whatsapp.com/send?phone=5515996916423&text=' + encodeURIComponent(msg), '_blank', 'noopener');
        }

        form.addEventListener('click', e => {
            const opt = e.target.closest('.opt');
            if (opt) {
                data[opt.dataset.k] = opt.dataset.v;
                $$('.opt', opt.parentElement).forEach(o => o.classList.toggle('chosen', o === opt));
                const from = step;   // clique duplo não pula etapa
                setTimeout(() => { if (step === from) go(from + 1); }, 280);
                return;
            }
            if (e.target.closest('[data-back]')) go(step - 1);
            else if (e.target.closest('[data-next]')) go(step + 1);
            else if (e.target.closest('[data-send]')) send();
        });
        form.addEventListener('submit', e => {
            e.preventDefault();
            if (step === 3) go(4); else if (step === 4) send();
        });
        // Enter avança (o formulário não tem botão de envio nativo)
        form.addEventListener('keydown', e => {
            if (e.key !== 'Enter' || e.isComposing || e.target.tagName === 'TEXTAREA') return;
            const id = e.target.id;
            if (id === 'orcamento') { e.preventDefault(); go(4); }
            else if (id === 'nome') { e.preventDefault(); $('#contato').focus(); }
            else if (id === 'contato') { e.preventDefault(); $('#detalhes').focus(); }
        });
        go(1);
        ready = true;
    })();

    /* ───────── projetos: modal de detalhe ───────── */
    // Edite os textos aqui. O link do botão "Ver projeto no ar" vem do href do cartão no HTML.
    const PROJECTS = {
        bucchino: {
            tagline: 'Site institucional e loja virtual reunidos em um só endereço.',
            about: 'Desenvolvimento do site da Bucchino Autorale, do layout ao código. Uma apresentação institucional da marca integrada a uma loja virtual, pensada para funcionar bem em qualquer tela.',
            explored: [
                'Layout responsivo construído primeiro para o celular.',
                'Identidade visual da marca traduzida em tipografia, cores e hierarquia.',
                'Estrutura de loja virtual integrada ao site institucional.',
                'HTML, CSS e JavaScript puros, sem frameworks.'
            ],
            tags: ['HTML', 'CSS', 'JavaScript', 'Loja virtual', 'Mobile-first']
        },
        dancadivina: {
            tagline: 'Uma página feita para apresentar e lançar cursos com clareza.',
            about: 'Landing page de lançamento de cursos para o programa Dança Divina Integrativa. O foco foi traduzir o trabalho em palavras e imagens e conduzir a pessoa até a ação.',
            explored: [
                'Narrativa da página pensada para o lançamento de cursos.',
                'Tipografia e ritmo de leitura alinhados ao tom do projeto.',
                'Chamadas para ação claras ao longo de toda a página.',
                'Layout responsivo e leve, com HTML, CSS e JavaScript puros.'
            ],
            tags: ['HTML', 'CSS', 'JavaScript', 'Landing page', 'Mobile-first']
        },
        gustavocollins: {
            tagline: 'Um portfólio que deixa a fotografia ser a protagonista.',
            about: 'Site-portfólio para o fotógrafo Gustavo Collins. A interface foi desenhada para dar espaço às imagens e manter a navegação simples, sem competir com o trabalho exibido.',
            explored: [
                'Galeria e grade de imagens responsivas.',
                'Carregamento otimizado para páginas com muitas fotos.',
                'Interface discreta que valoriza o conteúdo visual.',
                'HTML, CSS e JavaScript puros, sem frameworks.'
            ],
            tags: ['HTML', 'CSS', 'JavaScript', 'Portfólio', 'Mobile-first']
        },
        lrsonorizacao: {
            tagline: 'Uma landing page direta para apresentar o serviço e gerar contato.',
            about: 'Landing page da LR Sonorização, criada para apresentar a empresa e facilitar o contato. Estrutura enxuta, carregamento rápido e leitura fácil no celular.',
            explored: [
                'Estrutura enxuta, focada em apresentar o serviço e facilitar o contato.',
                'Layout mobile-first com leitura confortável em telas pequenas.',
                'Identidade visual coerente com o segmento.',
                'HTML, CSS e JavaScript puros, com foco em desempenho.'
            ],
            tags: ['HTML', 'CSS', 'JavaScript', 'Landing page', 'Mobile-first']
        },
        powerpro: {
            tagline: 'Uma landing page para apresentar a plataforma com objetividade.',
            about: 'Landing page do PowerPro, produto da Knob Tecnologia. O objetivo foi explicar a proposta da plataforma de forma clara e organizada, em uma única página.',
            explored: [
                'Organização do conteúdo para explicar um produto digital.',
                'Hierarquia visual que guia a leitura do início ao fim.',
                'Layout responsivo, pensado primeiro para o celular.',
                'HTML, CSS e JavaScript puros, sem frameworks.'
            ],
            tags: ['HTML', 'CSS', 'JavaScript', 'Landing page', 'Mobile-first']
        },
        knobsolar: {
            tagline: 'A presença institucional da Knob Solar na web.',
            about: 'Site institucional da Knob Solar, desenvolvido para apresentar a empresa e seus serviços. Estrutura clara, visual consistente com a marca e boa experiência em qualquer dispositivo.',
            explored: [
                'Estrutura institucional clara, com navegação simples.',
                'Visual consistente com a identidade da marca.',
                'Layout responsivo, pensado primeiro para o celular.',
                'HTML, CSS e JavaScript puros, com foco em desempenho.'
            ],
            tags: ['HTML', 'CSS', 'JavaScript', 'Institucional', 'Mobile-first']
        }
    };

    const cards = $$('.tile-link[data-project]').map(a => ({
        id: a.dataset.project,
        href: a.href,
        title: $('h3', a).textContent,
        date: a.dataset.date,
        img: $('img', a).getAttribute('src'),
        kind: 'HTML · CSS · JavaScript'
    }));

    const pm = $('#projModal');
    const pmOK = !!pm && typeof pm.showModal === 'function';
    let pmLast = null, pmTimer = 0, pmDownOnBackdrop = false;

    function pmFill(c, d) {
        $('#pmEyebrow').textContent = c.kind + ' · ' + c.date;
        $('#pmTitle').textContent = c.title;
        $('#pmTagline').textContent = d.tagline;
        $('#pmAbout').textContent = d.about;
        const shot = $('#pmShot');
        shot.src = c.img;
        shot.alt = 'Prévia do site ' + c.title;
        const list = $('#pmList'), tags = $('#pmTags');
        list.replaceChildren(); tags.replaceChildren();
        d.explored.forEach(t => { const li = document.createElement('li'); li.textContent = t; list.appendChild(li); });
        d.tags.forEach(t => { const li = document.createElement('li'); li.className = 'pm-tag'; li.textContent = t; tags.appendChild(li); });
        $('#pmCta').href = c.href;
        $('.pm-scroll', pm).scrollTop = 0;
    }
    function openProject(id) {
        const c = cards.find(x => x.id === id), d = PROJECTS[id];
        if (!c) return;
        if (!pmOK || !d) { window.open(c.href, '_blank', 'noopener'); return; } // sem suporte: abre o site direto
        clearTimeout(pmTimer);
        pm.classList.remove('is-closing');
        pmFill(c, d);
        pmLast = document.activeElement;
        if (!pm.open) pm.showModal();
        root.classList.add('pm-lock');
    }
    function closeProject(now) {
        if (!pmOK || !pm.open) return;
        clearTimeout(pmTimer);
        if (now) { pm.classList.remove('is-closing'); pm.close(); return; }
        if (pm.classList.contains('is-closing')) return;
        pm.classList.add('is-closing');
        pmTimer = setTimeout(() => { pm.classList.remove('is-closing'); pm.close(); }, 200);
    }
    window.__closeProject = () => closeProject(true);

    if (pmOK) {
        pm.addEventListener('close', () => {
            root.classList.remove('pm-lock');
            if (pmLast && typeof pmLast.focus === 'function') pmLast.focus({ preventScroll: true });
        });
        pm.addEventListener('cancel', e => { e.preventDefault(); closeProject(); });
        pm.addEventListener('pointerdown', e => { pmDownOnBackdrop = e.target === pm; });
        pm.addEventListener('click', e => {
            if (e.target.closest('[data-pm-close]') || (e.target === pm && pmDownOnBackdrop)) closeProject();
        });
    }
    // clique no cartão abre o modal; ctrl/cmd/shift/botão do meio seguem o link normal
    document.addEventListener('click', e => {
        if (!pmOK || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        const a = e.target.closest('.tile-link');
        if (!a || !a.dataset.project || !PROJECTS[a.dataset.project]) return;
        e.preventDefault();
        openProject(a.dataset.project);
    });

    /* ───────── currículo: visualizador (dialog + pdf.js sob demanda) ───────── */
    (function initCvViewer() {
        const cvm = $('#cvModal');
        if (!cvm || typeof cvm.showModal !== 'function') return; // sem <dialog>: os links abrem o PDF em nova aba

        const SRC = cvm.dataset.src;
        // versão fixa; build "legacy" roda em Safari/iOS mais antigos. Para hospedar você mesmo, copie
        // pdf.min.mjs e pdf.worker.min.mjs dessa pasta do pacote pdfjs-dist e aponte PDFJS para a sua pasta.
        const PDFJS = 'https://cdn.jsdelivr.net/npm/pdfjs-dist@5.4.296/legacy/build/';
        const ZOOMS = [1, 1.4, 1.9, 2.6];
        const MAX_PX = 14e6; // teto de pixels por canvas (limite de memória no iOS)

        const body = $('#cvBody'), pages = $('#cvPages'), state = $('#cvState'), stateMsg = $('#cvStateMsg');
        const retry = $('#cvRetry'), pageLbl = $('#cvPage'), zIn = $('#cvZoomIn'), zOut = $('#cvZoomOut');
        const dl = $('#cvDownload'), dlLabel = $('.cvm-dl-label', dl);

        let libP = null, docP = null;
        let sheets = [], tasks = [];
        let zoom = 0, runId = 0, paintedKey = null;
        let last = null, closeTimer = 0, resizeTimer = 0, dlTimer = 0, raf = 0, downOnBackdrop = false;

        const loadLib = () => libP || (libP = import(PDFJS + 'pdf.min.mjs').then(m => {
            m.GlobalWorkerOptions.workerSrc = PDFJS + 'pdf.worker.min.mjs';
            return m;
        }).catch(err => { libP = null; throw err; }));
        const loadDoc = () => docP || (docP = loadLib()
            .then(m => m.getDocument({ url: SRC, isEvalSupported: false }).promise)
            .catch(err => { docP = null; throw err; }));

        const setState = (mode, msg) => {
            state.hidden = !mode;
            state.dataset.mode = mode || '';
            retry.hidden = mode !== 'error';
            if (msg) stateMsg.textContent = msg;
        };
        const cancelTasks = () => { tasks.forEach(t => { try { t.cancel(); } catch (e) {} }); tasks = []; };

        // um canvas por página, já com a proporção certa (layout estável antes de desenhar)
        async function buildSheets(pdf) {
            pages.replaceChildren();
            sheets = [];
            for (let n = 1; n <= pdf.numPages; n++) {
                const page = await pdf.getPage(n);
                const vp = page.getViewport({ scale: 1 });
                const c = document.createElement('canvas');
                c.className = 'cvm-sheet';
                c.style.aspectRatio = vp.width + ' / ' + vp.height;
                c.setAttribute('role', 'img');
                c.setAttribute('aria-label', 'Currículo, página ' + n + ' de ' + pdf.numPages);
                pages.appendChild(c);
                sheets.push({ page, vp, c });
            }
        }
        async function paint(id) {
            const dpr = Math.min(window.devicePixelRatio || 1, 2);
            for (const s of sheets) {
                if (id !== runId) return false;
                const cssW = s.c.clientWidth || body.clientWidth;
                let k = (cssW / s.vp.width) * dpr;
                const px = s.vp.width * s.vp.height * k * k;
                if (px > MAX_PX) k *= Math.sqrt(MAX_PX / px);
                const vp = s.page.getViewport({ scale: k });
                s.c.width = Math.floor(vp.width);
                s.c.height = Math.floor(vp.height);
                const task = s.page.render({ canvas: s.c, viewport: vp });
                tasks.push(task);
                try { await task.promise; }
                catch (e) { if (e && e.name === 'RenderingCancelledException') return false; throw e; }
            }
            return true;
        }
        const keyNow = () => Math.round(body.clientWidth) + '|' + zoom + '|' + (window.devicePixelRatio || 1);

        async function render(rebuild) {
            const key = keyNow();
            if (!rebuild && sheets.length && key === paintedKey) return;
            const id = ++runId;
            cancelTasks();
            paintedKey = null;
            try {
                if (rebuild || !sheets.length) {
                    setState('loading', 'Carregando currículo…');
                    const pdf = await loadDoc();
                    if (id !== runId) return;
                    await buildSheets(pdf);
                    if (id !== runId) return;
                    setState(null);
                    updatePage();
                }
                if (await paint(id)) paintedKey = key;
            } catch (err) {
                if (id !== runId) return;
                console.warn('[cv] pré-visualização indisponível:', err);
                setState('error', 'Não consegui exibir o currículo aqui. Você ainda pode abrir em nova aba ou baixar o PDF.');
            }
        }
        function updatePage() {
            raf = 0;
            if (sheets.length < 2) { pageLbl.textContent = 'PDF'; return; }
            const mid = body.getBoundingClientRect().top + body.clientHeight / 2;
            let cur = 0;
            sheets.forEach((s, i) => { if (s.c.getBoundingClientRect().top <= mid) cur = i; });
            pageLbl.textContent = 'página ' + (cur + 1) + ' / ' + sheets.length;
        }
        body.addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(updatePage); }, { passive: true });

        // zoom mantendo o ponto central da leitura no lugar
        function applyZoom(n) {
            zoom = n;
            pages.style.setProperty('--z', ZOOMS[zoom]);
            zOut.disabled = zoom === 0;
            zIn.disabled = zoom === ZOOMS.length - 1;
        }
        function setZoom(i) {
            const n = clamp(i, 0, ZOOMS.length - 1);
            if (n === zoom) return;
            const cx = (body.scrollLeft + body.clientWidth / 2) / (body.scrollWidth || 1);
            const cy = (body.scrollTop + body.clientHeight / 2) / (body.scrollHeight || 1);
            applyZoom(n);
            body.scrollLeft = cx * body.scrollWidth - body.clientWidth / 2;
            body.scrollTop = cy * body.scrollHeight - body.clientHeight / 2;
            if (sheets.length) render();
        }
        zIn.addEventListener('click', () => setZoom(zoom + 1));
        zOut.addEventListener('click', () => setZoom(zoom - 1));
        cvm.addEventListener('keydown', e => {
            if (e.metaKey || e.ctrlKey || e.altKey) return;
            if (e.key === '+' || e.key === '=') { e.preventDefault(); setZoom(zoom + 1); }
            else if (e.key === '-') { e.preventDefault(); setZoom(zoom - 1); }
            else if (e.key === '0') { e.preventDefault(); setZoom(0); }
        });
        retry.addEventListener('click', () => render(true));

        new ResizeObserver(() => {
            if (!cvm.open || !sheets.length) return;
            clearTimeout(resizeTimer);
            resizeTimer = setTimeout(() => { if (cvm.open) render(); }, 160);
        }).observe(body);

        function open(trigger) {
            if (window.__closeProject) window.__closeProject();
            clearTimeout(closeTimer);
            cvm.classList.remove('is-closing');
            last = trigger || document.activeElement;
            if (!cvm.open) cvm.showModal();
            root.classList.add('cv-lock');
            body.scrollTop = 0; body.scrollLeft = 0;
            applyZoom(0);
            body.focus({ preventScroll: true });
            render();
        }
        function close(now) {
            if (!cvm.open) return;
            clearTimeout(closeTimer);
            if (now) { cvm.classList.remove('is-closing'); cvm.close(); return; }
            if (cvm.classList.contains('is-closing')) return;
            cvm.classList.add('is-closing');
            closeTimer = setTimeout(() => { cvm.classList.remove('is-closing'); cvm.close(); }, 200);
        }
        window.__openCv = () => open();
        window.__closeCv = () => close(true);

        cvm.addEventListener('close', () => {
            root.classList.remove('cv-lock');
            runId++; cancelTasks();
            if (last && typeof last.focus === 'function') last.focus({ preventScroll: true });
        });
        cvm.addEventListener('cancel', e => { e.preventDefault(); close(); });
        cvm.addEventListener('pointerdown', e => { downOnBackdrop = e.target === cvm; });
        cvm.addEventListener('click', e => {
            if (e.target.closest('[data-cv-close]') || (e.target === cvm && downOnBackdrop)) close();
        });

        // feedback do botão de baixar (o download em si é nativo, pelo atributo download)
        dl.addEventListener('click', () => {
            clearTimeout(dlTimer);
            dlLabel.textContent = 'Baixando…';
            dlTimer = setTimeout(() => {
                dlLabel.textContent = 'Baixado ✓';
                dlTimer = setTimeout(() => { dlLabel.textContent = 'Baixar PDF'; }, 2600);
            }, 900);
        });

        // qualquer [data-cv-open] abre o visualizador; ctrl/cmd/shift/botão do meio seguem o link
        document.addEventListener('click', e => {
            if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
            const a = e.target.closest('[data-cv-open]');
            if (!a) return;
            e.preventDefault();
            open(a);
        });

        // pré-aquece pdf.js + PDF na primeira intenção (hover, toque, foco) para abrir já pronto
        let warm = false;
        const prewarm = e => {
            if (warm || !e.target.closest || !e.target.closest('[data-cv-open]')) return;
            warm = true;
            loadDoc().catch(() => { warm = false; });
        };
        ['pointerover', 'touchstart', 'focusin'].forEach(t => document.addEventListener(t, prewarm, { passive: true }));
    })();

    /* ───────── paleta de comandos (Ctrl/⌘ + K) ───────── */
    (function initPalette() {
        const el = $('#cmdk'), input = $('#cmdkInput'), list = $('#cmdkList'), toast = $('#toast');
        if (!el || !input || !list) return;

        const EMAIL = 'kaiquelopes.dev@gmail.com';
        const WHATS = 'https://api.whatsapp.com/send?phone=5515996916423&text=' + encodeURIComponent('Olá! Vim pelo site!');
        const goTo = sel => () => { const t = $(sel); if (t) t.scrollIntoView({ behavior: behavior() }); };
        const openUrl = url => () => window.open(url, '_blank', 'noopener');

        let toastTimer;
        function showToast(msg) {
            toast.textContent = msg;
            toast.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toast.classList.remove('show'), 2200);
        }
        async function copyEmail() {
            try { await navigator.clipboard.writeText(EMAIL); showToast('E-mail copiado ✓'); }
            catch (_) {
                const t = document.createElement('textarea');
                t.value = EMAIL; t.style.cssText = 'position:fixed;opacity:0;top:0;left:0';
                document.body.appendChild(t); t.select();
                let ok = false;
                try { ok = document.execCommand('copy'); } catch (__) {}
                t.remove();
                showToast(ok ? 'E-mail copiado ✓' : EMAIL);
            }
        }
        const viewCv = () => { if (window.__openCv) window.__openCv(); else window.open('docs/Kaique-Lopes-CV.pdf', '_blank', 'noopener'); };
        const downloadCv = () => {
            const a = document.createElement('a');
            a.href = 'docs/Kaique-Lopes-CV.pdf'; a.download = 'Kaique-Lopes-CV.pdf';
            document.body.appendChild(a); a.click(); a.remove();
            showToast('Baixando o currículo…');
        };

        const commands = [
            { g: 'Navegar', icon: '↑', label: 'Início',       hint: 'topo',          kw: 'home hero topo',                    run: () => window.scrollTo({ top: 0, behavior: behavior() }) },
            { g: 'Navegar', icon: '#', label: 'Sobre',        hint: 'quem sou',      kw: 'bio about kaique',                  run: goTo('#about') },
            { g: 'Navegar', icon: '#', label: 'Projetos',     hint: 'trabalhos',     kw: 'portfolio cases trabalhos sites',   run: goTo('#projetos') },
            { g: 'Navegar', icon: '#', label: 'Processo',     hint: 'como funciona', kw: 'etapas metodologia passos',         run: goTo('#processo') },
            { g: 'Navegar', icon: '#', label: 'Casa OPOCA',   hint: 'além da tela',  kw: 'trajetoria opoca cultura batuque',  run: goTo('#alem-da-tela') },
            { g: 'Navegar', icon: '#', label: 'Depoimentos',  hint: 'clientes',      kw: 'avaliacoes feedback opiniao',       run: goTo('#testimonials') },
            { g: 'Navegar', icon: '#', label: 'Perguntas',    hint: 'faq',           kw: 'faq duvidas respostas',             run: goTo('#faq') },
            { g: 'Navegar', icon: '#', label: 'Orçamento',    hint: '4 perguntas',   kw: 'proposta preco cotacao contratar',  run: goTo('#budget-section') },
            { g: 'Navegar', icon: '#', label: 'Contato',      hint: 'e-mail e redes', kw: 'contato email redes',              run: goTo('#contato-section') },

            ...cards.map((c, i) => ({ g: 'Projetos', icon: String(i + 1), label: c.title, hint: c.date, kw: 'projeto case site ' + c.kind, run: () => openProject(c.id) })),
            { g: 'Projetos', icon: '?', label: 'Projeto aleatório', hint: 'surpreenda-me', kw: 'random sorte acaso', run: () => openProject(cards[Math.floor(Math.random() * cards.length)].id) },

            { g: 'Ações', icon: '↗', label: 'Ver currículo',      hint: 'visualizar',  kw: 'curriculo cv resume ver visualizar pdf abrir', run: viewCv },
            { g: 'Ações', icon: '↓', label: 'Baixar currículo',   hint: 'PDF',         kw: 'curriculo cv resume download baixar pdf',      run: downloadCv },
            { g: 'Ações', icon: '↗', label: 'Falar no WhatsApp',  hint: 'abre a conversa', kw: 'zap whats contato mensagem chat',          run: openUrl(WHATS) },
            { g: 'Ações', icon: '@', label: 'Enviar e-mail',      hint: 'abre o app',  kw: 'email mail contato gmail',                     run: () => { window.location.href = 'mailto:' + EMAIL; } },
            { g: 'Ações', icon: '⎘', label: 'Copiar e-mail',      hint: 'copia',       kw: 'email mail copiar clipboard',                  run: copyEmail },

            { g: 'Redes', icon: '↗', label: 'GitHub',    hint: '@oKaiquelopes', kw: 'codigo repositorios git',     run: openUrl('https://github.com/oKaiquelopes') },
            { g: 'Redes', icon: '↗', label: 'LinkedIn',  hint: 'perfil',        kw: 'linkedin rede profissional',  run: openUrl('https://www.linkedin.com/in/kaique-lopes-779450263/') },
            { g: 'Redes', icon: '↗', label: 'Instagram', hint: '@kaique.exe',   kw: 'insta redes social',          run: openUrl('https://www.instagram.com/kaique.exe/') }
        ];
        commands.forEach(c => { c._n = norm(c.label + ' ' + c.kw + ' ' + c.g); });

        let items = [], active = 0, lastFocus = null;

        function mark(label, tokens) {
            const n = norm(label), m = new Array(label.length).fill(false);
            tokens.forEach(t => {
                let i = n.indexOf(t);
                while (i > -1) { for (let k = i; k < i + t.length; k++) m[k] = true; i = n.indexOf(t, i + t.length); }
            });
            const frag = document.createDocumentFragment();
            let buf = '', on = false;
            const flush = () => {
                if (!buf) return;
                const node = document.createElement(on ? 'mark' : 'span');
                node.textContent = buf; frag.appendChild(node); buf = '';
            };
            for (let i = 0; i < label.length; i++) { if (m[i] !== on) { flush(); on = m[i]; } buf += label[i]; }
            flush();
            return frag;
        }
        function setActive(i, scroll) {
            const rows = $$('.cmdk-item', list);
            if (rows[active]) { rows[active].classList.remove('is-active'); rows[active].setAttribute('aria-selected', 'false'); }
            active = i;
            const row = rows[i];
            if (!row) return;
            row.classList.add('is-active'); row.setAttribute('aria-selected', 'true');
            input.setAttribute('aria-activedescendant', row.id);
            if (scroll) row.scrollIntoView({ block: 'nearest' });
        }
        function render() {
            const tokens = norm(input.value).split(/\s+/).filter(Boolean);
            items = commands.filter(c => tokens.every(t => c._n.includes(t)));
            list.replaceChildren();
            if (!items.length) {
                const d = document.createElement('div');
                d.className = 'cmdk-empty'; d.textContent = 'Nada encontrado.';
                list.appendChild(d); active = 0; return;
            }
            let g = '';
            items.forEach((c, i) => {
                if (c.g !== g) {
                    g = c.g;
                    const h = document.createElement('div');
                    h.className = 'cmdk-group'; h.setAttribute('role', 'presentation'); h.textContent = g;
                    list.appendChild(h);
                }
                const row = document.createElement('div');
                row.className = 'cmdk-item'; row.id = 'cmdk-' + i;
                row.setAttribute('role', 'option'); row.setAttribute('aria-selected', 'false');
                const ic = document.createElement('span'); ic.className = 'cmdk-ic'; ic.setAttribute('aria-hidden', 'true'); ic.textContent = c.icon;
                const lb = document.createElement('span'); lb.className = 'cmdk-label'; lb.appendChild(mark(c.label, tokens));
                const ht = document.createElement('span'); ht.className = 'cmdk-hint'; ht.textContent = c.hint;
                row.append(ic, lb, ht);
                row.addEventListener('mousemove', () => { if (active !== i) setActive(i); });
                row.addEventListener('click', () => run(i));
                list.appendChild(row);
            });
            setActive(0);
        }
        function run(i) {
            const c = items[i];
            if (!c) return;
            close();
            setTimeout(c.run, 140);
        }
        function open() {
            if ($('dialog[open]')) return;
            setMenu(false);
            lastFocus = document.activeElement;
            input.value = '';
            render();
            el.classList.add('open'); el.setAttribute('aria-hidden', 'false');
            root.classList.add('lock');
            setTimeout(() => input.focus(), 30);
        }
        function close() {
            if (!el.classList.contains('open')) return;
            el.classList.remove('open'); el.setAttribute('aria-hidden', 'true');
            root.classList.remove('lock');
            if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
        }

        input.addEventListener('input', render);
        input.addEventListener('keydown', e => {
            if (e.key === 'ArrowDown') { e.preventDefault(); setActive((active + 1) % items.length, true); }
            else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((active - 1 + items.length) % items.length, true); }
            else if (e.key === 'Enter') { e.preventDefault(); run(active); }
            else if (e.key === 'Tab') e.preventDefault();   // foco fica preso no campo de busca
        });
        el.addEventListener('click', e => { if (e.target.closest('[data-cmdk-close]')) close(); });
        document.addEventListener('click', e => { if (e.target.closest('[data-cmdk-open]')) open(); });
        document.addEventListener('keydown', e => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                el.classList.contains('open') ? close() : open();
            } else if (e.key === 'Escape') {
                if (el.classList.contains('open')) close();
                else if (menu.classList.contains('open')) setMenu(false);
            }
        });
    })();

    /* ───────── ano do rodapé ───────── */
    $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });

    /* ───────── relógio (São Paulo) ───────── */
    (function clock() {
        const els = $$('[data-clock]');
        if (!els.length) return;
        let f;
        try { f = new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit', timeZone: 'America/Sao_Paulo' }); } catch (e) { return; }
        const tick = () => { const s = f.format(new Date()); els.forEach(el => { el.textContent = s; }); };
        tick(); setInterval(tick, 30000);
    })();
})();