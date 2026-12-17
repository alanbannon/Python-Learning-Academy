# Python Learning Academy · V1.0

The Academy has three stages, taking you from absolute beginner to developing your first complete Python program.

A beginner-friendly, local browser application for learning Python through short lessons, real executable examples, practice exercises and knowledge checks.

## Windows quick start

1. Clone this repository with GitHub Desktop, or download and extract the complete ZIP from GitHub.
2. Open the project folder in File Explorer. Do not run the launcher inside the ZIP.
3. Double-click `START_ACADEMY.bat`. Windows may hide the `.bat` extension.
4. A browser should open at `http://127.0.0.1:8790/`. If not, paste that address into Edge or another browser.
5. Keep the command window open. Press Ctrl+C in that window to stop the application.

Alternatively, from a command prompt in the folder, run `python app.py` (or `py -3 app.py`). Python 3.11+ is recommended; no pip installs, accounts or API keys are needed. The Academy only listens on the loopback interface. Do not expose it publicly. If port 8790 is busy, stop the existing service or copy of the Academy before launching.

## Contents

- Twelve introductory modules, covering first commands through a complete art-profit mini-project.
- Actual execution of the bundled examples using the local Python interpreter.
- Practice prompts, suggested solutions, one knowledge check per lesson, and completion tracking.
- Integrated printable learner's handbook.
- Progress stored in local browser storage, not synced across devices or browsers.

## Development

`app.py` serves the browser interface and runs curated samples. `academy/lessons.py` contains the course content. No arbitrary code is accepted from the browser in V1.0. File examples are executed in temporary folders. All external API and AI lessons are illustrative and offline.

Run automated tests from the project directory: `python -m unittest discover -s tests -v`.

## Roadmap (proposed)

- V1.1: Interactive code editor with a carefully scoped execution design.
- V1.2: Automated practice assessment and expanded quizzes.
- V1.3: AI programming tutor (optional, with explicit service configuration).
- V1.4: Narration, voice selection, playback controls.
- V1.5: Additional practical mini-projects.
- V2.0: Complete application development workshop.

## Limitations

Introductory material, not an advanced Python course. No online API calls, arbitrary code editor, AI tutor, narration or automated grading of free-text exercises yet. This release has automated tests for examples and local HTTP endpoints; Windows and browser interaction still need user acceptance testing.
