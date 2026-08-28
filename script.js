/**
 * Copa do Mundo 2026 — Jogo da Memoria
 * Disciplina: Algoritmos e Tecnicas de Programacao (ATP)
 * 
 * Integrantes:
 *   - Renato Monteiro
 *   - Fernando Jorge da Silva Machado
 *   - Marco Antonio de Oliveira Jascolka
 *   - Ithalo Pimentel de Santana
 */

const CONFIG = {
    facil:  { cols: 3, rows: 2, time: 90 },
    medio:  { cols: 4, rows: 3, time: 90 },
    dificil: { cols: 6, rows: 4, time: 90 }
};

const NIVEL_NOME = { facil: 'Fácil', medio: 'Médio', dificil: 'Difícil' };

const JOGADORES = [
    'alisson', 'danilo', 'marquinhos', 'gabriel-magalhaes',
    'casemiro', 'bruno-guimaraes', 'lucas-paqueta',
    'neymar', 'vini-jr', 'endrick', 'rayan', 'matheus-cunha'
];

const PARES_POR_NIVEL = { facil: 3, medio: 6, dificil: 12 };

const JOGADORES_INFO = {
    'alisson': { nome: 'Alisson', pos: 'GOL' },
    'danilo': { nome: 'Danilo', pos: 'DEF' },
    'marquinhos': { nome: 'Marquinhos', pos: 'DEF' },
    'gabriel-magalhaes': { nome: 'Gabriel Magalhaes', pos: 'DEF' },
    'casemiro': { nome: 'Casemiro', pos: 'MEI' },
    'bruno-guimaraes': { nome: 'Bruno Guimaraes', pos: 'MEI' },
    'lucas-paqueta': { nome: 'Lucas Paqueta', pos: 'MEI' },
    'neymar': { nome: 'Neymar', pos: 'ATA' },
    'vini-jr': { nome: 'Vini Jr', pos: 'ATA' },
    'endrick': { nome: 'Endrick', pos: 'ATA' },
    'rayan': { nome: 'Rayan', pos: 'ATA' },
    'matheus-cunha': { nome: 'Matheus Cunha', pos: 'ATA' }
};

const CORES_CONFETE = ['#ffcc29', '#07331f', '#1351a8', '#c0392b', '#ffffff', '#d9a900'];

var estado = {
    nivel: 'facil',
    cartas: [],
    viradas: [],
    paresEncontrados: 0,
    totalPares: 0,
    tentativas: 0,
    timer: null,
    segundosRestantes: 0,
    segundosDecorridos: 0,
    bloqueado: false,
    tempoTotal: 0,
    tentativasTotal: 0,
    speedrun: false
};

function img(id) {
    return './images/cards/' + id + '.png';
}

function tocar(el) {
    if (!el) return;
    el.currentTime = 0;
    el.volume = 0.35;
    var p = el.play();
    if (p && p.catch) p.catch(function(){});
}

function pararTimer() {
    clearInterval(estado.timer);
    estado.timer = null;
}

function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = arr[i];
        arr[i] = arr[j];
        arr[j] = t;
    }
    return arr;
}

function gerarCartas() {
    var qtd = PARES_POR_NIVEL[estado.nivel];
    var pool = shuffle(JOGADORES.slice());
    var nomes = pool.slice(0, qtd);
    var baralho = [];
    for (var i = 0; i < nomes.length; i++) {
        baralho.push(nomes[i]);
        baralho.push(nomes[i]);
    }
    shuffle(baralho);
    estado.cartas = baralho.map(function(id, i) {
        return { id: id, idx: i, virada: false, encontrada: false };
    });
    estado.totalPares = qtd;
    estado.paresEncontrados = 0;
    estado.tentativas = 0;
    estado.viradas = [];
    estado.bloqueado = false;
}

function criarGrid() {
    var grid = document.getElementById('grid');
    grid.innerHTML = '';
    grid.className = 'grid grid-' + estado.nivel;

    for (var i = 0; i < estado.cartas.length; i++) {
        var c = document.createElement('div');
        c.className = 'card';
        c.dataset.idx = i;

        var inner = document.createElement('div');
        inner.className = 'card-inner';

        var front = document.createElement('div');
        front.className = 'face front';
        front.style.backgroundImage = 'url(' + img(estado.cartas[i].id) + ')';

        var back = document.createElement('div');
        back.className = 'face back';

        inner.appendChild(front);
        inner.appendChild(back);
        c.appendChild(inner);
        grid.appendChild(c);
    }
}

