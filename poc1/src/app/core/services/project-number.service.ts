import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ProjectNumberService {
  private readonly validNumbers = signal<Set<string>>(new Set());
  private loadPromise: Promise<void> | null = null;

  /**
   * プロジェクトNo一覧テキストを読み込む（二重読み込み防止付き）
   */
  load(): Promise<void> {
    if (this.loadPromise) {
      return this.loadPromise;
    }

    this.loadPromise = fetch('/data/project-numbers.txt')
      .then((res) => {
        if (!res.ok) {
          throw new Error(`Failed to load project-numbers.txt: ${res.status}`);
        }
        return res.text();
      })
      .then((text) => {
        const set = new Set(
          text
            .split(/\r?\n/)
            .map((line) => line.trim())
            .filter((line) => line.length > 0),
        );
        this.validNumbers.set(set);
      })
      .catch((err) => {
        console.error(err);
      });

    return this.loadPromise;
  }

  /**
   * 指定されたプロジェクトNoがリストに存在するか判定する
   */
  has(value: number | string | null | undefined): boolean {
    if (value === null || value === undefined) {
      return false;
    }
    const normalized = String(value).trim();
    if (!normalized) {
      return false;
    }
    return this.validNumbers().has(normalized);
  }
}
