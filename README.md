# 📅 Calendar Component

#Live  website https://calander-component.vercel.app/

A premium, interactive calendar web app with seasonal backgrounds, neomorphic UI, reminders, and todos — built with **Next.js**, **React**, and **date-fns**.

![Built with Next.js](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

- **Seasonal Hero Images** — Unique background for each month, swappable via file upload (press `E`)
- **Neomorphic Design** — Soft shadow-based UI with light & dark mode toggle
- **Reminders & Todos** — Click any date to set reminders or add multi-task to-do lists
- **Dot-Based Task Parsing** — Prefix tasks with `.` to create interactive checklist items with radio buttons
- **Range Selection** — Select date ranges to bulk-assign reminders/todos
- **Hover Popups** — Preview tasks on desktop by hovering over dates
- **Desktop / Mobile Toggle** — Switch between layout modes from the toolbar
- **Month & Year Pickers** — Click the month or year on the hero to jump to any date
- **Editable Quotes** — Click the hero quote text to customize it per month
- **Persistent Data** — Schedule and quotes saved to `localStorage`; custom backgrounds stored in `IndexedDB`

---

## 🛠 Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 15 (App Router) |
| UI | React 19, Lucide Icons |
| Dates | date-fns |
| Animations | Framer Motion |
| Styling | Vanilla CSS (neomorphic) |
| Storage | localStorage + IndexedDB |

---

## 🚀 Getting Started

```bash
# Clone the repo
git clone https://github.com/your-username/calendar-comp.git
cd calendar-comp

# Install dependencies
npm install

# Start dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📁 Project Structure

```
├── app/
│   ├── layout.jsx          # Root layout (HTML, metadata, global CSS)
│   ├── page.jsx            # Home page (renders CalendarApp)
│   ├── CalendarApp.jsx     # Main calendar client component
│   └── globals.css         # All styles (neomorphic, dark mode, responsive)
├── public/
│   ├── assets/             # Monthly background images (jan–dec)
│   ├── favicon.svg
│   └── hero.png
├── next.config.mjs
└── package.json
```

---

## ⌨️ Keyboard Shortcuts

| Key | Action |
|-----|--------|
| `E` | Upload custom background for current month |

---

## 🌙 Dark Mode

Toggle via the moon/sun icon in the toolbar. The entire UI adapts — calendar grid, toolbar, popups, and action menus.

---

## 📝 License

MIT