function virarCarta(idx) {
    if (estado.bloqueado) return;
    var carta = estado.cartas[idx];
    if (carta.virada || carta.encontrada) return;
    if (estado.viradas.length >= 2) return;

    carta.virada = true;
    estado.viradas.push(idx);
    document.querySelector('.card[data-idx="' + idx + '"]').classList.add('is-flipped');
    tocar(document.getElementById('audio-flip'));

    if (estado.viradas.length === 2) {
        estado.bloqueado = true;
        estado.tentativas++;
        document.getElementById('attempts').textContent = estado.tentativas;
        var delay = estado.speedrun ? 250 : 600;
        setTimeout(verificar, delay);
    }
}

function verificar() {
    var i1 = estado.viradas[0];
    var i2 = estado.viradas[1];
    var c1 = estado.cartas[i1];
    var c2 = estado.cartas[i2];
    var e1 = document.querySelector('.card[data-idx="' + i1 + '"]');
    var e2 = document.querySelector('.card[data-idx="' + i2 + '"]');

    if (c1.id === c2.id) {
        c1.encontrada = true;
        c2.encontrada = true;
        estado.paresEncontrados++;
        e1.classList.add('is-sticking');
        e2.classList.add('is-sticking');
        tocar(document.getElementById('audio-match'));
        atualizarPares();
        estado.viradas = [];
        if (estado.speedrun) estado.bloqueado = false;

        var colarDelay = estado.speedrun ? 200 : 500;
        setTimeout(function() {
            e1.classList.remove('is-sticking');
            e1.classList.add('is-matched');
            e2.classList.remove('is-sticking');
            e2.classList.add('is-matched');
            if (!estado.speedrun) estado.bloqueado = false;
            if (estado.paresEncontrados === estado.totalPares) {
                finalizar(true);
            }
        }, colarDelay);
        return;
    }

    e1.classList.add('is-wrong');
    e2.classList.add('is-wrong');

    var wrongDelay = estado.speedrun ? 400 : 700;
    setTimeout(function() {
        e1.classList.remove('is-flipped', 'is-wrong');
        e2.classList.remove('is-flipped', 'is-wrong');
        c1.virada = false;
        c2.virada = false;
        estado.viradas = [];
        estado.bloqueado = false;
    }, wrongDelay);
}

function atualizarPares() {
    document.getElementById('pairs-count').textContent = estado.paresEncontrados + '/' + estado.totalPares;
}

function formatarTempo(segundos) {
    var min = Math.floor(segundos / 60);
    var seg = segundos % 60;
    if (seg < 10) seg = '0' + seg;
    return min + ':' + seg;
}

function timerDisplay() {
    document.getElementById('timer').textContent = formatarTempo(estado.segundosRestantes);
}

function iniciarTimer() {
    pararTimer();
    if (estado.speedrun) {
        estado.segundosDecorridos = 0;
        document.getElementById('timer').textContent = formatarTempo(0);
        estado.timer = setInterval(function() {
            estado.segundosDecorridos++;
            document.getElementById('timer').textContent = formatarTempo(estado.segundosDecorridos);
        }, 1000);
    } else {
        estado.segundosRestantes = CONFIG[estado.nivel].time;
        timerDisplay();
        estado.timer = setInterval(function() {
            estado.segundosRestantes--;
            timerDisplay();
            if (estado.segundosRestantes <= 0) {
                pararTimer();
                finalizar(false);
            }
        }, 1000);
    }
}

function pararMusicaDramatico() {
    var bg = document.getElementById('audio-bg');
    if (!bg || bg.volume === 0) return;
    var volAtual = bg.volume;
    var passos = 16;
    var decremento = volAtual / passos;
    var count = 0;
    var fade = setInterval(function() {
        count++;
        bg.volume = bg.volume - decremento;
        if (bg.volume < 0) bg.volume = 0;
        if (count >= passos) {
            clearInterval(fade);
            bg.pause();
            bg.volume = volAtual;
        }
    }, 80);
}

function retomarMusicaFadeIn() {
    var bg = document.getElementById('audio-bg');
    if (!bg || !bg.paused) return;
    var alvo = 0.08;
    bg.volume = 0;
    bg.play().catch(function(){});
    var passos = 10;
    var incremento = alvo / passos;
    var count = 0;
    var fade = setInterval(function() {
        count++;
        bg.volume = count * incremento;
        if (count >= passos) {
            clearInterval(fade);
        }
    }, 100);
}

