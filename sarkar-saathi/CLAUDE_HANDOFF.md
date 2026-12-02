# Sarkar Saathi - Project Handoff & Context

**To Claude (or any other developer reading this):**
This document explains the exact state of the "Sarkar Saathi" project. 

## 1. Where We Started
The original codebase consisted of a single file: `india-gov-directory.html`. It was a static directory of government links with standard font sizes, and clicking any link would redirect the user away to the external government website.

## 2. What Antigravity Built (Current State)
The project has been upgraded into an interactive, elderly-first frontend web application. The code has been split into a dedicated folder `sarkar-saathi/` containing three files:
1. `index.html` (Structure & Modals)
2. `style.css` (Premium UI & Massive Fonts)
3. `app.js` (Voice Search, Intercepts, & Accessibility Logic)

### Major Features Implemented:
* **Elderly-First Accessibility Toolbar:** A fixed toolbar at the top with `A-`, `A`, `A+` buttons that dynamically scales the font size up to 44px for maximum legibility. Also includes a high-contrast theme toggle.
* **Native Voice Search:** Integrated the browser's `Web Speech API`. Users can click the microphone button, speak their query, and the JavaScript automatically transcribes it and filters the service cards instantly.
* **Intercepted Links (Mock Dashboards):** Previously, clicking a link like "Aadhaar" redirected to UIDAI. Now, `app.js` intercepts the click (`e.preventDefault()`) and opens a simulated internal modal. It shows a "Connecting..." spinner, followed by a mock dashboard displaying verified records (e.g., "Status: Active, Record ID: IND-992"). This proves to stakeholders how the app acts as a unified navigation layer.
* **DigiLocker Consent Flow Demo:** Built a 4-step interactive modal attached to the "Connect via DigiLocker" button. It visually demonstrates the intended OAuth flow (Login ➔ OTP ➔ Consent Checkboxes ➔ Success Dashboard) as outlined in the project proposal PDF.

## 3. The Backend Reality (Important Note)
Currently, there is no real backend database or API connection. 
To fetch real citizen data from government services, Sarkar Saathi **must** be approved as an official DigiLocker Partner Organization and request read-only access to the UMANG API Gateway. Without official government API keys, any attempt to build a scraping backend will be blocked by CAPTCHAs, OTPs, and strict government firewalls.

For now, the UI perfectly simulates the intended behavior for investor and government pitches.
