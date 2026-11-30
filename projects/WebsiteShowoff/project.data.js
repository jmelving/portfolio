/* Content for the Website Showoff page. Rendered by js/project-page.js.
   See tools/PROJECT_DATA.md for every field. */
window.PROJECT = {
  "title": "Website Showoff",
  "meta": "Instagram Reel · CrossDot Studio · 2026",
  "heading": "Website<br/>Showoff.",
  "tagline": "An Instagram reel showing off our new website.",
  "facts": [
    {
      "label": "Role",
      "value": "Display renders, edit"
    },
    {
      "label": "Production",
      "value": [
        {
          "label": "CrossDot Studio",
          "href": "https://crossdot.studio/"
        }
      ]
    },
    {
      "label": "Website",
      "value": "Design &amp; code: jo.handlechner · Backend: Elias Fellinger"
    },
    {
      "label": "Year",
      "value": "2026"
    },
    {
      "label": "Tools",
      "value": "Houdini, Karma, DaVinci Resolve"
    }
  ],
  "sections": [
    {
      "id": "overview",
      "eyebrow": "Project description",
      "title": "Overview",
      "rows": [
        {
          "words": [
            {
              "p": "A one-minute piece for Instagram, made to show off the new <em>CrossDot Studio</em> website."
            },
            {
              "p": "Instead of a plain screen recording, the site is shown on a display, close enough to see the pixels: the address being typed, pages scrolling past, the menu opening, the type moving."
            },
            {
              "p": "I rendered the display views in Houdini with Karma, and cut and edited the whole video in DaVinci Resolve."
            }
          ],
          "work": [
            {
              "media": [
                { "type": "image", "src": "./img/Web_1.webp", "title": "Home", "sub": "crossdot.studio", "desc": "" },
                { "type": "image", "src": "./img/Web_2.webp", "title": "About", "sub": "crossdot.studio", "desc": "" },
                { "type": "image", "src": "./img/Web_3.webp", "title": "What we do", "sub": "crossdot.studio", "desc": "" },
                { "type": "image", "src": "./img/Web_4.webp", "title": "Menu", "sub": "crossdot.studio", "desc": "" },
                { "type": "image", "src": "./img/Web_5.webp", "title": "Values", "sub": "crossdot.studio", "desc": "" },
                { "type": "image", "src": "./img/Web_6.webp", "title": "Projects", "sub": "crossdot.studio", "desc": "" }
              ]
            }
          ]
        }
      ]
    }
    ,{
      "id": "display",
      "eyebrow": "Technical focus",
      "title": "Every LED,<br/><em>its own instance</em>",
      "rows": [
        {
          "words": [
            {
              "p": "The display isn't a picture on a flat surface. Every single LED is spawned as a point instance, so the screen is made of real little lights you can get as close to as the camera wants."
            },
            {
              "p": "Each LED switches on its own variants, and together those variants are what light the display up and form the website on it. That is what holds up in the extreme close-ups: the pixel grid, the colour fringes, the type breaking into dots."
            },
            {
              "p": "Rendered in Karma."
            }
          ],
          "work": [
            {
              "media": [
                { "type": "image", "src": "./img/Still_0.webp", "title": "Still 01", "sub": "Houdini render", "desc": "" },
                { "type": "image", "src": "./img/Still_1.webp", "title": "Still 02", "sub": "Houdini render", "desc": "" },
                { "type": "image", "src": "./img/Still_3.webp", "title": "Still 03", "sub": "Houdini render", "desc": "" }
              ]
            }
          ]
        }
      ]
    }
    ,{
      "id": "challenges",
      "eyebrow": "Challenges",
      "title": "Recording<br/><em>a website</em>",
      "rows": [
        {
          "words": [
            {
              "p": "The display only looks as good as what plays on it. That meant recording the website itself: scrolling through the pages and moving the mouse over the parts that matter, so the hover effects show, and all of it smooth enough to hold up big on a screen."
            },
            {
              "p": "By hand, that never came out even. I needed a script that scrolls through the website on its own, steady and repeatable, so I could record it properly."
            }
          ],
          "work": [
            {
              "media": [
                { "type": "video", "src": "./vid/Scroll.mp4", "title": "Scrolling the projects", "sub": "Scripted recording", "desc": "" }
              ]
            }
          ]
        }
      ]
    }
  ],
  "hero": {
    "slides": [
      "./img/Cross.webp"
    ],
    "loop": "./vid/Typing.mp4",
    "video": {
      "id": "./vid/Website_Film.mp4",
      "platform": "file"
    }
  },
  "next": {
    "href": "../ConferenceIntro/",
    "title": "Conference Lecture Intro"
  },
  "back": "../../#all"
};
