# CALVIN HOME — Site vitrine « Showroom »

Site statique (HTML5 / CSS3 / JavaScript), sans serveur, sans base de données.
Pointe-Noire · Showroom KM4 · République du Congo.

---

## 1. Ouvrir le site (sur un ordinateur)

1. Si le projet est livré en **plusieurs archives ZIP**, extrayez-les **toutes dans le même dossier**
   (acceptez la fusion/le remplacement si votre système le demande). Les fichiers se complètent sans perte :
   la partie 1 contient le site et les images, la partie 2 contient le reste des vidéos.
2. Double-cliquez sur **`index.html`** : le site s’ouvre dans Chrome.
3. Gardez le dossier `assets/` à côté de `index.html` (ne déplacez pas les fichiers séparément).

> Le site fonctionne aussi en double-clic (`file://`) : aucune dépendance externe, polices incluses.

## 2. Mettre le site en ligne (hébergement)

Envoyez **tout le contenu du dossier** (pas le dossier lui-même) à la racine de votre hébergement :

| Hébergement | Méthode |
|---|---|
| **Netlify** (gratuit) | netlify.com → *Add new site → Deploy manually* → glissez le dossier complet. |
| **Vercel** | Importez le dépôt GitHub (framework « Other ») : `vercel.json` fournit la commande de build. |
| **GitHub Pages** | Déposez les fichiers dans un dépôt → *Settings → Pages* → branche `main`, dossier `/ (root)`. |
| **Hébergement mutualisé / cPanel** | Gestionnaire de fichiers → `public_html/` → envoyez tous les fichiers (ou un ZIP puis « Extraire »). |

Aucune configuration serveur n’est nécessaire. Activez le **HTTPS** (gratuit chez les hébergeurs ci-dessus).
Les liens sont tous relatifs : le site fonctionne à la racine d’un domaine comme dans un sous-dossier.

## 3. Structure du projet

```
index.html            Accueil (hero, expertises, aperçu catalogue, showroom, avis, devis)
catalogue.html        Catalogue complet : filtres, pagination, visionneuse photo/vidéo
css/style.css         Styles (palette beige / bois / bronze / noir profond)
js/common.js          Icônes SVG, liens WhatsApp, menu mobile, animations
js/motion.js          Motion design GSAP (hero, révélations, parallaxe, transitions de page)
js/vendor/            GSAP 3.15.1 + ScrollTrigger (auto-hébergés : la CSP n’autorise que « self »)
DESIGN-DNA.md         Identité visuelle : palette, typographies, composants, mouvement
js/home.js            Hero, avis, formulaires (devis, avis)
js/catalogue.js       Filtres, pagination, visionneuse
js/data.js            LISTE DES ARTICLES (photos + vidéos, voir §11 et §12) — modifiable
js/avis-valides.js    Avis validés ajoutés manuellement (vide au départ)
js/reviews.js         Avis clients via Supabase (REST)
js/supabase-config.js Configuration Supabase (vide par défaut)
supabase/migrations/  Table des avis + règles RLS
scripts/gen-config.js Génère la config Supabase au build (Vercel)
vercel.json           Configuration de déploiement
assets/brand/         Logo officiel CALVIN HOME + favicons (tirés du vrai logo)
assets/img/           90 photos pleine taille (WebP)
assets/thumbs/        Miniatures de la grille (WebP, chargement rapide)
assets/video/         20 vidéos (MP4 H.264, optimisées pour le démarrage rapide)
assets/posters/       Images d’aperçu des vidéos
assets/fonts/         Polices Cormorant Garamond et Jost (auto-hébergées)
```

## 4. Ce que l’on peut modifier facilement

- **Numéro WhatsApp / téléphone** : `js/common.js`, objet `CH_CONFIG` en haut du fichier
  (`phoneDisplay` pour l’affichage, `phoneIntl` pour le lien `wa.me`, format international sans `+`).
  Tous les boutons, formulaires et le bouton flottant se mettent à jour automatiquement.
- **Catalogue** : `js/data.js`. Chaque article a `cat` (catégorie), `title` (titre), `file`, `thumb`.
  Catégories : `aluminium`, `bois`, `garnissage`, `decoration`, `construction`, `general`.
  Pour reclasser un article, changez simplement sa valeur `cat`.
  Pour ajouter un article : copiez la photo dans `assets/img/`, une miniature (≈ 640 px) dans `assets/thumbs/`, puis ajoutez une ligne dans `data.js`.
