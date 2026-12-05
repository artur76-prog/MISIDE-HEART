import * as THREE from 'three';
import { LightingSystem } from './core/lighting.js';
import { ApartmentBuilder } from './world/apartment.js';
import { MITA_ROSTER } from './characters/mitaData.js';
import { MitaCharacter } from './characters/mitaCharacter.js';
import { AudioSystem } from './systems/audioSystem.js';
import { GameState } from './systems/gameState.js';

const canvas = document.getElementById('game-canvas');
const uiRoot = document.getElementById('ui-root');

const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(62, window.innerWidth / window.innerHeight, 0.1, 60);

const state = new GameState();
const audio = new AudioSystem();
const lighting = new LightingSystem(scene);
const apartment = new ApartmentBuilder(scene, lighting);

lighting.setTimeOfDay(state.timeOfDay);
lighting.setSeason(state.season);
apartment.applySeasonDecor(state.season);

let activeMita = new MitaCharacter(scene, { ...state.getCurrentMita() });

// Режим: 'menu' (выбор Миты в стиле Zero) или 'play' (first-person в квартире)
let mode = 'menu';
let previewIndex = Math.max(0, MITA_ROSTER.findIndex(m => m.id === state.currentMitaId));
let currentDialogue = '';
let toastText = '';
let toastTimer = 0;
let activeModal = null;

// First-person управление
const playerPos = new THREE.Vector3(-2.6, 1.55, -0.4);
let yaw = 0;
let pitch = 0;
const keys = {};
let stepTimer = 0;
let nearestPrompt = null;

function showToast(text) {
  toastText = text;
  toastTimer = 3.6;
  renderUI();
}

function selectMitaByIndex(idx) {
  const mitaCfg = MITA_ROSTER[idx];
  if (!mitaCfg) return;
  previewIndex = idx;
  if (state.unlockedMitas.includes(mitaCfg.id)) {
    state.currentMitaId = mitaCfg.id;
    state.save();
  }
  activeMita.config = { ...mitaCfg };
  const outfitId = state.selectedOutfit[mitaCfg.id] || 'classic';
  const outfit = mitaCfg.outfits.find(o => o.id === outfitId) || mitaCfg.outfits[0];
  activeMita.applyOutfit(outfit);
  activeMita.triggerGesture('wave', 1.6);
  audio.playUiClick();
  renderUI();
}

function sayLine(text, emotion = 'happy') {
  currentDialogue = text;
  activeMita.setEmotion(emotion);
  activeMita.setTalking(true);
  renderUI();
  audio.speak(
    text,
    activeMita.config,
    () => activeMita.setTalking(true),
    () => {
      activeMita.setTalking(false);
      activeMita.setEmotion('neutral');
    }
  );
}

function interactWithMita(actionType) {
  const mita = state.getCurrentMita();
  const lang = state.lang;
  let pool = mita.dialogues.greeting;
  let emotion = 'happy';
  let gain = 6;
  let countStory = false;

  if (actionType === 'headpat') {
    pool = mita.dialogues.headpat;
    emotion = 'bliss';
    gain = 9;
    activeMita.triggerGesture('headpat', 2.4);
  } else if (actionType === 'hug') {
    pool = mita.dialogues.hug;
    emotion = 'love';
    gain = 11;
    countStory = true;
    activeMita.triggerGesture('shy', 2.6);
  } else if (actionType === 'talk') {
    pool = mita.dialogues.greeting;
    emotion = 'happy';
    gain = 7;
    countStory = true;
    activeMita.triggerGesture('wave', 2.0);
  }

  const line = pool[Math.floor(Math.random() * pool.length)][lang];
  const unlocked = state.addAffection(gain, countStory);
  if (unlocked) {
    sayLine(mita.dialogues.storyUnlockNext[lang], 'happy');
    showToast(`Открыта новая Мита: ${unlocked.name[lang]}!`);
  } else {
    sayLine(line, emotion);
  }
}

function openCookingMinigame() {
  activeModal = {
    type: 'cooking',
    step: 0,
    steps: [
      { title: 'Шаг 1: Раскатать мягкое тесто для пиццы', btn: 'Раскатать тесто' },
      { title: 'Шаг 2: Добавить томатный соус и сыр', btn: 'Добавить начинку' },
      { title: 'Шаг 3: Поставить в духовку до золотистой корочки', btn: 'Достать готовую пиццу!' }
    ]
  };
  renderUI();
}

