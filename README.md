# DayZ Karma Krew Raid Calculator

A React web application to calculate raid requirements for the DayZ Karma Krew server. Built with React, Vite, and Material UI.

## Features

- Clean, modern dark-themed interface
- Input your ammunition and explosives inventory
- Automatically calculates what you can raid
- Shows all possible raid options for different door types
- Supports up to 5 doors per base (server maximum)
- Covers all door types:
  - Vanilla Gate (Wood/Metal)
  - BF Single Door (Wood/Metal)

## Supported Ammunition & Explosives

- 5.45x39
- 5.56x45
- 7.62x39
- 12 gauge
- 12 slugs
- 7.62x54
- .308
- mauser
- Grenade
- Landmine
- Claymore
- Plastic Explosive

## Prerequisites

Before running this application, you need to install:
- [Node.js](https://nodejs.org/) (version 16 or higher)
- npm (comes with Node.js)

## Installation

1. Install Node.js from https://nodejs.org/
2. Open a terminal in this directory
3. Install dependencies:
   ```bash
   npm install
   ```

## Running the Application

Start the development server:
```bash
npm run dev
```

The application will open in your browser at `http://localhost:5173`

## Building for Production

To create a production build:
```bash
npm run build
```

The built files will be in the `dist` directory.

## How to Use

1. Enter the amount of ammunition and explosives you have in the inventory fields
2. The calculator will automatically show you:
   - What door types you can raid
   - How many doors you can break with each ammo type
   - How much ammo you'll use
   - How much ammo will be left over
3. Compare options and choose the most efficient raid strategy

## Project Structure

```
├── src/
│   ├── App.jsx         # Main calculator component
│   ├── main.jsx        # Application entry point
│   └── index.css       # Global styles
├── index.html          # HTML template
├── package.json        # Dependencies and scripts
└── vite.config.js      # Vite configuration
```

## Technologies Used

- **React 18** - UI framework
- **Vite** - Build tool and dev server
- **Material UI (MUI)** - Component library for clean, modern design
- **Emotion** - CSS-in-JS styling (required by MUI)

## License

This project is for the DayZ Karma Krew community.
