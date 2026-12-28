# Piyus Mohanty, AI for human health

[![The opening of the site: the name Piyus Mohanty beside a gold and porcelain DNA helix](images/social.jpg)](https://piyus22.github.io/)

This is the code for my portfolio, live at **[piyus22.github.io](https://piyus22.github.io/)**. I build AI for human health that scientists can check and trust, and work across agentic AI, data science and bioinformatics.

## Projects on the site

| Project                        | What it does                                                                                                                     | Links                                                                                                |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| KAIROS                         | An AI workbench for bioinformatics at Tempus AI. Agents do the heavy lifting, and a scientist stays in charge.                   | [Read about it](https://piyus22.github.io/#kairos)                                                   |
| Hypoxemia without a blood draw | Estimates how badly lungs are struggling from a fingertip sensor, across 5,319 COVID-19 hospital encounters.                     | [Paper](https://pmc.ncbi.nlm.nih.gov/articles/PMC9857543)                                            |
| Aevum Health                   | Turns lab reports into plain biomarkers and trends, and reads the document on your own device.                                   | [App](https://aevum.aevumhealth.workers.dev/)                                                        |
| PharmCare                      | Reads your DNA file on your own device and shows what CPIC guidelines say about your medicines. For research and education only. | [App](https://pharm-care.piyus23-pm.workers.dev/), [code](https://github.com/piyus22/Pharm-care-new) |
| SUGAR                          | A survival study of diabetes in 48,249 US adults, with an app built on its model.                                                | [App](https://sugar.piyus23-pm.workers.dev/), [code](https://github.com/piyus22/SUGAR)               |

## How it is built

The site is plain HTML, CSS and JavaScript. There is no framework and no build step, and the page loads its fonts, scripts, images and videos from this repository.

- The DNA helix is drawn live with [three.js](https://threejs.org/) and moves as you scroll. A still image shows until it is ready.
- Phones have their own layout and menu.
- Visitors who ask their device for reduced motion get a calmer version.

## Run it on your computer

```sh
git clone https://github.com/piyus22/piyus22.github.io.git
cd piyus22.github.io
python3 -m http.server 8000
```

Then open <http://localhost:8000>.

## What is where

| Path                          | Contents                                    |
| ----------------------------- | ------------------------------------------- |
| `index.html`                  | The whole page                              |
| `css/style.css`               | Main styles                                 |
| `css/phone.css`               | Extra styles for phones                     |
| `js/main.js`                  | The helix, scrolling, menu and video player |
| `js/vendor/`                  | three.js                                    |
| `fonts/`, `images/`, `video/` | Fonts, pictures and launch videos           |
| `files/`                      | My resume                                   |

GitHub Pages publishes the `main` branch.

## Credits

- [three.js](https://threejs.org/), MIT License ([text](js/vendor/three.LICENSE.txt))
- Marcellus, SIL Open Font License ([text](fonts/marcellus.LICENSE.txt))
- Figtree, SIL Open Font License ([text](fonts/figtree.LICENSE.txt))

## Contact

Find me on [LinkedIn](https://www.linkedin.com/in/piyus-mohanty/), or use the [contact section](https://piyus22.github.io/#contact) of the site.
