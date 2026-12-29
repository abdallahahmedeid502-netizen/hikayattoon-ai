import type { Character, Episode, AppSettings } from '../types';

const DB_NAME = 'hikayattoon_db';
const DB_VERSION = 1;

export const DEFAULT_SETTINGS: AppSettings = {
  apiKey: '',
  textModel: 'gemini-2.5-flash',
  imageModel: 'gemini-2.5-flash-image',
  ttsModel: 'gemini-2.5-flash-preview-tts',
  ttsVoiceNarrator: 'Aoede', // Gentle storytelling voice
  cooldownMs: 2500, // 2.5s safe cooldown between image requests
  bgMusicVolume: 0.25,
  sfxVolume: 0.6,
  voiceVolume: 0.95,
  language: 'ar',
};

class DatabaseService {
  private dbPromise: Promise<IDBDatabase> | null = null;

  private getDB(): Promise<IDBDatabase> {
    if (this.dbPromise) return this.dbPromise;

    this.dbPromise = new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;
        if (!db.objectStoreNames.contains('characters')) {
          db.createObjectStore('characters', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('episodes')) {
          db.createObjectStore('episodes', { keyPath: 'id' });
        }
        if (!db.objectStoreNames.contains('settings')) {
          db.createObjectStore('settings', { keyPath: 'key' });
        }
      };

      request.onsuccess = (event) => {
        resolve((event.target as IDBOpenDBRequest).result);
      };

      request.onerror = (event) => {
        console.error('IndexedDB error:', event);
        reject((event.target as IDBOpenDBRequest).error);
      };
    });

    return this.dbPromise;
  }

  // --- Character Bible ---
  async getAllCharacters(): Promise<Character[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('characters', 'readonly');
      const store = transaction.objectStore('characters');
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  async getCharacter(id: string): Promise<Character | undefined> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('characters', 'readonly');
      const store = transaction.objectStore('characters');
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async saveCharacter(character: Character): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('characters', 'readwrite');
      const store = transaction.objectStore('characters');
      const request = store.put(character);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteCharacter(id: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('characters', 'readwrite');
      const store = transaction.objectStore('characters');
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- Episodes ---
  async getAllEpisodes(): Promise<Episode[]> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('episodes', 'readonly');
      const store = transaction.objectStore('episodes');
      const request = store.getAll();
      request.onsuccess = () => {
        const episodes: Episode[] = request.result || [];
        episodes.sort((a, b) => b.updatedAt - a.updatedAt);
        resolve(episodes);
      };
      request.onerror = () => reject(request.error);
    });
  }

  async getEpisode(id: string): Promise<Episode | undefined> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('episodes', 'readonly');
      const store = transaction.objectStore('episodes');
      const request = store.get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  async saveEpisode(episode: Episode): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('episodes', 'readwrite');
      const store = transaction.objectStore('episodes');
      const request = store.put(episode);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  async deleteEpisode(id: string): Promise<void> {
    const db = await this.getDB();
    return new Promise((resolve, reject) => {
      const transaction = db.transaction('episodes', 'readwrite');
      const store = transaction.objectStore('episodes');
      const request = store.delete(id);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // --- Settings ---
  getSettings(): AppSettings {
    try {
      const saved = localStorage.getItem('hikayattoon_settings');
      if (saved) {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      }
    } catch (e) {
      console.warn('Failed to parse settings from localStorage', e);
    }
    return { ...DEFAULT_SETTINGS };
  }

  saveSettings(settings: AppSettings): void {
    try {
      localStorage.setItem('hikayattoon_settings', JSON.stringify(settings));
    } catch (e) {
      console.warn('Failed to save settings to localStorage', e);
    }
  }

  // --- Backup & Restore ---
  async exportBackup(): Promise<string> {
    const characters = await this.getAllCharacters();
    const episodes = await this.getAllEpisodes();
    const settings = this.getSettings();

    const backupData = {
      version: 1,
      appName: 'HikayatToon AI',
      timestamp: Date.now(),
      characters,
      episodes,
      settings: { ...settings, apiKey: '' }, // exclude API key for safety
    };

    return JSON.stringify(backupData, null, 2);
  }

  async importBackup(jsonString: string): Promise<{ charactersCount: number; episodesCount: number }> {
    const data = JSON.parse(jsonString);
    if (!data.characters && !data.episodes) {
      throw new Error('الملف لا يحتوي على بيانات نسخ احتياطي صالحة لتطبيق حكايات تون');
    }

    let charCount = 0;
    if (Array.isArray(data.characters)) {
      for (const char of data.characters) {
        await this.saveCharacter(char);
        charCount++;
      }
    }

    let epCount = 0;
    if (Array.isArray(data.episodes)) {
      for (const ep of data.episodes) {
        await this.saveEpisode(ep);
        epCount++;
      }
    }

    return { charactersCount: charCount, episodesCount: epCount };
  }
}

export const dbService = new DatabaseService();
