# 🧩 Pokémon React App

Frontend technical exercise built with React consuming the public PokéAPI.

## 🚀 Overview

This project is a Single Page Application (SPA) that allows users to explore Pokémon data including:

- Pokémon list and detail view
- Types and filtered Pokémon
- Abilities and their details

The application follows modern frontend practices with a clean architecture, reusable components, and proper state management.

---

## ✨ Features

### Core requirements (exercise)

- Pokémon list with:
  - Image
  - Name
  - Types
- Pokémon detail page:
  - Image
  - Name
  - Types
  - Abilities
  - Stats
- Types section with filtered Pokémon
- Abilities section with detail view
- SPA navigation

---

## 🧠 Improvements added (extra mile)

### 🔊 Pokémon Cry
- Each Pokémon detail includes its original cry audio

### 🌍 Internationalization (i18n)
- Multi-language support using react-i18next
- Supported languages:
  - English
  - Spanish

### 🎨 Theme System
- Light and Dark mode
- Persisted in localStorage

### 📱 Responsive Design
- Mobile-first approach
- Adaptive layouts

---

## 🏗️ Architecture

src/
 ├── components/
 ├── resources/
 ├── pages/
 └── routes/

- Separation between UI, services and helpers
- Strong typing with TypeScript

---

## 📡 Data Management

- API consumption via service layer
- Data transformation via helpers

---

## 🧪 Testing

Tools:
- Vitest
- React Testing Library

Tested:
- Rendering
- User interactions
- Conditional UI
- Accessibility

---

## 📝 Code Documentation

JSDoc is used to document:

- Services
- Helpers
- Data transformations

Includes:
- Params
- Returns
- Step-by-step explanations

---


## 📦 Installation

1. Install dependencies:
   npm install

2. Run project:
   npm run dev

---

## 🌐 Deployment

The app can be deployed using:

- Vercel
- Netlify

---

## 📌 Notes

This project was built as a frontend technical exercise demonstrating:

- Clean architecture
- API integration
- UI/UX improvements
- Testing practices



Created by Francisco Javier Expósito Bautista.