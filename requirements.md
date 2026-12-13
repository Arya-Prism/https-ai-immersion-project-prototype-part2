# ClassVision — Product Requirements

## Scope

Build a responsive, interactive frontend prototype for a college class of 60 students. It demonstrates the separation of a daily attendance register from privacy-safe, aggregate classroom-engagement examples. It has no backend, authentication, external computer-vision service, or real camera connection. All attendance data is local browser demo data, persisted in `localStorage` by date.

## Class context and privacy

- Show the class as B.E. Section A, 60 students, Room 304.
- The top area shows a selected date, quick access to the last seven days, and the badge “Edge-Only • Zero Raw Photo Storage.”
- Clearly identify simulated CV metrics, scan behavior, and anonymized engagement zones as demo data rather than actual sensing or predictions.

## Attendance workflow

- Provide records for roll numbers `26CS001` through `26CS060`, with realistic Indian student names.
- Show roll number, student name, selected date, check-in time, verification method, confidence/review flag, and daily status.
- Status can be changed among Present, Absent, and Late; changes save to local browser storage for the selected date.
- Selecting another date loads or initializes that date’s records independently.
- Search matches student name and roll number. Filters include All, Present, Absent, Late, and Needs Review.
- Summary metrics reflect the selected day’s current records: class strength, Present, Absent/Late, and engagement.
- “Simulate Live Class Scan” presents an approximately three-second scan state, updates the selected day’s statuses and check-in/verification details, and flags two low-light/angle records for review. It must not access a camera.
- “Export Today's CSV” downloads the selected day’s complete attendance table as CSV.

## Anonymized insight and comparison

- Render a 6-row by 10-column seating heatmap with abstract seats classified Attentive, Distracted, or Empty.
- Provide a comparison of a legacy face-trained camera versus the privacy-first hybrid system for privacy/consent, lighting/angle errors, misidentification risk, and student comfort.

## Quality and usability

- Use a responsive, clean academic dashboard with white surfaces, soft slate/sage backgrounds, deep navy and emerald accents, and clear typography.
- Keep controls keyboard-operable and labels understandable; use responsive layouts and horizontal table overflow on smaller screens.
- No student photos, facial-recognition interface, or raw-photo storage.
