export interface PianoKey {
    MIDINoteNumber: number;
    noteName: string;
    octave: number;
    isBlack: boolean;
    whiteIndex: number;
}

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];
const BLACK_INDICES = [1, 3, 6, 8, 10];

export const KEY_TO_OFFSET: Record<string, number> = {
    KeyA: 0,
    KeyW: 1,
    KeyS: 2,
    KeyE: 3,
    KeyD: 4,
    KeyF: 5,
    KeyT: 6,
    KeyG: 7,
    KeyY: 8,
    KeyH: 9,
    KeyU: 10,
    KeyJ: 11,
    KeyK: 12,
};

export const PIANO_KEYS: PianoKey[] = (() => {
    const keys: PianoKey[] = [];
    let whiteKeyCount = 0;

    for (let midiNote = 21; midiNote <= 108; midiNote++) {
        const noteName = NOTE_NAMES[midiNote % 12];
        const octave = Math.floor(midiNote / 12) - 1;
        const isBlack = BLACK_INDICES.includes(midiNote % 12);

        keys.push({
            MIDINoteNumber: midiNote,
            noteName,
            octave,
            isBlack,
            whiteIndex: whiteKeyCount,
        });

        if (!isBlack) {
            whiteKeyCount++;
        }
    }

    return keys;
})();
