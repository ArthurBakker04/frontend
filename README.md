# SubsidieBuddy Admin Panel

Een intern admin panel voor medewerkers om subsidie-regelingen te beheren.

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite
- **Backend**: Supabase (Auth + PostgreSQL)
- **Routing**: React Router v6
- **Styling**: Tailwind CSS + shadcn/ui
- **Data Fetching**: React Query (@tanstack/react-query)

## Database Schema

Het `internal` schema bevat:
- `regelingen` - Subsidie regelingen
- `verstrekkers` - Subsidie providers
- `klant_matches` - Klant-subsidie matches

Het `public` schema bevat:
- `profiles` - User profielen
- `user_roles` - User rollen en permissions

## Setup

1. **Clone en installeer dependencies:**
   ```bash
   npm install
   ```

2. **Environment variabelen:**
   
   Maak een `.env` bestand in de root met:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. **Start development server:**
   ```bash
   npm run dev
   ```

## Project Structuur

```
src/
├── lib/
│   ├── supabase.ts          # Supabase client
│   └── utils.ts             # Utility functies
├── contexts/
│   └── AuthContext.tsx      # Auth state management
├── components/
│   ├── ui/                  # shadcn/ui components
│   ├── layout/
│   │   ├── Sidebar.tsx      # Navigatie sidebar
│   │   ├── Navbar.tsx       # Top navbar met user info
│   │   └── Layout.tsx       # Main layout wrapper
│   └── ProtectedRoute.tsx   # Route protection
├── pages/
│   ├── Login.tsx            # Login pagina
│   ├── Dashboard.tsx        # Dashboard met stats
│   ├── Matches.tsx          # Matches overzicht (placeholder)
│   ├── Regelingen.tsx       # Regelingen overzicht (placeholder)
│   ├── Verstrekkers.tsx     # Verstrekkers overzicht (placeholder)
│   └── ActivityLogs.tsx     # Activity logs (placeholder)
├── types/
│   └── database.types.ts    # Database TypeScript types
├── App.tsx                  # Main app met routing
└── main.tsx                 # Entry point
```

## Features

### Geïmplementeerd (MVP)
- ✅ Login met Supabase Auth
- ✅ Protected routes
- ✅ Responsive sidebar navigatie
- ✅ User navbar met uitlog functie
- ✅ Dashboard met statistieken (placeholder data)
- ✅ Placeholder pagina's voor toekomstige features

### Toekomstige Features
- [ ] CRUD operaties voor Regelingen
- [ ] CRUD operaties voor Verstrekkers
- [ ] Matches management en filtering
- [ ] Activity logs overzicht
- [ ] Zoek en filter functionaliteit
- [ ] Bulk acties
- [ ] Export functies
- [ ] User management

## Supabase Setup

Zorg ervoor dat je Supabase project het volgende heeft:

1. **Email/Password auth ingeschakeld**
2. **Database schemas**:
   - `internal` schema met tabellen: regelingen, verstrekkers, klant_matches
   - `public` schema met tabellen: profiles, user_roles
3. **Row Level Security (RLS)** policies voor de tabellen

## Development

```bash
# Start dev server
npm run dev

# Build voor productie
npm run build

# Preview productie build
npm run preview

# Lint
npm run lint
```

## Styling

Het project gebruikt:
- **Tailwind CSS** voor utility-first styling
- **shadcn/ui** components voor consistente UI
- **Blue** als primary color
- Responsive design met mobile-first approach

## Deployment op Railway

Het project is geconfigureerd voor deployment op Railway met geautomatiseerde deployment via Dockerfile.

### Vereisten

1. **Railway account** - Meld je aan op [railway.app](https://railway.app)
2. **GitHub repository** - Je project moet op GitHub staan
3. **Supabase credentials** - Je hebt je Supabase URL en anon key nodig

### Stappen voor Deployment

1. **Push je code naar GitHub**
   ```bash
   git add .
   git commit -m "Add Dockerfile for Railway deployment"
   git push origin main
   ```

2. **Maak een nieuw Railway project**
   - Ga naar [railway.app](https://railway.app) en log in
   - Klik op "New Project"
   - Selecteer "Deploy from GitHub repo"
   - Kies je repository

3. **Configureer Environment Variables**
   
   In de Railway dashboard, ga naar je service → Variables tab en voeg toe:
   
   ```
   VITE_SUPABASE_URL=your_supabase_project_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
   
   **Belangrijk**: Deze variabelen zijn nodig tijdens de build omdat Vite ze in de bundle inbakt.

4. **Railway detecteert automatisch de Dockerfile**
   
   Railway zal automatisch:
   - De Dockerfile detecteren
   - De applicatie bouwen met de environment variables
   - De app deployen en een URL genereren

5. **Verify deployment**
   
   Railway geeft je een publieke URL. Je applicatie zou nu live moeten zijn!

### Docker Build Details

Het project gebruikt een **multi-stage Docker build**:
- **Stage 1 (builder)**: Installeert dependencies en bouwt de Vite applicatie
- **Stage 2 (production)**: Serveert de gebouwde assets met nginx

Dit resulteert in een kleine, geoptimaliseerde productie image.

### Railway Auto-Deploy

Railway deployt automatisch bij elke push naar de main branch (of de branch die je configureert). Je kunt dit aanpassen in de Railway dashboard onder "Settings" → "Deployments".

### Troubleshooting

**Build faalt met "VITE_SUPABASE_URL is not defined"**
- Zorg ervoor dat je de environment variables hebt ingesteld in Railway
- Controleer dat de variabelen exact `VITE_SUPABASE_URL` en `VITE_SUPABASE_ANON_KEY` heten

**App werkt niet na deployment**
- Controleer de Railway logs voor errors
- Verify dat alle environment variables correct zijn ingesteld
- Zorg dat je Supabase project toegankelijk is vanaf het internet
