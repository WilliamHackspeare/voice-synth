import { 
    Soundfont, 
    SplendidGrandPiano, 
    ElectricPiano,
    Mellotron,
    Mallet,
    DrumMachine,
    Reverb,
    CacheStorage 
} from 'https://unpkg.com/smplr@0.12.0/dist/index.mjs';

class VirtualSynthesizer {
    constructor() {
        this.context = null;
        this.currentInstrument = null;
        this.reverb = null;
        this.storage = null;
        this.octave = 4;
        this.volume = 70;
        this.reverbMix = 0.2;
        this.sustain = false;
        this.activeNotes = new Map();
        this.isDrumMode = false;
        this.loading = false;

        this.init();
    }

    async init() {
        // Initialize audio context on first user interaction
        document.addEventListener('click', () => this.initAudioContext(), { once: true });
        document.addEventListener('keydown', () => this.initAudioContext(), { once: true });

        // Setup event listeners
        this.setupKeyboard();
        this.setupControls();
        this.setupDrumPads();
    }

    async initAudioContext() {
        if (this.context) return;

        this.context = new AudioContext();
        
        // Create cache storage for faster loading
        this.storage = new CacheStorage();
        
        // Initialize reverb
        this.reverb = new Reverb(this.context);
        
        // Load default instrument
        await this.loadInstrument('acoustic_grand_piano');
    }

    async loadInstrument(instrumentName) {
        if (!this.context) await this.initAudioContext();
        if (this.loading) return;

        this.showLoading(true);
        this.loading = true;

        try {
            // Stop all active notes
            this.stopAllNotes();

            // Handle special instruments
            if (instrumentName.startsWith('splendid-')) {
                this.currentInstrument = new SplendidGrandPiano(this.context, {
                    volume: this.volume,
                    storage: this.storage
                });
                this.isDrumMode = false;
            } else if (instrumentName.startsWith('electric-')) {
                const instruments = {
                    'electric-cp80': 'CP80',
                    'electric-pianet': 'PianetT',
                    'electric-wurlitzer': 'WurlitzerEP200'
                };
                this.currentInstrument = new ElectricPiano(this.context, {
                    instrument: instruments[instrumentName],
                    volume: this.volume,
                    storage: this.storage
                });
                this.isDrumMode = false;
            } else if (instrumentName.startsWith('mellotron-')) {
                const instruments = {
                    'mellotron-choir': 'Choir',
                    'mellotron-strings': 'Strings',
                    'mellotron-flute': 'Flute'
                };
                this.currentInstrument = new Mellotron(this.context, {
                    instrument: instruments[instrumentName],
                    volume: this.volume,
                    storage: this.storage
                });
                this.isDrumMode = false;
            } else if (instrumentName.startsWith('mallet-')) {
                const instruments = {
                    'mallet-glockenspiel': 'Glockenspiel',
                    'mallet-xylophone': 'Xylophone',
                    'mallet-vibraphone': 'Vibraphone'
                };
                this.currentInstrument = new Mallet(this.context, {
                    instrument: instruments[instrumentName],
                    volume: this.volume,
                    storage: this.storage
                });
                this.isDrumMode = false;
            } else if (instrumentName.startsWith('drums-')) {
                const instruments = {
                    'drums-808': 'TR-808',
                    'drums-909': 'TR-909'
                };
                this.currentInstrument = new DrumMachine(this.context, {
                    instrument: instruments[instrumentName],
                    volume: this.volume,
                    storage: this.storage
                });
                this.isDrumMode = true;
                this.showDrumPads(true);
            } else {
                // Regular soundfont instrument
                this.currentInstrument = new Soundfont(this.context, {
                    instrument: instrumentName,
                    volume: this.volume,
                    storage: this.storage
                });
                this.isDrumMode = false;
                this.showDrumPads(false);
            }

            // Wait for instrument to load
            if (this.currentInstrument.load) {
                await this.currentInstrument.load;
            }

            // Apply reverb
            if (this.currentInstrument.output) {
                this.currentInstrument.output.addEffect('reverb', this.reverb, this.reverbMix);
            }

            this.loading = false;
            this.showLoading(false);

        } catch (error) {
            console.error('Error loading instrument:', error);
            this.loading = false;
            this.showLoading(false);
        }
    }

