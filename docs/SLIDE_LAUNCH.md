# Slide deck keyboard launch

The live site listens for the lowercase or uppercase key sequence `slides`. Type the six letters in order, with no more than 1.2 seconds between keys. The sequence is ignored while focus is in an input, text area, select, or editable region, and when the browser is composing text or sending modified/repeated keys. It opens the local slide deck in a new tab and does not add a visible site control.

The deck stays local. The launcher opens `http://localhost:4173/`, so the deck's Vite preview must be running on the same computer. From the deck folder, build it and run `npm run preview`; Vite's default preview port is 4173. If the preview is stopped, the browser will show its normal localhost connection error. Other site visitors do not receive the deck with the site.

The launcher is in `slides-launch.js`; `index.html` loads it separately from the main site script.
