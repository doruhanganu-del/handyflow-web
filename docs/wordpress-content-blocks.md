# Blocuri de conținut din WordPress (ACF Free)

Blocurile editabile (FAQ, text, CTA, tabel comparativ „versus") se gestionează din
WordPress folosind **un singur câmp ACF de tip Textarea** — deci merge pe **ACF
gratuit** (fără Repeater/Flexible Content, care sunt PRO).

Codul Next.js citește textul din câmp, îl interpretează după o sintaxă simplă și
randează blocurile prin `<PageBlocks>`. **Schema markup (FAQPage JSON-LD) e
generată de codul nostru**, nu de WordPress (obligatoriu pe headless).

Dacă WordPress nu are nimic pentru o pagină, se folosește fallback-ul din tabelul
Supabase `page_blocks`.

---

## Pas 1 — Plugin
Instalează **ACF** (versiunea gratuită din wp-admin → Plugins → Add New → „ACF").

## Pas 2 — Creează câmpul (o singură dată)
1. wp-admin → **ACF → Field Groups → Add New**. Nume: `Content Blocks`.
2. **Add Field:**
   - Field Label: `Content Blocks`
   - Field Name: **`content_blocks`** (exact așa — codul îl citește după acest nume)
   - Field Type: **Textarea**
   - Rows: `12` (sau cât vrei)
3. **Settings (jos):** Location → `Post Type` is equal to `Page`.
4. **Settings → tab „Presentation" / „Show in REST API": `Yes`.** (esențial — altfel
   câmpul nu apare în API-ul citit de site)
5. Salvează (Save Changes).

## Pas 3 — Pagina WP (slug = ruta din site)
Folosești **aceeași pagină** unde adaugi și textul (câmpul ACF apare în josul
paginii). Slug-ul paginii WP este exact ruta din site, cu `/` înlocuit cu `-`:

| Pagina site                                | Slug paginii WP (Permalink)                |
| ------------------------------------------ | ------------------------------------------ |
| `/` (homepage)                             | **`home`**                                 |
| `/meseriasi`                               | `meseriasi`                                |
| `/meseriasi/electrician`                   | `meseriasi-electrician`                    |
| `/locatii-meseriasi`                       | `locatii-meseriasi`                        |
| `/locatii-meseriasi/bucuresti-bucuresti`   | `locatii-meseriasi-bucuresti-bucuresti`    |
| `/locatii-meseriasi/bucuresti-sectorul-4`  | `locatii-meseriasi-bucuresti-sectorul-4`   |

> **Homepage:** ruta `/` nu are slug propriu, deci folosește o pagină cu slug
> **`home`**. (Paginile `/meseriasi` și `/locatii-meseriasi` au deja text editabil
> în WordPress pe slug-urile `meseriasi` / `locatii-meseriasi` — adaugi blocurile
> tot acolo, în câmpul din josul paginii.)

## Pas 4 — Scrie blocurile în câmpul `Content Blocks`
Fiecare bloc începe cu o linie `[tip] Titlu opțional`. Liniile de dedesubt (până la
următorul `[tip]`) sunt conținutul blocului. Lasă un rând gol între blocuri.

### FAQ (acordeon + schema)
Câte o linie `Întrebare | Răspuns`:
```
[faq] Întrebări frecvente
Cât costă listarea? | Listarea de bază este gratuită.
Cum apar pe orașul meu? | Alegi localitatea din listă în profil.
```

### Versus (tabel comparativ pe 2 coloane)
Prima linie = capetele coloanelor; restul = rânduri `stânga | dreapta`:
```
[versus] HandyFlow vs alte platforme
HandyFlow | Alte platforme
Listare gratuită de bază | Comision la fiecare lucrare
Profil optimizat SEO cu schema | Vizibilitate redusă în Google
Aplicație mobilă inclusă | Doar web
```

### CTA (buton)
```
[cta] Ești meseriaș?
text: Creează-ți profilul și apari în directorul HandyFlow.
button: Înscrie-te gratuit | /profesionisti
```

### Rich text (HTML liber)
```
[richtext] Despre HandyFlow
<p>HandyFlow conectează clienții cu meseriași verificați din toată România.</p>
```

## Pas 5 — Publici
Apeși **Publish/Update** pe pagină. Modificările apar pe site în **~5 minute** (ISR).

---

### Tipuri disponibile
`faq` · `versus` · `cta` · `richtext`. Le poți combina în orice ordine în același câmp.