- **Avis clients** : voir la section 6.

## 5. WhatsApp

- Numéro utilisé : **+242 06 452 27 22**, repris des documents fournis (LISEZ-MOI des archives et fiches produit du catalogue). Lien : `https://wa.me/242064522722`.
- **À tester une fois en ligne** : cliquez sur un bouton WhatsApp depuis un téléphone pour confirmer que la conversation s’ouvre bien avec ce numéro.
- Messages préremplis : contact général, devis, renseignements produit (avec le nom et la référence de l’article),
  renseignements sur un service, visite du showroom.
- Les formulaires **n’envoient rien à un serveur** : ils ouvrent WhatsApp avec le message déjà rédigé, que le visiteur envoie lui-même.

## 6. Avis clients (Supabase, avec validation)

1. Le visiteur envoie nom, note (1–5) et commentaire → une ligne est créée dans `calvin_home_reviews` (Supabase) avec `status = 'pending'` (`js/reviews.js`, API REST).
2. L'avis n'est **jamais affiché** tant que `status` ≠ `'approved'` : la sécurité par lignes (RLS, voir `supabase/migrations/`) n'autorise le public qu'à **déposer** un avis en attente et à **lire** les avis approuvés ; aucune modification ni suppression publique ; champs validés par la base (nom ≤ 60, note 1–5, texte ≤ 800).
3. Pour publier : tableau de bord Supabase → Table Editor → `calvin_home_reviews` → passer `status` à `approved`.

La table et les règles RLS sont déjà créées dans le projet Supabase. **Activation sur le site** : définir `SUPABASE_URL` et `SUPABASE_ANON_KEY` (clé publishable/anon, jamais service_role) dans Vercel (voir `.env.example`) ; le build génère `js/supabase-config.js`.

