# ClassVision — Architecture and Design

## Architecture

ClassVision is a client-only React application served and bundled with Vite. There is no server, database, authentication, or connection to a real camera or computer-vision model. The browser owns attendance state and persists records by ISO date in `localStorage`; CSV generation uses a browser-created Blob download. Engagement indicators and the seat-zone heatmap are clearly labeled simulated, anonymized demonstration data. The React app is organized into a main dashboard component and small, purpose-specific presentation helpers in `src/main.jsx`, with visual rules in `src/styles.css`.

## Design direction: Quietly confident academic operations

- **Design Movement:** Contemporary editorial software design, balancing precise data density with the quiet restraint of a modern academic journal.
- **Core Principles:** Make the daily attendance workflow primary; label simulated computer-vision insights honestly; keep every state change legible; provide generous breathing room around compact data.
- **Color Philosophy:** Warm off-white and pale sage-gray create a calm working surface; deep ink navy anchors trust and readability; restrained emerald signals verified/positive states, with muted amber for review and coral for absence.
- **Layout Paradigm:** A compact persistent left rail frames a broad operational workspace. The class identity and date controls lead into four summary cards, an attendance-first table, and a lower insight band for seat zones and the privacy comparison.
- **Signature Elements:** A segmented emerald/navy ClassVision mark; soft outlined status pills with tiny state dots; a 6-by-10 abstract seat map of rounded cells rather than person imagery.
- **Interaction Philosophy:** Controls are direct and reversible. Date selection changes the attendance dataset; status updates save at once; scan activity is shown as progress rather than implying a connected camera; search and filters stay close to the table.
- **Animation:** Short, low-amplitude transitions; an emerald sweep and progress indicator for the three-second simulated scan; no continuous motion in the normal dashboard.
- **Typography System:** Manrope for page titles and display labels; DM Sans for table data, controls and explanatory copy. Use tabular numerals for roll numbers, times, and KPI values.
- **Brand Essence:** A practical attendance and classroom-insight workspace that brings visibility without identifying students. Personality: composed, transparent, dependable.
- **Brand Voice:** Direct and reassuring, with no surveillance euphemisms. Example: “Class is in session. Your records stay here.” and “Engagement, without identity.”
- **Wordmark & Logo:** A custom compact mark formed by an emerald open-viewfinder corner and a navy central seat/dot, paired with a two-weight ClassVision wordmark.
- **Signature Brand Color:** Deep evergreen `#167b61`.
