# Pierre & Viviane · Invitation au mariage coutumier

Invitation en ligne : enveloppe à ouvrir, cœurs qui s'envolent, carte d'invitation à faire défiler
(la carte, le grand jour avec compte à rebours, le lieu, le mot de la fin) et musique de fond.

Site statique : HTML, CSS et JavaScript, sans dépendance ni étape de construction.

## Voir le site en local

```powershell
python -m http.server 5521
```

Puis ouvrir http://localhost:5521

## Modifier le contenu

- Textes : `index.html`
- Date et heure du compte à rebours : attribut `data-date` de la section `#jour`
  (heure d'Abidjan = GMT, par exemple `2025-08-30T12:30:00Z`)
- Couleurs : variables en haut de `css/style.css`
- Animations (enveloppe, cœurs, fleurs, compte à rebours) : `js/main.js`
- Photo : `assets/img/couple.jpg` · Carton d'origine : `assets/originaux/`

## Musique de fond

`assets/audio/canon-en-re.mp3` : *Canon en ré majeur* de Pachelbel, interprétation Kevin MacLeod
([incompetech.com](https://incompetech.com)), licence [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/).
La licence demande de créditer l'auteur : la mention figure en bas de la page, à garder.

Elle démarre en fondu à l'ouverture de l'enveloppe et tourne en boucle ; le bouton note de musique la coupe ou la relance.
Pour la changer, remplacer le fichier ou le chemin dans `data-src` de la balise `<audio id="music">`.

## Liens directs

`#jour` ou `#lieu` à la fin de l'adresse ouvre directement la section, sans l'enveloppe.

## Mise en ligne (GitHub Pages)

Le site est publié depuis la branche `main`, dossier racine.
Toute modification poussée sur `main` est en ligne en une à deux minutes.