    playNote(note, velocity = 80) {
        if (!this.currentInstrument || this.loading) return;

        if (this.isDrumMode) {
            // For drums, play the specific drum sound
            this.currentInstrument.start({ 
                note: note,
                velocity: velocity
            });
        } else {
            // Calculate MIDI note number
            const noteNumber = this.getNoteNumber(note);
            
            // Stop previous note if not in sustain mode
            if (!this.sustain && this.activeNotes.has(note)) {
                this.stopNote(note);
            }

            // Start new note
            const stopFn = this.currentInstrument.start({ 
                note: noteNumber, 
                velocity: velocity,
                time: this.context.currentTime
            });

            this.activeNotes.set(note, stopFn);
        }
    }

    stopNote(note) {
        if (!this.currentInstrument || this.sustain || this.isDrumMode) return;

        const stopFn = this.activeNotes.get(note);
        if (stopFn && typeof stopFn === 'function') {
            stopFn();
        } else if (this.currentInstrument.stop) {
            const noteNumber = this.getNoteNumber(note);
            this.currentInstrument.stop({ note: noteNumber });
        }
        
        this.activeNotes.delete(note);
    }

    stopAllNotes() {
        for (const [note, stopFn] of this.activeNotes) {
            if (typeof stopFn === 'function') {
                stopFn();
            }
        }
        this.activeNotes.clear();
    }

    getNoteNumber(note) {
        const noteMap = {
            'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5,
            'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11
        };
        
        const baseNote = noteMap[note];
        if (baseNote === undefined) return 60; // Default to middle C
        
        return (this.octave * 12) + baseNote;
    }