function trocarMusica(deId, paraId) {
    var de = document.getElementById(deId);
    var para = document.getElementById(paraId);
    if (!de || !para) return;

    var passos = 10;
    var volDe = de.volume;
    var count = 0;
    var fade = setInterval(function() {
        count++;
        de.volume = Math.max(0, de.volume - volDe / passos);
        if (count >= passos) {
            clearInterval(fade);
            de.pause();
            de.volume = volDe;

            para.volume = 0;
            para.currentTime = 0;
            para.play().catch(function(){});
            var alvo = 0.08;
            var c2 = 0;
            var fadeIn = setInterval(function() {
                c2++;
                para.volume = Math.min(alvo, c2 * (alvo / passos));
                if (c2 >= passos) clearInterval(fadeIn);
            }, 80);
        }
    }, 80);
}

function mostrarOverlayGameOver() {
    document.getElementById('gameover-overlay').classList.remove('hidden');
    var decorrido = CONFIG[estado.nivel].time - estado.segundosRestantes;
    document.getElementById('go-level').textContent = NIVEL_NOME[estado.nivel];
    document.getElementById('go-time').textContent = formatarTempo(decorrido);
    document.getElementById('go-attempts').textContent = estado.tentativas;
}

function confetes() {
    var old = document.getElementById('full-confetti');
    if (old) old.remove();

    var c = document.createElement('div');
    c.id = 'full-confetti';
    document.body.appendChild(c);

    for (var i = 0; i < 80; i++) {
        var p = document.createElement('div');
        p.className = 'confete';
        p.style.left = (Math.random() * 100) + '%';
        p.style.width = (Math.random() * 8 + 4) + 'px';
        p.style.height = (Math.random() * 12 + 6) + 'px';
        p.style.background = CORES_CONFETE[Math.floor(Math.random() * CORES_CONFETE.length)];
        p.style.animation = 'confeteQueda ' + (Math.random() * 2 + 2) + 's ease-out forwards';
        p.style.animationDelay = (Math.random() * 1.5) + 's';
        c.appendChild(p);
    }

    setTimeout(function() {
        if (c.parentNode) c.remove();
    }, 6000);
}

function mostrarTela(nome) {
    var telas = ['start', 'game', 'album'];
    for (var i = 0; i < telas.length; i++) {
        var el = document.getElementById('screen-' + telas[i]);
        if (el) {
            if (telas[i] === nome) {
                el.classList.remove('hidden');
            } else {
                el.classList.add('hidden');
            }
        }
    }
}

function mostrarAlbum() {
    mostrarTela('album');

    var grid = document.getElementById('album-grid');
    grid.innerHTML = '';

    for (var i = 0; i < JOGADORES.length; i++) {
        var id = JOGADORES[i];
        var info = JOGADORES_INFO[id];

        var slot = document.createElement('div');
        slot.className = 'album-slot';

        var sticker = document.createElement('div');
        sticker.className = 'slot-sticker';

        var imgEl = document.createElement('img');
        imgEl.src = img(id);
        imgEl.alt = info.nome;

        var nameEl = document.createElement('span');
        nameEl.className = 'slot-name';
        nameEl.textContent = info.nome;

        var posEl = document.createElement('span');
        posEl.className = 'slot-pos';
        posEl.textContent = info.pos;

        sticker.appendChild(imgEl);
        slot.appendChild(sticker);
        slot.appendChild(nameEl);
        slot.appendChild(posEl);
        grid.appendChild(slot);
    }

    document.getElementById('album-time').textContent = formatarTempo(estado.tempoTotal);
    document.getElementById('album-attempts').textContent = estado.tentativasTotal;
}

function finalizar(venceu) {
    pararTimer();

    if (venceu) {
        if (estado.speedrun) {
            estado.tempoTotal = estado.tempoTotal + estado.segundosDecorridos;
        } else {
            estado.tempoTotal = estado.tempoTotal + CONFIG[estado.nivel].time - estado.segundosRestantes;
        }
        estado.tentativasTotal = estado.tentativasTotal + estado.tentativas;
        confetes();
        tocar(document.getElementById('audio-win'));

        if (estado.nivel !== 'dificil') {
            var advDelay = estado.speedrun ? 600 : 1200;
            setTimeout(avancarNivel, advDelay);
            return;
        }

        mostrarAlbum();
        return;
    }

    tocar(document.getElementById('audio-failed'));
    pararMusicaDramatico();
    mostrarOverlayGameOver();
}

function avancarNivel() {
    if (estado.nivel === 'facil') {
        estado.nivel = 'medio';
    } else if (estado.nivel === 'medio') {
        estado.nivel = 'dificil';
    } else {
        return;
    }

    var game = document.getElementById('screen-game');
    game.classList.add('fade-out');
    var fadeDelay = estado.speedrun ? 200 : 400;
    setTimeout(function() {
        iniciarJogo(estado.nivel);
        game.classList.remove('fade-out');
    }, fadeDelay);
}

