# Pinpoint Time Finder

A lightweight, zero-dependency web application that calculates and displays the exact **True Solar Time**, **15° Longitudinal Zone Time**, and **UTC** for any pinned coordinate on Earth.

## Features
- **Interactive World Map:** Click anywhere on the equirectangular coordinate grid to drop a pin.
- **True Solar Time:** Calculates astronomical solar time from exact longitude (4 minutes per degree) adjusted with the **Equation of Time**.
- **15° Longitudinal Zone Time:** Displays standard geographical time zone offsets based on 15° meridian bands.
- **GPS & Coordinate Input:** Jump directly to your device's GPS location, enter custom latitude/longitude coordinates, or choose from quick city presets.
- **Zero Dependencies:** Built purely with HTML5 Canvas, CSS3, and Vanilla JavaScript—ready to host immediately on **GitHub Pages**.

## Project Structure
```text
├── index.html   # Main application markup
├── style.css    # Dark-mode responsive UI styling
├── app.js       # Map rendering, solar calculations, and live clock engine
└── README.md    # Project documentation
```

## How to Deploy on GitHub Pages
1. Create a new repository on GitHub (e.g., `pinpoint-time-finder`).
2. Upload `index.html`, `style.css`, `app.js`, and `README.md` to the root of the repository.
3. Go to **Settings → Pages** in your GitHub repository.
4. Under **Build and deployment**, select **Deploy from a branch**, choose `main` (and `/ (root)`), and click **Save**.
5. Your app will be live at `https://<your-username>.github.io/pinpoint-time-finder/`.
