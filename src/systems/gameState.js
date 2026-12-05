import { MITA_ROSTER } from '../characters/mitaData.js';

const STORAGE_KEY = 'miside_heart_save_v1';

export class GameState {
  constructor() {
    this.lang = 'ru';
    this.season = 'default';
    this.timeOfDay = 'day';
    this.day = 1;
    this.currentMitaId = 'crazy';
    this.unlockedMitas = ['crazy'];
    this.affection = {
      crazy: 10,
      kind: 0,
      shorthair: 0,
      cappie: 0,
      mila: 0,
      sleepy: 0
    };
    this.storyActivitiesDone = {
      crazy: 0,
      kind: 0,
      shorthair: 0,
      cappie: 0,
      mila: 0,
      sleepy: 0
    };
    this.selectedOutfit = {
      crazy: 'classic',
      kind: 'classic',
      shorthair: 'classic',
      cappie: 'classic',
      mila: 'classic',
      sleepy: 'classic'
    };
    this.gifts = ['Клубничный тортик', 'Плюшевый брелок', 'Тёплый шарф', 'Книга сказок', 'Ароматный чай'];
    this.load();
  }

  getCurrentMita() {
    return MITA_ROSTER.find(m => m.id === this.currentMitaId) || MITA_ROSTER[0];
  }

  addAffection(amount, countStoryStep = false) {
    const id = this.currentMitaId;
    this.affection[id] = Math.min(100, (this.affection[id] || 0) + amount);
    if (countStoryStep) {
      this.storyActivitiesDone[id] = (this.storyActivitiesDone[id] || 0) + 1;
    }

    // Проверка последовательного открытия следующей Миты:
    // Crazy -> Kind -> Short-haired -> Cappie -> Mila -> Sleepy
    const idx = MITA_ROSTER.findIndex(m => m.id === id);
    let newlyUnlocked = null;
    if (idx >= 0 && idx < MITA_ROSTER.length - 1) {
      const nextMita = MITA_ROSTER[idx + 1];
      if (!this.unlockedMitas.includes(nextMita.id) &&
          this.affection[id] >= 30 &&
          this.storyActivitiesDone[id] >= 3) {
        this.unlockedMitas.push(nextMita.id);
        newlyUnlocked = nextMita;
      }
    }
    this.save();
    return newlyUnlocked;
  }

  advanceTime() {
    const order = ['morning', 'day', 'evening', 'night'];
    const nextIdx = (order.indexOf(this.timeOfDay) + 1) % order.length;
    this.timeOfDay = order[nextIdx];
    if (nextIdx === 0) this.day += 1;
    this.save();
    return this.timeOfDay;
  }

  save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({
        lang: this.lang,
        season: this.season,
        timeOfDay: this.timeOfDay,
        day: this.day,
        currentMitaId: this.currentMitaId,
        unlockedMitas: this.unlockedMitas,
        affection: this.affection,
        storyActivitiesDone: this.storyActivitiesDone,
        selectedOutfit: this.selectedOutfit,
        gifts: this.gifts
      }));
    } catch (_) {}
  }

  load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      Object.assign(this, data);
    } catch (_) {}
  }
}
