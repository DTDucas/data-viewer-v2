# JSON Data Viewer V2

![JSON Data Viewer V2](https://img.shields.io/badge/Next.js-16.1-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![License](https://img.shields.io/badge/license-MIT-green)

Advanced JSON visualization and analysis tool with schema detection, tree exploration, and metadata insights. Built with Next.js 15 and shadcn/ui.

## ✨ Features

- **📝 JSON Input**: Paste JSON directly or upload .json files
- **🌳 Tree Viewer**: Recursive tree visualization with expand/collapse
- **🔍 Expand/Collapse All**: Control all nodes at once
- **📊 Schema Detection**: Automatic JSON schema analysis and display
- **📈 Metadata Analysis**:
  - File size calculation
  - Maximum depth tracking
  - Total key count
  - Type distribution with visual charts
- **💾 LocalStorage Caching**: Automatically saves and restores your data
- **🎨 Modern UI/UX**:
  - Dark theme with gradient accents
  - Glass morphism effects
  - Smooth animations
  - Professional color palette
- **📱 Responsive Design**: Works on desktop, tablet, and mobile

## 🚀 Live Demo

Visit the live application: [https://dtducas.github.io/data-viewer-v2](https://dtducas.github.io/data-viewer-v2)

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript 5
- **UI Library**: shadcn/ui
- **Styling**: Tailwind CSS 4
- **Icons**: Lucide React
- **Notifications**: Sonner

## 📦 Installation

### Prerequisites

- Node.js 20 or higher
- npm or yarn

### Local Development

1. Clone the repository:

```bash
git clone https://github.com/DTDucas/data-viewer-v2.git
cd data-viewer-v2
```

1. Install dependencies:

```bash
npm install
```

1. Run the development server:

```bash
npm run dev
```

1. Open [http://localhost:3000](http://localhost:3000) in your browser

## 🏗️ Build for Production

To create a production build:

```bash
npm run build
```

The static files will be generated in the `out` directory.

## 🌐 Deployment

### GitHub Pages

This project is configured for automatic deployment to GitHub Pages via GitHub Actions.

1. Push your code to the `main` branch
2. The GitHub Actions workflow will automatically build and deploy
3. Enable GitHub Pages in repository settings (Settings → Pages)
4. Select "GitHub Actions" as the source

### Manual Deployment

If you want to deploy manually:

```bash
npm run build
```

Then upload the contents of the `out` directory to your hosting provider.

## 📖 Usage

1. **Input JSON**:

   - Paste JSON text in the left panel
   - Or click "Upload" to select a .json file

2. **View Tree**:

   - Click on object/array nodes to expand/collapse
   - Use "Expand All" / "Collapse All" for bulk actions
   - Hover over values to see copy button

3. **View Schema**:

   - Switch to "Schema" tab to see JSON structure
   - Type information for all fields

4. **Check Metadata**:
   - See file size, depth, and key count
   - View type distribution chart

## 🎨 Color Palette

- **Primary**: Purple gradient (#8B5CF6 → #6366F1)
- **Secondary**: Cyan (#06B6D4)
- **Background**: Dark slate (#0F172A, #1E293B)
- **Type Colors**:
  - Object: Purple (#8B5CF6)
  - Array: Cyan (#06B6D4)
  - String: Green (#10B981)
  - Number: Amber (#F59E0B)
  - Boolean: Purple (#6366F1)
  - Null: Slate (#94A3B8)

## 📄 License

MIT License - feel free to use this project for personal or commercial purposes.

## 👤 Author

**Tran Quang Duong (DTDucas)**
Email: <baymax.contact@gmail.com>

## 🤝 Contributing

Contributions, issues, and feature requests are welcome! Feel free to check the [issues page](https://github.com/DTDucas/data-viewer-v2/issues).

## ⭐ Show your support

Give a ⭐️ if this project helped you!

---

Built with ❤️ using Next.js 15 and shadcn/ui