function iniciarJogo(nivel) {
    if (nivel) estado.nivel = nivel;
    mostrarTela('game');
    document.getElementById('level-name').textContent = NIVEL_NOME[estado.nivel];
    gerarCartas();
    criarGrid();
    document.getElementById('attempts').textContent = '0';
    atualizarPares();
    if (!estado.speedrun) retomarMusicaFadeIn();

    var restartBtn = document.getElementById('btn-restart');
    restartBtn.textContent = 'Voltar';

    if (estado.speedrun && estado.nivel === 'facil') {
        estado.bloqueado = true;
        mostrarContagem();
    } else {
        iniciarTimer();
    }
}

function mostrarContagem() {
    var overlay = document.getElementById('speedrun-countdown');
    var num = overlay.querySelector('.countdown-number');
    overlay.classList.remove('hidden');
    var contagem = 3;
    num.textContent = contagem;
    num.style.animation = 'none';
    setTimeout(function() {
        num.style.animation = 'countPulse 1s ease-in-out';
    }, 10);

    var passo = function() {
        contagem--;
        if (contagem > 0) {
            num.textContent = contagem;
            num.style.animation = 'none';
            setTimeout(function() {
                num.style.animation = 'countPulse 1s ease-in-out';
            }, 10);
            setTimeout(passo, 1000);
        } else {
            num.textContent = 'VAI!';
            num.style.animation = 'none';
            setTimeout(function() {
                num.style.animation = 'countPulse 1s ease-in-out';
            }, 10);
            setTimeout(function() {
                overlay.classList.add('hidden');
                estado.bloqueado = false;
                iniciarTimer();
            }, 800);
        }
    };
    setTimeout(passo, 1000);
}

function resetarJogo() {
    estado.tempoTotal = 0;
    estado.tentativasTotal = 0;
    estado.nivel = 'facil';
    estado.speedrun = document.getElementById('toggle-speedrun').checked;
    if (!estado.speedrun) {
        document.body.classList.remove('speedrun-theme');
    }
    iniciarJogo('facil');
}

function voltarMenu() {
    pararTimer();
    ocultarOverlayGameOver();
    mostrarTela('start');
}

function reiniciarNivel() {
     voltarMenu();
}

function ocultarOverlayGameOver() {
    var overlay = document.getElementById('gameover-overlay');
    if (overlay) overlay.classList.add('hidden');
}

document.addEventListener('DOMContentLoaded', function() {
    var bg = document.getElementById('audio-bg');
    var sp = document.getElementById('audio-speedrun');
    if (bg) {
        bg.volume = 0.08;
        bg.play().catch(function() {
            document.addEventListener('click', function t() {
                bg.play().catch(function(){});
                document.removeEventListener('click', t);
            });
        });
    }
    if (sp) sp.volume = 0.08;

    document.getElementById('toggle-speedrun').addEventListener('change', function() {
        if (this.checked) {
            document.body.classList.add('speedrun-theme');
            trocarMusica('audio-bg', 'audio-speedrun');
        } else {
            document.body.classList.remove('speedrun-theme');
            trocarMusica('audio-speedrun', 'audio-bg');
        }
    });

    document.getElementById('grid').addEventListener('click', function(e) {
        var card = e.target.closest('.card');
        if (card) virarCarta(parseInt(card.dataset.idx));
    });

    document.getElementById('btn-start').addEventListener('click', resetarJogo);
    document.getElementById('btn-restart').addEventListener('click', reiniciarNivel);
    document.getElementById('btn-go-try').addEventListener('click', reiniciarNivel);
    document.getElementById('btn-go-menu').addEventListener('click', voltarMenu);
    document.getElementById('btn-album-play-again').addEventListener('click', resetarJogo);
    document.getElementById('btn-album-menu').addEventListener('click', voltarMenu);

    document.getElementById('btn-mute').addEventListener('click', function() {
        var bg = document.getElementById('audio-bg');
        var sp = document.getElementById('audio-speedrun');
        var tocando = (bg && !bg.paused) || (sp && !sp.paused);
        if (tocando) {
            if (bg && !bg.paused) bg.pause();
            if (sp && !sp.paused) sp.pause();
            this.classList.add('is-muted');
        } else {
            var retomar = document.getElementById('audio-bg');
            if (document.body.classList.contains('speedrun-theme')) {
                retomar = document.getElementById('audio-speedrun');
            }
            if (retomar) {
                retomar.play().catch(function(){});
                this.classList.remove('is-muted');
            }
        }
    });
});
