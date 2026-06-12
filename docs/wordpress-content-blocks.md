# Blocuri de conținut din WordPress (ACF)

Blocurile editabile (FAQ, text, CTA) pot fi gestionate din WordPress via **ACF**.
Codul Next.js (`src/lib/page-blocks.ts`) citește câmpurile ACF dintr-o pagină WP și
le randează prin `<PageBlocks>` — **schema markup (FAQPage JSON-LD) e generată de
codul nostru**, nu de WordPress (obligatoriu pe un site headless).

Dacă WordPress nu are blocuri pentru o pagină, se folosește fallback-ul din tabelul
Supabase `page_blocks`.

## 1. Plugin
Instalează **ACF** (versiunea gratuită e suficientă — Repeater e free din ACF 6.0).

## 2. Field Group: „Content Blocks"
- **Location:** `Post Type` is equal to `Page`.
- **Settings → Show in REST API:** `Yes` (altfel câmpurile nu apar în API).

### Câmpuri
1. **`blocks`** — *Repeater* (numele câmpului trebuie să fie exact `blocks`)
   Sub-câmpuri:
   - **`type`** — *Select*, Return Format = **Value**. Choices:
     ```
     faq : FAQ (accordion)
     richtext : Text
     cta : Buton CTA
     ```
   - **`title`** — *Text* (opțional, titlul secțiunii; valabil pentru toate tipurile)
   - **`faq_items`** — *Repeater* (Conditional: arată dacă `type` == `faq`)
     - `q` — *Text* (întrebarea)
     - `a` — *Textarea* (răspunsul)
     - _Alternativ, dacă nu vrei repeater imbricat:_ folosește un singur câmp
       **`faq`** *Textarea*, cu câte un rând `Întrebare | Răspuns`.
   - **`body`** — *WYSIWYG Editor* (Conditional: `type` == `richtext` SAU `cta`)
     Pentru `richtext` = conținutul HTML; pentru `cta` = textul opțional de sub titlu.
   - **`cta_label`** — *Text* (Conditional: `type` == `cta`) — textul butonului
   - **`cta_href`** — *Text* (Conditional: `type` == `cta`) — linkul (ex. `/profesionisti`)

## 3. Paginile (convenția de slug)
Pentru fiecare pagină din site creezi o WP Page cu slug `blocks-<path>`:

| Pagina site                                   | Slug WP                                          |
| --------------------------------------------- | ------------------------------------------------ |
| `/` (homepage)                                | `blocks-home`                                    |
| `/meseriasi/electrician`                      | `blocks-meseriasi-electrician`                   |
| `/locatii-meseriasi/bucuresti-bucuresti`      | `blocks-locatii-meseriasi-bucuresti-bucuresti`   |
| `/locatii-meseriasi/bucuresti-sectorul-4`     | `blocks-locatii-meseriasi-bucuresti-sectorul-4`  |

Adaugi blocurile în repeater-ul `blocks`, în ordinea dorită. Modificările apar pe
site în ~5 minute (ISR). Conținutul paginii WP în sine e ignorat — citim doar ACF.
