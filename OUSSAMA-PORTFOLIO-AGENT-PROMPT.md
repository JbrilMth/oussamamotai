# Build the Oussama 莫泰 portfolio

Build my personal portfolio inside my existing Next.js project, `webapp`. My public name is **Oussama 莫泰** and my role is **Full-Stack Web Developer**. The site should help a client or company understand my services, evaluate my work, and contact me. Build both the public site and a private admin panel I can use to add, edit and publish projects without changing code.

Inspect `reference/creative-reference.webp`, the supplied assets in `public/portfolio/`, and the content in `seed/portfolio.json`. The screenshots and art direction are visual input. Implement the new portfolio with an original layout, copy, project imagery and brand colors. Use the existing project router, package manager and conventions. Keep production credentials and storage configuration in environment variables.

## Creative direction

The creative reference uses a framed near-black canvas, electric accent color, editorial spacing, a subject cutout layered with very large type, and image-led project tiles. Translate that feel into a developer portfolio. Use a restrained warm amber for Oussama, informed by the portrait. Prioritize work previews above the long biography so clients can explore quickly.

| Token | Starting value | Use |
| --- | --- | --- |
| Page | `#0A0A0B` | Main background |
| Panel | `#121214` | Alternate sections and image frame interiors |
| Text | `#F5F1E9` | Main heading and body |
| Secondary text | `#B6B1AA` | Captions, labels and descriptions |
| Rules | `#2B2926` | Thin grid rules |
| Amber | `#E9AA64` | Small accent, focus and primary action |
| Deep amber | `#471E12` | Low-intensity background glow behind portrait |

Use an expressive condensed Latin display face such as Barlow Condensed 800. Let a neutral sans such as Geist handle body and controls. Use a high-quality CJK fallback such as Noto Sans SC that correctly renders **莫泰**. Test the document in mixed Latin and Chinese text, including mobile and reduced-motion settings. Preserve normal tracking and legibility on the Chinese glyphs. Use a quiet 12-column grid, 1 px separators, solid surfaces and tight caption spacing with generous space between page sections. Keep the text readable even in dark areas. Avoid decorative percentages, testimonial placeholders, stock client logos, invented numbers and automatic video.

## Public homepage

### Header

Put the small **Oussama 莫泰** wordmark at left, with **Work**, **Services**, **About** and **Contact** next. Use **Talk about a project** as the compact accent link. Point it at the contact section. On narrow screens use a compact, keyboard-operable menu. Links should scroll to the proper section and retain a focus outline.

### Hero

Use one feature photograph and a clean staggered headline. Left column starts with **Full-Stack Web Developer**, followed by **Oussama 莫泰** in large live type and the line “I build websites, e-commerce stores, and custom platforms for businesses.” Use **View selected work** as primary CTA and **Get in touch** as secondary.

On the right, use `/portfolio/profile/oussama-portrait.webp`, the supplied transparent cutout. Keep the hair completely visible and align the base of the cutout to the bottom of its image area. The portrait looks left and should face naturally into the text column. Build a soft amber light behind the image with CSS. Place it low and slightly to the right so the face reads clearly, the suit has some separation from the background, and the main identity text stays legible. Layer the image with the typographic composition only if readability remains clear. Use the real photo likeness and original suit. On mobile put the introduction first and show the full cutout width without cropping the head or face. Start with a desktop hero height around 620–740 px and adjust to fit the text and photo naturally. Keep the next section in reach.

### Selected work

Create a two-column editorial gallery on desktop and one column on narrow phones. The first row features **Chuān LUX** and **OXABM-EU**, followed by **Shui Hao**, **Dian Mo**, and **Rè chá**. Use the exact starter records and sort order. Frame photos in a common dark media area with a wide ratio, starting at 16:10. Fit real website screenshots completely with `object-fit: contain`. Editorial artwork can use a careful cover crop with the product or model intact. Keep all card titles, categories and actions in HTML below the images. Use the media type from the seed to label concept artwork correctly.

Each project shows a strong preview, its title and one short descriptive sentence. A detail route at `/work/[slug]` presents the preview, project concept and supported features without invented business outcomes or clients. Keep the website-card link behavior predictable. If a real URL is configured, the main image and **View live site** or **View demo** action open that URL with a safe external-link pattern, and the title or **Project details** link leads to the detail page. If no URL exists, use **View project** and link to the detail page. Render URLs from the database without generating or guessing external destinations. Use stable routes and distinct link labels to avoid accessibility problems.

### Services

Present three equally weighted service areas with one compact description each.

| Service | Copy |
| --- | --- |
| Websites | “Business websites, portfolio sites, and landing pages with clear content, responsive layouts, and straightforward updates.” |
| E-commerce stores | “Storefronts with product catalogs, product pages, and purchase flows built around the way customers browse and buy.” |
| Custom platforms & web apps | “Service platforms, internal dashboards, and web applications with the accounts, data, and integrations your workflow needs.” |

