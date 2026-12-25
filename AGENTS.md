# P.6 Art website (T. Roy): rules for Claude

Live: https://lawrenceroy1-lab.github.io/p6-arts/ (GitHub Pages from main). Plain HTML, CSS and JavaScript, no build step. Content lives in content/*.json. All three P.6 classes (6/1, 6/2, 6/3).

## Standing rules from Lawrence (all 7 sites, Dec 2026)

These come from Lawrence's own messages. Newer rules here win over older notes in this repo.

- **Who:** Lawrence Jose, called "T. Roy" on the class sites (never "Teacher Lawrence"). He is a beginner with code: give him simple steps, one at a time.
- **Writing:** no em dashes anywhere. English names only in examples and stories (Lily, James, Emma, Tom, Sophie).
- **Fractions (Maths and all maths content):** always stacked, number over a line over number, as on paper. Never ½ or 1/2, including formula boxes, picture text and Thai lines.
- **Worked problems (Maths):** the drawing matches the book's drawing; the solution is numbered steps; each step highlights the part of the picture being talked about or solved for. Every exercise has a Show answer step, and the final answer looks like the book's answer (for example the book's table). Book content goes in the normal lessons, not a Challenge tab.
- **Pictures:** no picture sits on its own. Every picture for a card (real photo, ChatGPT picture, original diagram, banner) goes into one gallery: the best-looking one is the big hero, every other version is a tile.
- **New pictures:** no Canva. Write detailed, numbered ChatGPT or Gemini image prompts in a PDF, 5 per page. Lawrence makes the images and sends them back by number.
- **One design:** all 7 sites share css/roy.css (study-hub has its own copy of the look). Back and "Back to all units" buttons on every page, a clean top bar with few buttons.
- **Cache:** after changing any CSS or JS, bump its ?v= number in every HTML file that loads it.
- **Scores:** logins and tests go to the Google Sheet "P6 Maths Scores" (tab Scores) through the Apps Script web app. The deployed script is version 7 (staff logins). Never ask Lawrence to paste an older Code.gs from this repo: it would drop staff logins. After any change near logging, test that a row still arrives.
- **Testing without fake students:** use unit-check.html (Maths) or a staff login, so no fake student rows land in the sheet.
- **Other Claude threads push here too:** run `git pull --rebase` with a clean tree just before every push.
- **Files for Lawrence** (PDFs, decks, prompt lists) go in his project folder "Claude Projects": School/{Maths, English, Art, PE and Health}, Tutoring/{Daisy, Lyra, Issie}. Log work in "Claude work log.txt".
- **Live checks:** check every change live on a laptop width (about 1366 px) and a phone width (about 400 px).
- **Shared Scores tab (Dec 16 2026):** Maths, Arts, English and Health all log to the Scores tab. English rows have a Section starting "English" and a Unit starting "Eng " (e.g. "Eng 5"); Health rows have a Section starting "Health". Each site's leaderboard and teacher page keep only their own rows. Keep this tagging when you touch logging.
- **Readable colours:** question, answer and teaching text colours were deepened to pass 4.5:1 contrast (Dec 16 2026). Don't lighten them again.

## Winter night look (25 Dec 2026, Lawrence: "a good, nice themed look", not plain AI style)

- css/winter.css is loaded LAST on every page (just before </head>): starry night sky, dark glass top bar, gold main buttons; lessons, tests and game pages sit on light paper. Same file on all four class sites; copy it to each when you change it and bump its ?v=.
- During a Unit Test, links to other pages (Games, Leaderboard) ask our own kind question (tests.js linkGuard) instead of the browser's "Leave site?" box, which scared pupils.
- Layout (25 Dec 2026, Lawrence): home pages show the unit buttons first, compact, fitting one screen; the big welcome is a slim band (.r-hero.r-band) near the bottom. Unit pages list the modules first; Practice, Unit Test, Games and Thai come after. No animation, fixed backgrounds or blur (weak school laptops). season.js has 31 daily quotes.

## Book path (Dec 25 2026)
unit.js bookPath() renders into #tabs: single-page tabs as .bp-single buttons, Lessons/Draw/Book activities as collapsible groups with each item and its page. #bookBar above #view: Step x of y over need, words, slides, guides, activities, then Unit test. setHash() updates curI and calls markBook(). Check global names against people.js before adding (itemName clash broke the page once).
