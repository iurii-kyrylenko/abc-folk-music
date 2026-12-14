# Folk Music Generator (FMG) — Frontend

A web application for generating, editing, visualizing, and playing musical tunes in **ABC notation**. Built as the interactive frontend for the [ABC Folk Music Transformer](https://github.com/iurii-kyrylenko/abc_folk_music_transformer) model.

## Features

- **Tune Composition:** Generate melodies using a lightweight (4.8M parameters) model trained on the IrishMAN dataset (sander-wood/irishman, ~216K folk tunes).
- **Interactive ABC Editor:** Write, paste, or tweak raw ABC notation directly in the browser with instant syntax updates and URL-shareable tune states (`?abc=...`).
- **Live Sheet Music Rendering:** Automatically engraves ABC notation into standard musical score notation in real time.
- **Built-in Audio Synthesizer & Playback:**
  - Play and stop generated or edited tunes directly in the browser.
  - Adjustable playback tempo slider (`0%` – `200%`+) to practice or audition melodies at any speed.
- **Workspace & Project Management:** TO DO.


## Getting Started

### Prerequisites

- **Node.js** (v18+ recommended)
- **npm**, **yarn**, or **pnpm**
- Running backend API serving the [ABC Folk Music Transformer](https://github.com/iurii-kyrylenko/abc_folk_music_transformer) model (for the **Generate Tune** workflow)

### Installation

1. **Clone the repository:**

2. **Install dependencies:**
```bash
npm install
```


3. **Configure environment variables:**
Create a `.env` (or `.env.local`) file in the root directory and point it to your model inference API:
```
RENDER_API_URL =
RENDER_API_KEY =
```

4. **Start the development server:**
```bash
npm run dev
```


5. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Usage

1. **Generate a Tune:** Navigate to **Generate Tune** in the sidebar to prompt the Transformer model and produce new ABC folk melodies.
2. **Play & Edit:** Open **Play Tune** (or load any tune via the `?abc=` query parameter) to inspect the raw ABC code, adjust chords or notes, view the rendered sheet music, and control audio playback and tempo.
3. **Share Tunes:** Copy the browser URL on the **Play Tune** page—the full ABC notation is encoded in the URL query string for effortless sharing.

## Tech Stack

* **ABC Rendering & Audio:** [abcjs](https://www.abcjs.net/) *(or your chosen ABC rendering/synth library)*
* **Frontend Framework:** React / TanStack
* **Styling:** Tailwind CSS
* **Model Backend:** [ABC Folk Music Transformer](https://github.com/iurii-kyrylenko/abc_folk_music_transformer)

## Related Repositories

* **Pre-trained Model & Training Pipeline:** [iurii-kyrylenko/abc_folk_music_transformer](https://github.com/iurii-kyrylenko/abc_folk_music_transformer)

## License

This project is licensed under the MIT License — see the LICENSE file for details.
