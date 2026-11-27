import type { Mozak } from './mozak.ts';
export declare function napraviTelo(okvir: HTMLElement, mozak: Mozak, { klipovi, sirina, miran }?: {
    klipovi?: string;
    sirina?: number;
    miran?: boolean;
}): {
    unisti(): void;
};
