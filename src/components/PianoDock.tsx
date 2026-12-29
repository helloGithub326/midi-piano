import { useState, useEffect, useRef } from "react";
import { invoke } from "@tauri-apps/api/core";
import { PIANO_KEYS, KEY_TO_OFFSET, PianoKey } from "../data/pianoKeys.ts";

function PianoDock() {
    const [pressedKeys, setPressedKeys] = useState<number[]>([]);
    const [isSustainPressed, setIsSustainpressed] = useState<boolean>(false);
    const [currentOctave, setCurrentOctave] = useState<number>(4);
    const pressedKeyRef = useRef<Record<string, number>>({});

    const pianoKeys: PianoKey[] = PIANO_KEYS;
    const whiteKeys = pianoKeys.filter((key) => !key.isBlack);
    const blackKeys = pianoKeys.filter((key) => key.isBlack);

    function handleNoteOn(midiNoteNumber: number) {
        setPressedKeys((prevPressedKeys) => {
            if (prevPressedKeys.includes(midiNoteNumber)) {
                return prevPressedKeys;
            }
            return [...prevPressedKeys, midiNoteNumber];
        });
        invoke("note_on", { note: midiNoteNumber });
    }

    function handleNoteOff(midiNoteNumber: number) {
        setPressedKeys((prevPressedKeys) =>
            prevPressedKeys.filter((note) => note !== midiNoteNumber)
        );
        invoke("note_off", { note: midiNoteNumber });
    }

    useEffect(() => {
        function handleKeyDown(event: KeyboardEvent) {
            if (event.repeat) return;
            if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement || event.target instanceof HTMLSelectElement) return;

            if (event.key.toLowerCase() === "z") {
                setCurrentOctave((prevOctave) => Math.max(prevOctave - 1, 1));
                return;
            }
            if (event.key.toLowerCase() === "x") {
                setCurrentOctave((prevOctave) => Math.min(prevOctave + 1, 7));
                return;
            }

            if (event.code == "Space") {
                event.preventDefault();
                invoke("set_sustain", { active: true });
                setIsSustainpressed(true);
                return;
            }

            const octaveOffset = KEY_TO_OFFSET[event.code];
            if (octaveOffset == undefined) return;

            const midiNoteNumber = ((currentOctave + 1) * 12) + octaveOffset;
            if (midiNoteNumber >= 21 && midiNoteNumber <= 108) {
                pressedKeyRef.current[event.code] = midiNoteNumber;
                handleNoteOn(midiNoteNumber);
            }
        }

        function handleKeyUp(event: KeyboardEvent) {
            if (event.code == "Space") {
                invoke("set_sustain", { active: false });
                setIsSustainpressed(false);
                return;
            }

            const storedMidiNoteNumber = pressedKeyRef.current[event.code];
            if (storedMidiNoteNumber !== undefined) {
                handleNoteOff(storedMidiNoteNumber);
                delete pressedKeyRef.current[event.code];
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        window.addEventListener("keyup", handleKeyUp);

        return () => {
            window.removeEventListener("keydown", handleKeyDown);
            window.removeEventListener("keyup", handleKeyUp);
        };
    }, [currentOctave]);

    return (
        <div className="piano-dock">
            <div className="piano-keys">
                {whiteKeys.map((key: PianoKey) => (
                    <div
                        key={key.MIDINoteNumber}
                        className={`piano-key-white ${(pressedKeys.includes(key.MIDINoteNumber)) ? 'pressed' : ''}`}
                        onMouseDown={() => handleNoteOn(key.MIDINoteNumber)}
                        onMouseUp={() => handleNoteOff(key.MIDINoteNumber)}
                        onMouseLeave={() => { if (pressedKeys.includes(key.MIDINoteNumber)) {handleNoteOff(key.MIDINoteNumber)}}}
                    >
                        {key.noteName}{key.octave}
                    </div>
                ))}
                {blackKeys.map((key: PianoKey) => (
                    <div
                        key={key.MIDINoteNumber}
                        className={`piano-key-black ${(pressedKeys.includes(key.MIDINoteNumber)) ? 'pressed' : ''}`}
                        onMouseDown={() => handleNoteOn(key.MIDINoteNumber)}
                        onMouseUp={() => handleNoteOff(key.MIDINoteNumber)}
                        onMouseLeave={() => { if (pressedKeys.includes(key.MIDINoteNumber)) {handleNoteOff(key.MIDINoteNumber)}}}
                        style={{ left: `${key.whiteIndex / whiteKeys.length * 100}%` }}
                    >
                        {key.noteName}{key.octave}
                    </div>
                )) }
            </div>
        </div>
    )
}

export default PianoDock;
