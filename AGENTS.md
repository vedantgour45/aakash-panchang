# Project Guidelines

## Tech Stack
- **Framework**: React 19 with TypeScript
- **Build Tool**: Vite 8
- **Styling**: Tailwind CSS 4
- **3D Graphics**: Three.js with @react-three/fiber and @react-three/drei
- **Animations**: Framer Motion, GSAP
- **State Management**: Zustand
- **Data Fetching**: @tanstack/react-query, axios
- **Routing**: react-router-dom
- **Astronomy**: astronomia, @ishubhamx/panchangam-js
- **Particles**: @tsparticles
- **Icons**: lucide-react

## Commands
- `npm run dev` - Start development server
- `npm run build` - Type check and build for production
- `npm run lint` - Run ESLint
- `npm run preview` - Preview production build

## Code Style
- Use TypeScript for all new code
- Follow existing component patterns and naming conventions
- Use Tailwind CSS for styling
- Use clsx and tailwind-merge for conditional class names
- No comments unless explicitly requested

## Architecture Notes
- This is a solar calendar/panchang application with 3D visualizations
- Uses modern React patterns (hooks, functional components)
- State managed via Zustand stores
- API calls handled through react-query and axios