Use three ruled columns or one wide row of three typographic statements. Let the actual project imagery carry the visual interest on the page. Use service links only when they lead to a meaningful destination.

### Skills and about

Group the supplied skills by what they are used for. Use small ruled lists with real text and clean visual hierarchy.

- **Front end** — HTML, CSS, JavaScript, TypeScript, React, Next.js and responsive interfaces.
- **Back end** — Server-side development, TypeScript, Python, C# and API development and integration.
- **Data** — PostgreSQL, MySQL, relational modeling and database-backed applications.

Use this first-person bio as a starting point. “I’m Oussama, a full-stack web developer. I build websites, e-commerce stores, and custom platforms, from the interface to the backend and database. My computer science background and hands-on work in international trade shape how I approach a project. I start by understanding the business and the people using it, then build around the work they need to get done.” Optionally use one line about studying Computer Science at Zhejiang University of Technology, based on the existing public portfolio. Keep the focus on development. Use real evidence for any future testimonials, results or credentials.

### Contact and footer

Use a clear heading **Let’s talk about your project** and three genuine actions with editable values from the seed.

- **WhatsApp** opens the chat for the public number in normalized E.164 format, using `https://wa.me/8617757177429`.
- **Gmail** opens `mailto:oussamamth94@gmail.com` and displays the address.
- **WeChat** shows a small accessible panel with **+86 17757177429** and a working **Copy number** action with confirmation. The existing site lists this number for WeChat. Use a separate ID or QR code only if I supply it. Do not invent an account ID or a QR destination.

Keep the footer short, with the Oussama 莫泰 wordmark, local work and contact links, and the current year. Start the public site in English. Keep proper names as entered. Hide empty contact methods cleanly.

## Private admin panel

Build `/admin` as a structured, responsive interface with a projects list, clear **Add project** action, row-level Edit and Preview actions, and filters for Draft and Published. Prioritize an easy form.

| Field | Requirements |
| --- | --- |
| Title | Required. Generate a friendly slug on first save. Keep published slugs stable or implement a deliberate redirect when changed. |
| Preview image | Upload WebP, PNG, or JPEG. Show a preview, allow replacement, and require descriptive alt text before publication. Uploads persist across deployments. |
| Website or demo URL | Optional valid https URL. Keep it independently editable and label the public action live site or demo. |
| Category and summary | Use an editable category and a concise description. Optional fields for longer project details, technologies, and highlights. |
| Status and order | Draft or Published, plus simple ordering. Make publication a clear explicit action, and support archiving without losing the record. |

Allow saving a draft before all public fields are ready. Show progress on upload, provide useful validation errors, and give successful changes visible confirmation. Updates to the title, image, link and order should be reflected on the public site after saving or publishing without a redeploy. Give the owner a single editable contact settings screen or a clear equivalent settings form for the three public channels.

Use server-side authorization on every admin route, mutation and upload. Provision the owner through a trusted authentication flow with email or ID allowlisting and server-side session checks. Keep credentials out of client code and version control. Use database-backed persistence, preferably PostgreSQL on Neon if no database is already configured, and durable object storage for uploaded assets. Use the current stack's supported upload approach. Verify file type by decoding the raster image, limit upload size and pixel dimensions, use safe storage keys, and serve the final image with a correct content type. Treat project URLs as navigation targets and validate them before rendering. Preview images are uploaded by the owner. Keep unpublished records from all public queries and indexing. Revalidate the homepage and affected project page on updates. Import the initial five records idempotently without overwriting the owner's future edits.

## Implementation and acceptance

- Use semantic navigation, landmarks and headings, a visible focus state, keyboard-operable interactions, and proper close/focus return for any contact dialog. Ensure text and controls meet readable contrast. Make the full interface responsive and honor reduced motion.
- Use appropriately sized local Next.js images, reserve aspect ratios, prioritize the hero and lazy-load below-the-fold thumbnails. Add per-page metadata, a homepage social preview, favicon, sitemap for public routes, and prevent indexing of the admin and drafts.
- Provide a local run guide, environment-variable example without secrets, database migration and seed commands, admin sign-in setup and image-storage configuration. Reuse existing services if present. Do not deploy as part of this build unless requested.
- Run the project’s available lint, type and build checks. Review at 1440, 1024, 768, 390 and 360 px. Test that the portrait and **莫泰** render correctly, project ordering and images match the seed, preview labels match their content, and all three contact actions work as intended. Verify that an authorized owner can create a project, upload or replace its preview, update a URL, publish, archive and reorder it. Verify that unauthenticated requests cannot read drafts, modify records or upload images. Finish with a concise handoff explaining how I can add a title, preview and live link myself.
