# SecureTest – D385 Software Security and Testing

A Mimo-style Linux study app for WGU **D385 Software Security and Testing**. Text-to-speech is **on by default**.

## What's inside
- **5 units, 17 bite-sized lessons:** Web App Vulnerabilities · REST/API Authentication · Permissions & Identity · Debugging & Log Analysis · Mitigations & Testing
- Mimo-style lesson path with learn cards, multiple choice, true/false, fill-in-the-code-blank and put-in-order questions
- Missed questions come back at the end of the lesson
- XP, daily streak and hearts (hearts refill daily, and each correct Practice answer gives one back)
- **Practice:** Quick 10, 30-question practice exam, mistakes review, and practice by unit
- Glossary with search
- **Text-to-speech:** reads every card and question aloud by default. 🔊 button in the top bar to mute; speed, voice engine and auto-read in Settings

## Install

**Debian / Ubuntu / Mint (.deb)** – installs the `espeak-ng` voice automatically:
```bash
sudo apt install ./SecureTest-D385-1.0.0.deb
```

**Any distro (AppImage):**
```bash
chmod +x SecureTest-D385-1.0.0.AppImage
./SecureTest-D385-1.0.0.AppImage
```
For speech with the AppImage, install a voice engine if you don't have one: `sudo apt install espeak-ng`, or `sudo dnf install espeak-ng`.

To build fresh copies: **Actions → Build Linux app → Run workflow**, then download `SecureTest-linux` from the finished run. Pushing a `v*` tag also attaches them to a GitHub Release.

## Run from source
```bash
npm install
npm start          # run
npm run dist       # build AppImage + .deb into dist/
```

## Keyboard
`1`–`4` pick an answer · `Enter` check/continue · `Esc` stop speaking
