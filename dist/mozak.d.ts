export type Radnja = 'miruje' | 'mase' | 'jede' | 'slavi' | 'ljut' | 'spava' | 'mucka' | 'kuva' | 'gotovo';
export type Dogadjaj = 'upisano' | 'novUnos' | 'greska' | 'klik' | 'sastojak' | 'gotovo';
export type Stanje = {
    unosi: boolean;
    kuva: boolean;
    cilj: boolean;
    gladan: boolean;
    noc: boolean;
    lab: boolean;
};
export type Izlaz = {
    radnja: Radnja;
    recenica: string;
};
export type Misao = {
    recenica: string;
    emocija?: Radnja;
};
export type Misli = (kontekst: {
    dogadjaj: Dogadjaj;
    stanje: Stanje;
}) => Promise<Misao>;
export declare function napraviMozak({ misli }?: {
    misli?: Misli;
}): {
    javi(d: Dogadjaj): void;
    postavi(delta: Partial<Stanje>): void;
    naIzlaz(cb: (i: Izlaz) => void): () => void;
    unisti(): void;
};
export type Mozak = ReturnType<typeof napraviMozak>;