**Sans ces variables**, repli honnête sur WhatsApp (l'interface indique le mode actif). Aucune base n'est simulée.

## 7. Informations à compléter / confirmer

- **Adresse précise et horaires du showroom KM4** : non confirmés dans les documents, donc **non affichés**.
  Le site indique qu’ils sont communiqués sur WhatsApp. Quand vous les aurez, ajoutez-les dans `index.html`, section `#showroom`.
- **Classement des articles** : fait d’après ce que l’on voit sur chaque photo/vidéo
  (canapés → Garnissage, pièces aménagées → Décoration, meubles et portes → Bois et meubles, cuisines/chantiers → Construction,
  fenêtres → Aluminium, le reste → « Autres réalisations »). Vérifiez-le et corrigez `cat` dans `data.js` si besoin.
  La catégorie Aluminium ne compte que 2 vidéos : ajoutez des photos de portes/fenêtres/baies vitrées aluminium pour l’enrichir.

## 8. Rapport de fusion des deux archives

- Archives : `CALVIN_HOME_SHOWROOM_PARTIE_1.zip` (65 fichiers) et `…PARTIE_2.zip` (67 fichiers).
- **52 photos identiques dans les deux archives** (comparaison octet par octet) → conservées une seule fois, aucune perte.
- **20 vidéos** : 9 dans la partie 1 + 11 dans la partie 2, aucun doublon → toutes conservées.
- Logo officiel `logo-calvin-home-officiel.jpg` (identique dans les deux) : conservé tel quel (1492 × 672), jamais redessiné ni modifié.
  Les favicons sont un simple recadrage de l’emblème de ce logo.
- Ancien `index.html` et `catalogue.json` : remplacés par la nouvelle refonte (la liste d’articles est reprise dans `js/data.js`).
- **Total : 72 médias, tous visibles dans le catalogue** (6 pages de 12).

## 9. Optimisation et limites techniques

- Images WebP déjà légères ; miniatures dédiées pour la grille ; chargement différé (`loading="lazy"`).
- Vidéos : remuxées sans perte avec `faststart` (lecture immédiate dans Chrome), chargées à la demande.
  Elles sont déjà très compressées (format WhatsApp, 368 × 656 ou 640 × 368 px).
- **Qualité vidéo** : en plein écran sur grand écran, ces petites vidéos apparaissent un peu floues. Pour un rendu « cinéma »,
  remplacez-les par les originaux en haute définition (1080p) du téléphone, avec le même nom de fichier.
- Aucun script externe, aucune police externe, aucun suivi.

## 10. Navigateurs et tests

Tests automatisés Playwright/Chromium (bureau 1366×800 et émulation Pixel 7) : logo, 5 expertises, liens WhatsApp, hero vidéo, menu mobile, devis, validation d’avis, pagination (6 pages), filtres (comptes exacts), visionneuse photo/vidéo, décodage des 20 vidéos, 72 vignettes chargées, console sans erreur, aucune requête en échec.
Les règles RLS Supabase ont été testées en base (rôle anonyme) ; le flux navigateur → Supabase a été testé avec un réseau simulé, le réseau de la session bloquant supabase.co.

## 11. Mise à jour du 14/11/2026 — 10 nouvelles vidéos (2 archives)

- Ajout des 10 vidéos des archives `CALVIN_HOME_videos_partie_1.zip` (4) et `…partie_2.zip` (6), regroupées dans le même catalogue (réf. `CH-V201` à `CH-V210`, badge « Nouveau »).
- Fichiers web : `assets/video/calvin-home-nXX.mp4` ; aperçus : `assets/posters/calvin-home-nXX.webp`.
  Remux `faststart` sans perte (une seule vidéo > 3 Mo n'a pas gagné à être recompressée : conservée telle quelle).
- **Originaux conservés** dans `sources/videos-originales/` (exclus du déploiement via `.vercelignore`), avec manifeste (résolution, durée, poids, SHA-256).
- Qualité : sources en basse définition (max 854×480 en paysage, 576×1024 en vertical) → **aucune vidéo n'est présentée comme 720p/1080p** ; aucune mise à l'échelle artificielle ni bandes floues (lecteur en `object-fit: contain`).
- Catalogue : **81 médias affichés = 52 photos + 29 vidéos** (82 dans `js/data.js` : la vidéo « L’équipe CALVIN HOME », n°78, est masquée par `"hidden":true`, son fichier est conservé), recherche texte (insensible aux accents), filtres, pagination (12 par page).
- Accueil : section « Nos dernières vidéos » et animation d'un menuisier avant le pied de page (SVG, respecte `prefers-reduced-motion`).
- Devis : en plus de l'ouverture de WhatsApp, la demande est enregistrée dans Supabase (`calvin_home_quotes`, insertion seule par le public — voir `supabase/migrations/20261114_calvin_home_quotes.sql`). Consultation : tableau de bord Supabase (authentification Supabase) → Table Editor.
- Sécurité : en-têtes CSP, X-Frame-Options, Permissions-Policy (`vercel.json`) ; champ piège anti-robots sur le formulaire de devis.
- SEO : canonical, Open Graph / Twitter, JSON-LD enrichi, `sitemap.xml`, image de partage `assets/brand/og-calvin-home.jpg`.
- **Administration** : le site est statique, il n'a pas d'espace d'administration public (volontairement : aucune clé ni action sensible côté navigateur). Avis et devis se gèrent dans le tableau de bord Supabase (protégé par authentification) ; les médias se gèrent via `js/data.js` et le dépôt GitHub.

## 12. Mise à jour du 21/11/2026 — pack « Médias optimisés » (images + vidéos à évaluer)

- Sources : `CALVIN_HOME_IMAGES_WEB_OPTIMISEES.zip` (82 photos WebP, 8 familles) et `CALVIN_HOME_VIDEOS_A_EVALUER.zip` (7 vidéos). README et manifestes CSV du pack suivis ; noms de fichiers du pack conservés.
- **Doublons écartés (22 photos)** : déjà au catalogue (mêmes numéros d'origine `IMG-20261112-WAxxxx`, empreintes visuelles identiques, mêmes dimensions) → rien remplacé. Écartée aussi `armoire-bois_45` (même armoire que `WA0083`, portes fermées).
- **Photos intégrées : 38** (réf. `CH-M01` à `CH-M38`) : Aluminium +6, Bois et meubles +21 (lits, meubles, portes), Décoration +3, Construction +8 (cuisines, grilles). Miniatures de grille générées à 640 px (comme les photos existantes).
- **Photos non publiées** : filigrane tiers (`meuble-tv-et-rangement_16`), captures d'écran (`fenetre-menuiserie_21`, `dressing-rangement_23`, `visuel-a-verifier_73` = capture Pinterest), définition trop faible ou images redondantes (`salle-a-manger-interieur_01/03`, `etagere-decorative_04`, `grille-metallique-detail_61`, plusieurs portes/fenêtres quasi identiques). Le dossier « à vérifier » n'est pas publié.
- **Badge « Modèle »** (`"modele": true` dans `js/data.js`) sur les visuels qui ne sont pas des réalisations CALVIN HOME confirmées (la plupart des photos du pack sont des visuels de catalogue/inspiration). Retirez ce champ pour un article dont le client confirme qu'il s'agit d'un de ses chantiers.
- **Vidéos** (7 évaluées) :
  - `InShot_20261117_111121529` : chantier CALVIN HOME (logo incrusté), **gardée, coupée à 22,6 s sans recompression** (la suite est tournée de côté, puis avec de larges bandes floues). Original complet dans `sources/videos-originales/`. Catégorie Aluminium.
  - `VID-20261116-WA0066` : nette (720×1280), gardée avec badge « Modèle ».
  - `VID-20261116-WA0067` (très compressée, artefact visible, bandes noires) et `VID-20261116-WA0094` (368×480, montage de visuels, bandes noires) : **écartées**.
  - `VID-20261112-WA0034`, `WA0092`, `WA0096` : déjà au catalogue (même durée et résolution) → non réintégrées.
- Catalogue : **121 articles = 90 photos + 31 vidéos** (11 pages de 12). Tests Playwright (bureau 1366×800 et Pixel 7) : toutes les vignettes chargées, filtres et pagination exacts, visionneuse photo/vidéo, aucune erreur console.

## 13. Mise à jour du 05/12/2026 — SEO, performance et sécurité

- **SEO** : données structurées enrichies (entreprise locale `HomeAndConstructionBusiness` + `FurnitureStore`, 5 services, zone Pointe-Noire, contact), page Catalogue (`CollectionPage` + fil d'Ariane), titre d'accueil avec les mots-clés « menuiserie aluminium et bois, meubles sur mesure », balises Twitter et géolocalisation.
- **Sitemap** : `sitemap.xml` et `robots.txt` sont **régénérés à chaque build** par `scripts/gen-sitemap.js` (2 pages + toutes les photos du catalogue, pour Google Images).
- **Doublon** : le projet Vercel « site-vitrine » publie le même site sur `site-vitrine-ashen-theta.vercel.app` ; cette adresse reçoit `X-Robots-Tag: noindex` pour que Google n'indexe que l'adresse officielle.
- **Performance** : logo en WebP (115 Ko → 10 Ko), photos du diaporama en 828 px sur téléphone, diaporama inchangé (vidéos conservées).
- **Sécurité** : en-têtes HSTS, `Cross-Origin-Opener-Policy`, CSP `upgrade-insecure-requests` ; README, DESIGN-DNA et migrations Supabase ne sont plus publiés en ligne (`.vercelignore`).

### Le jour où le site a son propre nom de domaine
1. Vercel → projet calvin-home → Settings → Domains : ajouter le domaine.
2. Vercel → Environment Variables : `SITE_URL=https://votre-domaine` (sitemap et robots.txt suivent).
3. Remplacer `https://site-vitrine-ciry.vercel.app` par le nouveau domaine dans `index.html` et `catalogue.html` (canonical, Open Graph, JSON-LD).

### Doublons vidéo retirés (05/12/2026)
Audit par empreinte d'image (1 image/s, toutes les paires de vidéos) : 3 doublons trouvés, la meilleure version est gardée.
- `VID-20261112-WA0106` (640×362) = `calvin-home-n03` (854×480) → n03 gardée au catalogue ; WA0106 reste sur l'accueil (showroom + diaporama), à la demande du client.
- `VID-20261112-WA0044` (480×864) = `VID-20261112-WA0040` (576×1024) → WA0040 gardée au catalogue ; WA0044 reste dans le diaporama mobile de l'accueil.
- `VID-20261112-WA0041` (480×864, filigrane TikTok) = `VID-20261116-WA0066` (720×1280) → WA0066 gardée.
Aucun doublon parmi les 90 photos. Catalogue : 118 articles = 90 photos + 28 vidéos.
