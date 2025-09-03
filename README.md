ReLive is a simple web application that lets you bring old photos back to life.
It integrates the Runware API for image and video generation with custom prompts.
Built with Next.js, TypeScript, Tailwind CSS, and deployed on Vercel.


### 1. Clone and Install
git clone <your-repo-url>
cd runware_demo
npm install

### 2. Environment Variables
Create a `.env.local` file in the project root:
RUNWARE_API_KEY=your_api_key_here

### 3. Run Dev Server
npm run dev

Visit http://localhost:3000

## Project Structure
- `app/` — Next.js App Router
- `components/` — UI components (`Uploader`, `PromptForm`, `VideoResult`)
- `lib/runware.ts` — Runware API client and helpers
- `public/photos-bg.jpg` — Background collage image

## Demo Flow
1. Upload a photo (`Uploader.tsx`)
2. Enter animation prompts (`PromptForm.tsx`)
3. Generate and preview results (`VideoResult.tsx`)

## Deployment
This app is ready to deploy on Vercel.
npm run build
npm start
