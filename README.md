# Python Learning Academy · V1.3

The Academy has three stages, taking you from absolute beginner to developing your first complete Python program.

A beginner-friendly, local browser application for learning Python through short lessons, real executable examples, practice exercises and knowledge checks.

## Windows quick start

1. Clone this repository with GitHub Desktop, or download and extract the complete ZIP from GitHub.
2. Open the project folder in File Explorer. Do not run the launcher inside the ZIP or open academy/index.html directly.
3. Double-click `START_ACADEMY.bat`. Windows may hide the `.bat` extension.
4. A browser should open at `http://127.0.0.1:8790/`. If not, paste that address into Edge or another browser.
5. Keep the command window open. Press Ctrl+C in that window to stop the application.

Alternatively, from a command prompt in the folder, run `python app.py --enable-editor` (or `py -3 app.py --enable-editor`). Python 3.11+ is recommended; no pip installs, accounts or API keys are needed for the offline Academy. The Academy only listens on the loopback interface. Do not expose it publicly. If port 8790 is busy, stop the existing service or copy of the Academy before launching.

## Contents

- Twelve introductory modules, covering first commands through a complete art-profit mini-project.
- Actual execution of the bundled examples using the local Python interpreter.
- Practice prompts, suggested solutions, one knowledge check per lesson, and completion tracking.
- Interactive Python editor in every lesson: editable code, optional standard input, output/error display, per-lesson local drafts, reset, complete runnable suggested solutions, auto-indentation, an Insert 4 spaces button, common error tips and .py download.
- Automatic exercise assessment for all twelve lessons: three checks, feedback, retry, saved best score and attempt count, separate exercise progress.
- Programming tutor: offline rule-based coach, lesson explanations, exercise hints, static code review, common error guidance and optional online generative AI.
- Integrated printable learner's handbook.
- Progress stored in local browser storage, not synced across devices or browsers.

## Development

`app.py` serves the browser interface and runs curated samples. `academy/lessons.py` contains the course content. The editor executes trusted user code with your Windows permissions, not in a security sandbox. File examples run in temporary folders. Lessons use offline examples.

Run automated tests from the project directory: `python -m unittest discover -s tests -v`.

## Roadmap (proposed)

- V1.1: Interactive code editor — implemented.
- V1.2: Automatic exercise assessment — implemented.
- V1.3: Programming tutor — offline coach and optional online AI implemented.
- V1.4: Narration, voice selection, playback controls.
- V1.5: Additional practical mini-projects.
- V2.0: Complete application development workshop.

## Limitations

Introductory material, not an advanced Python course. Narration is not yet included. The offline coach is rule-based, not an LLM. The online tutor is optional and requires API access. Assessment is rule-based: selected syntax evidence and output checks, not comprehensive tests or AI marking. It may accept hard-coded answers or reject alternative valid techniques. The editor uses batch input, not a live terminal. Drafts and completion progress are browser-local. Automated test suite covers examples, the practice runner, assessment and local HTTP endpoints. Run it using the command above. Windows and browser interaction still need user acceptance testing.

### V1.2.1 maintenance fix

After pulling updates, stop the previous command window (Ctrl+C), relaunch START_ACADEMY.bat and refresh the browser (Ctrl+F5). Older running servers may return lesson data without assessment criteria; the page now keeps lessons available and disables marking until the server is restarted. Editor failures no longer hide the entire lesson.

## V1.3 tutor setup

No setup is needed for the offline coach. The online tutor uses OpenAI's Responses API at api.openai.com. It requires separate API billing and a key; ChatGPT subscriptions do not include API usage. Use a dedicated project key and spending controls. In a Command Prompt opened in this project folder, set the environment variable `ACADEMY_OPENAI_API_KEY` to your API key for that session, then run `python app.py --enable-editor`. Optionally set `ACADEMY_OPENAI_MODEL` to a supported Responses API model (default `gpt-5.4-mini`). Do not put keys in source files, GitHub, browser drafts or screenshots. Close that command window to end its session. The tutor requests explicit consent for every online call and sends the question, lesson context and selected code/error. The API request sets store=false, but that does not guarantee zero retention. The application does not store tutor answers or automatically execute them. Offline mode is the default. Practice subprocesses do not directly inherit the tutor key, but trusted-code execution is not a security boundary. Do not run untrusted code. Online requests use a 40-second network timeout and 1200 output-token cap. Live API behaviour requires a configured account and has not been verified in this release.
