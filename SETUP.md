# Setup
    npx create-next-app@14 tutor --ts --tailwind --app --eslint --no-src-dir --import-alias "@/*"
    cd tutor
    npm install framer-motion lucide-react @supabase/supabase-js clsx tailwind-merge
Copy these files over the new project, then `npm run dev`. Mock mode needs no keys.
For the database, run supabase/schema.sql once in the Supabase SQL editor.
Escrow is simulated: no money moves.