function openCardMinigame() {
  const symbols = ['💖', '🍓', '🎀', '🌙', '💖', '🍓', '🎀', '🌙'].sort(() => Math.random() - 0.5);
  activeModal = {
    type: 'cards',
    cards: symbols.map((sym, i) => ({ id: i, sym, open: false, matched: false })),
    firstIdx: null
  };
  renderUI();
}

function openRhythmMinigame() {
  activeModal = {
    type: 'rhythm',
    hits: 0,
    target: 5
  };
  renderUI();
}

function enterApartment() {
  const chosen = MITA_ROSTER[previewIndex];
  if (!state.unlockedMitas.includes(chosen.id)) {
    showToast('Сначала пройди историю с предыдущей Митой!');
    return;
  }
  state.currentMitaId = chosen.id;
  state.save();
  mode = 'play';
  audio.startAmbientMusic();
  activeMita.moveTo(new THREE.Vector3(-2.6, 0, -2.2));
  const greet = chosen.dialogues.greeting[0][state.lang];
  sayLine(greet, 'happy');
  renderUI();
}

function takePhoto() {
  renderer.render(scene, camera);
  const link = document.createElement('a');
  link.download = `MiSide_Heart_${state.currentMitaId}_Day${state.day}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
  showToast('Скриншот сохранён!');
}

function renderUI() {
  const lang = state.lang;
  const previewMita = MITA_ROSTER[previewIndex];
  const isPreviewUnlocked = state.unlockedMitas.includes(previewMita.id);

  if (mode === 'menu') {
    uiRoot.innerHTML = `
      <div class="zero-menu">
        <div class="zero-sidebar">
          <div class="zero-title">MiSide: Heart</div>
          <div class="zero-subtitle">Peaceful Mode</div>
          <button class="zero-btn" id="btn-start">▶ Начать / Продолжить (День ${state.day})</button>
          <button class="zero-btn" id="btn-season">🌸 Сезон: ${
            state.season === 'default' ? 'Обычный уют' : state.season === 'halloween' ? 'Хэллоуин' : 'Новый год'
          }</button>
          <button class="zero-btn" id="btn-time">☀ Время суток: ${
            { morning: 'Утро', day: 'День', evening: 'Вечер', night: 'Ночь' }[state.timeOfDay]
          }</button>
          <button class="zero-btn" id="btn-lang">🌐 Язык: ${lang === 'ru' ? 'Русский' : 'English'}</button>
          <button class="zero-btn" id="btn-voice">🔊 Озвучка: ${audio.voiceEnabled ? 'Вкл' : 'Выкл'}</button>
        </div>

        <div class="zero-center-stage">
          <div class="zero-mita-header">
            <div class="zero-mita-name">${isPreviewUnlocked ? previewMita.name[lang] : '🔒 ' + previewMita.name[lang]}</div>
            <div class="zero-mita-ver">${
              isPreviewUnlocked ? previewMita.version : 'Пройди историю с предыдущей Митой'
            }</div>
          </div>

          <div class="zero-arrows">
            <button class="arrow-btn" id="prev-mita">◀</button>
            <button class="arrow-btn" id="next-mita">▶</button>
          </div>

          <div class="zero-roster-pills">
            ${MITA_ROSTER.map(m => {
              const ok = state.unlockedMitas.includes(m.id);
              return `<span class="roster-pill ${ok ? '' : 'locked'}">${ok ? '♥' : '🔒'} ${m.name[lang]}</span>`;
            }).join('')}
          </div>
        </div>
      </div>
      ${toastText ? `<div class="toast">${toastText}</div>` : ''}
    `;

    document.getElementById('btn-start').onclick = enterApartment;
    document.getElementById('prev-mita').onclick = () =>
      selectMitaByIndex((previewIndex - 1 + MITA_ROSTER.length) % MITA_ROSTER.length);
    document.getElementById('next-mita').onclick = () =>
      selectMitaByIndex((previewIndex + 1) % MITA_ROSTER.length);
    document.getElementById('btn-season').onclick = () => {
      const order = ['default', 'halloween', 'newyear'];
      state.season = order[(order.indexOf(state.season) + 1) % order.length];
      lighting.setSeason(state.season);
      apartment.applySeasonDecor(state.season);
      state.save();
      renderUI();
    };
    document.getElementById('btn-time').onclick = () => {
      state.advanceTime();
      lighting.setTimeOfDay(state.timeOfDay);
      renderUI();
    };
    document.getElementById('btn-lang').onclick = () => {
      state.lang = state.lang === 'ru' ? 'en' : 'ru';
      audio.voiceLang = state.lang;
      state.save();
      renderUI();
    };
    document.getElementById('btn-voice').onclick = () => {
      audio.voiceEnabled = !audio.voiceEnabled;
      renderUI();
    };
    return;
  }

  // Режим квартиры (Play HUD)
  const curMita = state.getCurrentMita();
  const aff = state.affection[curMita.id] || 0;

  uiRoot.innerHTML = `
    <div class="hud-top">
      <div class="hud-card">
        <strong>${curMita.name[lang]}</strong>
        <span>Близость: ${aff}%</span>
        <div class="affection-bar"><div class="affection-fill" style="width:${aff}%"></div></div>
        <span>День ${state.day} • ${{ morning: 'Утро', day: 'День', evening: 'Вечер', night: 'Ночь' }[state.timeOfDay]}</span>
      </div>

      <div class="hud-card">
        <button class="action-chip" id="hud-time">⏰ Сменить время</button>
        <button class="action-chip" id="hud-outfit">👗 Гардероб</button>
        <button class="action-chip" id="hud-gift">🎁 Подарок</button>
        <button class="action-chip" id="hud-photo">📷 Фото</button>
        <button class="action-chip" id="hud-menu">🏠 Выбор Миты</button>
      </div>
    </div>

    <div class="crosshair"></div>
    ${nearestPrompt ? `<div class="prompt-hint">[E] ${nearestPrompt.label}</div>` : ''}

    <div class="dialogue-box">
      <div class="dialogue-speaker">${curMita.name[lang]}</div>
      <div class="dialogue-text">${currentDialogue || '…'}</div>
      <div class="dialogue-actions">
        <button class="action-chip" id="act-talk">💬 Поболтать</button>
        <button class="action-chip" id="act-pat">🤍 Погладить по голове</button>
        <button class="action-chip" id="act-hug">🤗 Обнять</button>
        <button class="action-chip" id="act-cook">🍕 Готовить</button>
        <button class="action-chip" id="act-cards">🃏 Карты</button>
        <button class="action-chip" id="act-rhythm">🎵 Ладушки</button>
      </div>
    </div>

    ${toastText ? `<div class="toast">${toastText}</div>` : ''}
    ${renderModalHTML()}
  `;

  document.getElementById('hud-time').onclick = () => {
    const t = state.advanceTime();
    lighting.setTimeOfDay(t);
    renderUI();
  };
  document.getElementById('hud-outfit').onclick = () => {
    activeModal = { type: 'wardrobe' };
    renderUI();
  };
  document.getElementById('hud-gift').onclick = () => {
    activeModal = { type: 'gifts' };
    renderUI();
  };
  document.getElementById('hud-photo').onclick = takePhoto;
  document.getElementById('hud-menu').onclick = () => {
    mode = 'menu';
    if (document.pointerLockElement) document.exitPointerLock();
    renderUI();
  };

  document.getElementById('act-talk').onclick = () => interactWithMita('talk');
  document.getElementById('act-pat').onclick = () => interactWithMita('headpat');
  document.getElementById('act-hug').onclick = () => interactWithMita('hug');
  document.getElementById('act-cook').onclick = openCookingMinigame;
  document.getElementById('act-cards').onclick = openCardMinigame;
  document.getElementById('act-rhythm').onclick = openRhythmMinigame;

  bindModalEvents();
}

function renderModalHTML() {
  if (!activeModal) return '';
  const curMita = state.getCurrentMita();
  const aff = state.affection[curMita.id] || 0;

  if (activeModal.type === 'wardrobe') {
    return `
      <div class="modal-overlay">
        <div class="modal-card">
          <h3>Гардероб — ${curMita.name[state.lang]}</h3>
          ${curMita.outfits.map(o => {
            const unlocked = aff >= o.unlockAffection;
            return `<button class="zero-btn" data-outfit="${o.id}" ${unlocked ? '' : 'disabled'}>
              ${unlocked ? '👗' : '🔒'} ${o.name[state.lang]} ${unlocked ? '' : `(нужно ${o.unlockAffection}% близости)`}
            </button>`;
          }).join('')}
          <button class="action-chip" id="close-modal">Закрыть</button>
        </div>
      </div>
    `;
  }

  if (activeModal.type === 'gifts') {
    return `
      <div class="modal-overlay">
        <div class="modal-card">
          <h3>Подарить подарок</h3>
          ${state.gifts.map((g, idx) => `<button class="zero-btn" data-gift="${idx}">🎁 ${g}</button>`).join('')}
          <button class="action-chip" id="close-modal">Закрыть</button>
        </div>
      </div>
    `;
  }

  if (activeModal.type === 'cooking') {
    const s = activeModal.steps[activeModal.step];
    return `
      <div class="modal-overlay">
        <div class="modal-card">
          <h3>Совместная готовка</h3>
          <p>${s.title}</p>
          <button class="zero-btn" id="cook-next">${s.btn}</button>
          <button class="action-chip" id="close-modal">Отмена</button>
        </div>
      </div>
    `;
  }

  if (activeModal.type === 'cards') {
    return `
      <div class="modal-overlay">
        <div class="modal-card">
          <h3>Карточная игра «Найди пару»</h3>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:10px;">
            ${activeModal.cards.map((c, idx) => `
              <button class="zero-btn" style="text-align:center;font-size:24px;" data-card="${idx}">
                ${c.open || c.matched ? c.sym : '❓'}
              </button>
            `).join('')}
          </div>
          <button class="action-chip" id="close-modal">Закрыть</button>
        </div>
      </div>
    `;
  }

  if (activeModal.type === 'rhythm') {
    return `
      <div class="modal-overlay">
        <div class="modal-card">
          <h3>Ритм-игра «Ладушки» (${activeModal.hits} / ${activeModal.target})</h3>
          <p>Нажимай в такт, чтобы отбить ладоши вместе с Митой!</p>
          <button class="zero-btn" id="rhythm-tap">👏 Хлопнуть в ладоши!</button>
          <button class="action-chip" id="close-modal">Закрыть</button>
        </div>
      </div>
    `;
  }

  return '';
}

function bindModalEvents() {
  if (!activeModal) return;
  const closeBtn = document.getElementById('close-modal');
  if (closeBtn) closeBtn.onclick = () => { activeModal = null; renderUI(); };

  if (activeModal.type === 'wardrobe') {
    document.querySelectorAll('[data-outfit]').forEach(btn => {
      btn.onclick = () => {
        const curMita = state.getCurrentMita();
        const o = curMita.outfits.find(x => x.id === btn.dataset.outfit);
        if (o) {
          state.selectedOutfit[curMita.id] = o.id;
          state.save();
          activeMita.applyOutfit(o);
          activeModal = null;
          sayLine('Ну как тебе этот наряд? Мне самой очень нравится!', 'happy');
        }
      };
    });
  }

  if (activeModal.type === 'gifts') {
    document.querySelectorAll('[data-gift]').forEach(btn => {
      btn.onclick = () => {
        const curMita = state.getCurrentMita();
        activeModal = null;
        const unlocked = state.addAffection(14, true);
        if (unlocked) {
          sayLine(curMita.dialogues.storyUnlockNext[state.lang], 'love');
          showToast(`Открыта новая Мита: ${unlocked.name[state.lang]}!`);
        } else {
          sayLine(curMita.dialogues.gift[0][state.lang], 'love');
        }
      };
    });
  }

  if (activeModal.type === 'cooking') {
    const nextBtn = document.getElementById('cook-next');
    if (nextBtn) {
      nextBtn.onclick = () => {
        activeModal.step++;
        if (activeModal.step >= activeModal.steps.length) {
          activeModal = null;
          const unlocked = state.addAffection(15, true);
          sayLine('М-м-м, как вкусно пахнет! Вместе готовить гораздо веселее!', 'happy');
          if (unlocked) showToast(`Открыта новая Мита: ${unlocked.name[state.lang]}!`);
        } else {
          renderUI();
        }
      };
    }
  }

  if (activeModal.type === 'cards') {
    document.querySelectorAll('[data-card]').forEach(btn => {
      btn.onclick = () => {
        const idx = Number(btn.dataset.card);
        const card = activeModal.cards[idx];
        if (card.open || card.matched) return;
        card.open = true;
        if (activeModal.firstIdx === null) {
          activeModal.firstIdx = idx;
          renderUI();
        } else {
          const first = activeModal.cards[activeModal.firstIdx];
          if (first.sym === card.sym) {
            first.matched = true;
            card.matched = true;
            activeModal.firstIdx = null;
            if (activeModal.cards.every(c => c.matched)) {
              activeModal = null;
              const unlocked = state.addAffection(12, true);
              sayLine('Ура, мы собрали все пары! Отличная партия!', 'happy');
              if (unlocked) showToast(`Открыта новая Мита: ${unlocked.name[state.lang]}!`);
            } else {
              renderUI();
            }
          } else {
            renderUI();
            setTimeout(() => {
              first.open = false;
              card.open = false;
              if (activeModal) activeModal.firstIdx = null;
              renderUI();
            }, 550);
          }
        }
      };
    });
  }

  if (activeModal.type === 'rhythm') {
    const tap = document.getElementById('rhythm-tap');
    if (tap) {
      tap.onclick = () => {
        activeModal.hits++;
        audio.playUiClick();
        activeMita.triggerGesture('happy', 0.6);
        if (activeModal.hits >= activeModal.target) {
          activeModal = null;
          const unlocked = state.addAffection(10, true);
          sayLine('Хе-хе, у нас идеальный ритм!', 'happy');
          if (unlocked) showToast(`Открыта новая Мита: ${unlocked.name[state.lang]}!`);
        } else {
          renderUI();
        }
      };
    }
  }
}

// Управление WASD + обзор мышью (по клику на холст) + клавиша E
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (e.code === 'KeyE' && mode === 'play' && nearestPrompt && !activeModal) {
    if (nearestPrompt.id === 'kitchen') openCookingMinigame();
    else if (nearestPrompt.id === 'wardrobe') { activeModal = { type: 'wardrobe' }; renderUI(); }
    else if (nearestPrompt.id === 'cards') openCardMinigame();
    else if (nearestPrompt.id === 'console') openRhythmMinigame();
    else if (nearestPrompt.id === 'bed') {
      const t = state.advanceTime();
      lighting.setTimeOfDay(t);
      sayLine('Хорошо отдохнули! Посмотри, как изменился свет за окном.', 'happy');
    }
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

canvas.addEventListener('click', () => {
  if (mode === 'play' && !activeModal && document.pointerLockElement !== canvas) {
    canvas.requestPointerLock();
  }
});

window.addEventListener('mousemove', e => {
  if (mode === 'play' && document.pointerLockElement === canvas) {
    yaw -= e.movementX * 0.0022;
    pitch = THREE.MathUtils.clamp(pitch - e.movementY * 0.002, -0.75, 0.75);
  }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const elapsed = clock.getElapsedTime();

  if (toastTimer > 0) {
    toastTimer -= dt;
    if (toastTimer <= 0) {
      toastText = '';
      renderUI();
    }
  }

  apartment.update(elapsed);

  if (mode === 'menu') {
    // Подиум камеры для экрана выбора Миты в стиле MiSide Zero
    activeMita.root.position.set(-2.6, 0, -2.2);
    camera.position.set(-2.6, 1.28, -0.65);
    camera.lookAt(-2.6, 1.15, -2.2);
    activeMita.update(dt, elapsed, camera.position);
  } else {
    // Движение от первого лица
    const forward = new THREE.Vector3(-Math.sin(yaw), 0, -Math.cos(yaw));
    const right = new THREE.Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
    const move = new THREE.Vector3();

    if (keys['KeyW'] || keys['ArrowUp']) move.add(forward);
    if (keys['KeyS'] || keys['ArrowDown']) move.sub(forward);
    if (keys['KeyD'] || keys['ArrowRight']) move.add(right);
    if (keys['KeyA'] || keys['ArrowLeft']) move.sub(right);

    if (move.lengthSq() > 0 && !activeModal) {
      move.normalize();
      const speed = keys['ShiftLeft'] ? 3.4 : 2.2;
      playerPos.addScaledVector(move, speed * dt);
      playerPos.x = THREE.MathUtils.clamp(playerPos.x, -6.5, 6.8);
      playerPos.z = THREE.MathUtils.clamp(playerPos.z, -4.4, 4.1);

      stepTimer -= dt;
      if (stepTimer <= 0) {
        stepTimer = 0.48;
        audio.playFootstep();
      }
    }

    camera.position.copy(playerPos);
    const euler = new THREE.Euler(pitch, yaw, 0, 'YXZ');
    camera.quaternion.setFromEuler(euler);

    // Проверка ближайшего интерактивного объекта
    let found = null;
    for (const item of apartment.interactables) {
      if (playerPos.distanceTo(item.position) < item.radius) {
        found = item;
        break;
      }
    }
    if ((found && !nearestPrompt) || (!found && nearestPrompt) || (found && nearestPrompt && found.id !== nearestPrompt.id)) {
      nearestPrompt = found;
      renderUI();
    }

    activeMita.update(dt, elapsed, playerPos);
  }

  renderer.render(scene, camera);
}

renderUI();
animate();