    setupKeyboard() {
        // Mouse/touch events for keys
        const keys = document.querySelectorAll('.key');
        keys.forEach(key => {
            key.addEventListener('mousedown', (e) => {
                e.preventDefault();
                const note = key.dataset.note;
                const isOctaveUp = key.dataset.octaveUp === 'true';
                const actualNote = isOctaveUp ? note : note;
                
                key.classList.add('active');
                
                if (isOctaveUp && !this.isDrumMode) {
                    const currentOctave = this.octave;
                    this.octave = currentOctave + 1;
                    this.playNote(actualNote);
                    this.octave = currentOctave;
                } else {
                    this.playNote(actualNote);
                }
            });

            key.addEventListener('mouseup', () => {
                key.classList.remove('active');
                if (!this.sustain) {
                    this.stopNote(key.dataset.note);
                }
            });

            key.addEventListener('mouseleave', () => {
                key.classList.remove('active');
                if (!this.sustain) {
                    this.stopNote(key.dataset.note);
                }
            });

            // Touch events for mobile
            key.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const note = key.dataset.note;
                const isOctaveUp = key.dataset.octaveUp === 'true';
                const actualNote = isOctaveUp ? note : note;
                
                key.classList.add('active');
                
                if (isOctaveUp && !this.isDrumMode) {
                    const currentOctave = this.octave;
                    this.octave = currentOctave + 1;
                    this.playNote(actualNote);
                    this.octave = currentOctave;
                } else {
                    this.playNote(actualNote);
                }
            });

            key.addEventListener('touchend', (e) => {
                e.preventDefault();
                key.classList.remove('active');
                if (!this.sustain) {
                    this.stopNote(key.dataset.note);
                }
            });
        });

        // Keyboard events
        const keyMap = {
            'a': 'C', 's': 'D', 'd': 'E', 'f': 'F', 
            'g': 'G', 'h': 'A', 'j': 'B', 'k': 'C',
            'w': 'C#', 'e': 'D#', 't': 'F#', 'y': 'G#', 'u': 'A#'
        };

        const drumKeyMap = {
            '1': 'kick', '2': 'snare', '3': 'hihat', '4': 'openhat',
            '5': 'clap', '6': 'crash', '7': 'ride', '8': 'tom'
        };

        let pressedKeys = new Set();

        document.addEventListener('keydown', (e) => {
            if (pressedKeys.has(e.key)) return;
            pressedKeys.add(e.key);

            const note = keyMap[e.key.toLowerCase()];
            
            if (this.isDrumMode && drumKeyMap[e.key]) {
                const drumPad = document.querySelector(`[data-drum="${drumKeyMap[e.key]}"]`);
                if (drumPad) {
                    drumPad.classList.add('active');
                    this.playNote(drumKeyMap[e.key]);
                }
            } else if (note) {
                const keyElement = document.querySelector(`[data-key="${e.key.toLowerCase()}"]`);
                if (keyElement) {
                    keyElement.classList.add('active');
                    
                    if (e.key.toLowerCase() === 'k' && !this.isDrumMode) {
                        const currentOctave = this.octave;
                        this.octave = currentOctave + 1;
                        this.playNote(note);
                        this.octave = currentOctave;
                    } else {
                        this.playNote(note);
                    }
                }
            }
        });

        document.addEventListener('keyup', (e) => {
            pressedKeys.delete(e.key);

            const note = keyMap[e.key.toLowerCase()];
            
            if (this.isDrumMode && drumKeyMap[e.key]) {
                const drumPad = document.querySelector(`[data-drum="${drumKeyMap[e.key]}"]`);
                if (drumPad) {
                    drumPad.classList.remove('active');
                }
            } else if (note) {
                const keyElement = document.querySelector(`[data-key="${e.key.toLowerCase()}"]`);
                if (keyElement) {
                    keyElement.classList.remove('active');
                    if (!this.sustain) {
                        this.stopNote(note);
                    }
                }
            }
        });
    }

    setupDrumPads() {
        const drumPads = document.querySelectorAll('.drum-pad');
        drumPads.forEach(pad => {
            pad.addEventListener('mousedown', (e) => {
                e.preventDefault();
                const drum = pad.dataset.drum;
                pad.classList.add('active');
                this.playNote(drum);
            });

            pad.addEventListener('mouseup', () => {
                pad.classList.remove('active');
            });

            pad.addEventListener('mouseleave', () => {
                pad.classList.remove('active');
            });

            // Touch events
            pad.addEventListener('touchstart', (e) => {
                e.preventDefault();
                const drum = pad.dataset.drum;
                pad.classList.add('active');
                this.playNote(drum);
            });

            pad.addEventListener('touchend', (e) => {
                e.preventDefault();
                pad.classList.remove('active');
            });
        });
    }

    setupControls() {
        // Instrument selector
        const instrumentSelect = document.getElementById('instrument-select');
        const specialInstruments = document.getElementById('special-instruments');

        instrumentSelect.addEventListener('change', async (e) => {
            specialInstruments.value = 'none';
            this.showDrumPads(false);
            await this.loadInstrument(e.target.value);
        });

        specialInstruments.addEventListener('change', async (e) => {
            if (e.target.value !== 'none') {
                instrumentSelect.value = 'acoustic_grand_piano';
                await this.loadInstrument(e.target.value);
            }
        });

        // Volume control
        const volumeSlider = document.getElementById('volume-slider');
        const volumeValue = document.getElementById('volume-value');
        
        volumeSlider.addEventListener('input', (e) => {
            this.volume = parseInt(e.target.value);
            volumeValue.textContent = this.volume;
            
            if (this.currentInstrument && this.currentInstrument.output) {
                this.currentInstrument.output.setVolume(this.volume);
            }
        });

        // Reverb control
        const reverbSlider = document.getElementById('reverb-slider');
        const reverbValue = document.getElementById('reverb-value');
        
        reverbSlider.addEventListener('input', (e) => {
            this.reverbMix = parseInt(e.target.value) / 100;
            reverbValue.textContent = e.target.value;
            
            if (this.currentInstrument && this.currentInstrument.output) {
                this.currentInstrument.output.sendEffect('reverb', this.reverbMix);
            }
        });

        // Octave selector
        const octaveSelect = document.getElementById('octave-select');
        octaveSelect.addEventListener('change', (e) => {
            this.octave = parseInt(e.target.value);
        });

        // Sustain toggle
        const sustainToggle = document.getElementById('sustain-toggle');
        sustainToggle.addEventListener('click', () => {
            this.sustain = !this.sustain;
            sustainToggle.textContent = `Sustain: ${this.sustain ? 'ON' : 'OFF'}`;
            sustainToggle.classList.toggle('active', this.sustain);
            
            if (!this.sustain) {
                this.stopAllNotes();
            }
        });
    }

    showDrumPads(show) {
        const drumPads = document.getElementById('drum-pads');
        const keyboard = document.getElementById('keyboard');
        
        if (show) {
            drumPads.style.display = 'grid';
            keyboard.style.display = 'none';
        } else {
            drumPads.style.display = 'none';
            keyboard.style.display = 'flex';
        }
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        if (show) {
            loading.classList.add('show');
        } else {
            loading.classList.remove('show');
        }
    }
}

// Initialize the synthesizer
const synth = new VirtualSynthesizer();