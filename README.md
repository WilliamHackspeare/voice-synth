# 🎹 Virtual Keyboard Voice Synthesizer

A beautiful and feature-rich virtual keyboard synthesizer built with the [smplr](https://github.com/danigb/smplr) library. Play a wide variety of musical instruments directly in your browser!

## ✨ Features

- **🎵 Multiple Instruments**: Choose from 18+ standard instruments including pianos, guitars, strings, brass, and synthesizers
- **🎹 Special Instruments**: High-quality sampled instruments including:
  - Splendid Grand Piano (Steinway samples)
  - Electric Pianos (CP80, Pianet T, Wurlitzer EP200)
  - Mellotron (Choir, Strings, Flute)
  - Mallets (Glockenspiel, Xylophone, Vibraphone)
  - Drum Machines (TR-808, TR-909)
- **🎛️ Sound Controls**:
  - Volume control
  - Reverb effect with adjustable mix
  - Octave selection (2-6)
  - Sustain pedal toggle
- **⌨️ Multiple Input Methods**:
  - Click/tap on virtual keys
  - Computer keyboard shortcuts (A-K for white keys, W-U for black keys)
  - Number keys (1-8) for drum pads
- **📱 Responsive Design**: Works on desktop, tablet, and mobile devices
- **🎨 Beautiful UI**: Modern gradient design with smooth animations

## 🚀 Getting Started

### Quick Start (No Installation)

Simply open the `index.html` file in a modern web browser (Chrome, Firefox, Safari, or Edge).

### Running with a Local Server (Recommended)

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm start
```

3. Open your browser and navigate to:
```
http://localhost:3000
```

### Alternative: Using Python

If you have Python installed:

```bash
# Python 3
python -m http.server 8000

# Python 2
python -m SimpleHTTPServer 8000
```

Then open `http://localhost:8000` in your browser.

## 🎮 How to Use

### Playing Notes

- **Mouse/Touch**: Click or tap on the virtual piano keys
- **Keyboard**: Use your computer keyboard:
  - White keys: `A` `S` `D` `F` `G` `H` `J` `K`
  - Black keys: `W` `E` `T` `Y` `U`
  - Drum pads: Number keys `1-8` (when drums are selected)

### Controls

1. **Instrument Selection**: Choose from the dropdown menus
   - Standard instruments in the first dropdown
   - Special high-quality instruments in the second dropdown

2. **Volume**: Adjust the master volume (0-100)

3. **Reverb**: Add atmospheric reverb effect (0-100%)

4. **Octave**: Select the octave range (2-6)

5. **Sustain**: Toggle to keep notes playing after release

### Instruments Available

#### Standard Soundfont Instruments
- Acoustic Grand Piano
- Electric Piano
- Marimba, Xylophone, Vibraphone
- Acoustic & Electric Guitars
- Violin, Cello
- Trumpet, Trombone, Saxophone
- Flute, Clarinet
- Church Organ
- Synthesizers
- Choir

#### Special High-Quality Instruments
- **Splendid Grand Piano**: Steinway samples with 4 velocity layers
- **Electric Pianos**: Vintage CP80, Pianet T, Wurlitzer EP200
- **Mellotron**: Classic tape-based sounds
- **Concert Mallets**: Professional glockenspiel, xylophone, vibraphone
- **Drum Machines**: Classic TR-808 and TR-909

## 🎵 Tips for Best Experience

1. **Use headphones or good speakers** for the best sound quality
2. **Click anywhere on the page first** to initialize the audio context
3. **Try different combinations** of instruments and reverb settings
4. **Use the sustain pedal** for ambient, flowing sounds
5. **Experiment with octaves** to find the best range for each instrument

## 🛠️ Technical Details

- Built with vanilla JavaScript (ES6 modules)
- Uses the Web Audio API via the smplr library
- Samples are loaded from CDN (no local storage required)
- Implements browser caching for faster subsequent loads
- Responsive CSS Grid and Flexbox layout

## 📱 Browser Compatibility

Works best on:
- Chrome 66+
- Firefox 60+
- Safari 12+
- Edge 79+

**Note**: Requires a secure context (HTTPS) for caching features in production.

## 🙏 Credits

- [smplr](https://github.com/danigb/smplr) - The amazing Web Audio sampler library
- Sound samples from various open-source collections
- Soundfont samples from Benjamin Gleitzman's collection

## 📄 License

MIT License - Feel free to use and modify as needed!

## 🐛 Troubleshooting

**No sound?**
- Click on the page first to initialize audio
- Check your volume settings
- Try a different browser

**Slow loading?**
- First load downloads samples from CDN
- Subsequent loads use browser cache
- Try selecting a different instrument

**Keyboard shortcuts not working?**
- Make sure the browser tab is focused
- Some keyboards may have different layouts

Enjoy making music! 🎶