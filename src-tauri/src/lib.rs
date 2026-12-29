use std::sync::{Arc, Mutex};
use std::collections::HashSet;
use rustysynth::{SoundFont, Synthesizer, SynthesizerSettings};
use tinyaudio::OutputDeviceParameters;
use tauri::Manager;

struct SustainState {
    active: bool,
    held_notes: HashSet<u8>,
}

struct AudioEngine {
    synth: Arc<Mutex<Synthesizer>>,
    sustain: Mutex<SustainState>,
    _device: Mutex<tinyaudio::OutputDevice>,
}

#[tauri::command]
fn note_on(note: u8, state: tauri::State<'_, AudioEngine>) {
    state.sustain.lock().unwrap().held_notes.remove(&note);
    state.synth.lock().unwrap().note_on(0, note as i32, 100);
}

#[tauri::command]
fn note_off(note: u8, state: tauri::State<'_, AudioEngine>) {
    let mut sustain = state.sustain.lock().unwrap();
    if sustain.active {
        sustain.held_notes.insert(note);
    } else {
        state.synth.lock().unwrap().note_off(0, note as i32);
    }
}

#[tauri::command]
fn set_sustain(active: bool, state: tauri::State<'_, AudioEngine>) {
    let mut sustain = state.sustain.lock().unwrap();
    sustain.active = active;

    if !active {
        let mut synth = state.synth.lock().unwrap();
        for note in sustain.held_notes.drain() {
            synth.note_off(0, note as i32);
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .setup(|app| {
            let mut sf_file = std::fs::File::open("assets/soundfonts/SalC5Light2.sf2")
                .expect("Failed to open soundfont file");
            let soundfont = Arc::new(SoundFont::new(&mut sf_file).expect("Failed to load soundfont"));
            let settings = SynthesizerSettings::new(44100);
            let synth = Arc::new(Mutex::new(Synthesizer::new(&soundfont, &settings).expect("Failed to create synthesizer")));

            let synth_for_audio = Arc::clone(&synth);
            let mut left = vec![0.0_f32; 1024];
            let mut right = vec![0.0_f32; 1024];
            let device = tinyaudio::run_output_device(
                OutputDeviceParameters {
                    sample_rate: 44100,
                    channels_count: 2,
                    channel_sample_count: 1024,
                }, move |data| {
                    synth_for_audio.lock().unwrap().render(&mut left, &mut right);
                    data.chunks_mut(2).enumerate().for_each(|(i, frame)| {
                        frame[0] = left[i];
                        frame[1] = right[i];
                    });
                }
            ).expect("Failed to create audio output device");

            let audio_engine = AudioEngine {
                synth: synth,
                sustain: Mutex::new(SustainState {
                    active: false,
                    held_notes: HashSet::new(),
                }),
                _device: Mutex::new(device),
            };
            app.manage(audio_engine);
            Ok(())
        })
        .invoke_handler(tauri::generate_handler![note_on, note_off, set_sustain])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
