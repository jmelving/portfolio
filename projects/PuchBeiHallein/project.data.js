/* Content for the Puch bei Hallein page. Rendered by js/project-page.js.
   See tools/PROJECT_DATA.md for every field.
   The card only shows under Editing (onlyFilter in projects/projects.data.js). */
window.PROJECT = {
  "title": "Puch bei Hallein",
  "meta": "2.5D Motion Graphics · 2026",
  "heading": "Puch&nbsp;bei Hallein.",
  "tagline": "Dammed by nature. Then by bureaucracy.",
  "facts": [
    { "label": "Format", "value": "2.5D motion graphics, 9 seconds" },
    { "label": "Year", "value": "2026" },
    { "label": "Tools", "value": "After Effects, Blender, Houdini" },
    { "label": "Map data", "value": "<a href=\"https://www.openstreetmap.org/copyright\" target=\"_blank\" rel=\"noopener\">© OpenStreetMap contributors</a>" }
  ],
  "sections": [
    {
      "id": "overview",
      "eyebrow": "Project description",
      "title": "Overview",
      "rows": [
        {
          "words": [
            { "p": "An overview of Puch bei Hallein, the small town just south of Salzburg where I studied. I wanted to bring the place back a little and show it in a way I hadn’t seen it before." },
            { "p": "Most of my projects end up dark and a bit grungy. This one was meant to be bright and pretty for a change, stylized, but still built on real data: the streets, buildings and the river come from OpenStreetMap, so the town is laid out the way it really is." }
          ],
          "work": [
            {
              "layout": "grid2",
              "ratio": "16/9",
              "media": [
                { "type": "image", "src": "./img/Still_1.webp", "title": "With the title", "sub": "After Effects", "desc": "" },
                { "type": "image", "src": "./img/Still_3.webp", "title": "Over the town", "sub": "Blender · Houdini", "desc": "" }
              ]
            }
          ]
        }
      ]
    },
    {
      "id": "layers",
      "eyebrow": "Render to final",
      "title": "Layers",
      "rows": [
        {
          "words": [
            { "p": "One frame, taken apart into what it is made of." }
          ],
          "work": [
            {
              /* DRAFT texts: they describe what the project files show */
              "process": {
                "label": "One frame from the render to the final picture",
                "steps": [
                  { "name": "Render", "why": "The town from above: real streets and buildings, with trees scattered between them.", "src": "./img/process/1_render.webp" },
                  { "name": "Normals", "why": "The same frame as a normal pass. It says which way every surface faces.", "src": "./img/process/2_normals.webp" },
                  { "name": "Light", "why": "Light and shadow, rendered on their own, so they can be adjusted later.", "src": "./img/process/3_light.webp" },
                  { "name": "Bird and air", "why": "The bird is a flat, bright shape. The haze and the warm light put some air between it and the ground.", "src": "./img/process/4_bird.webp" },
                  { "name": "Title", "why": "The title goes into the calm side of the picture, away from the bird.", "src": "./img/process/5_title.webp" }
                ]
              }
            }
          ]
        }
      ]
    }
  ],
  "hero": {
    "slides": [ "./img/Thumbnail.webp", "./img/Still_1.webp", "./img/Still_2.webp" ],
    "loop": "./vid/Preview_Loop.mp4",
    "video": { "id": "./vid/PuchBeiHallein_Film.mp4", "platform": "file" }
  },
  "next": { "href": "../StoryboardToUSD/", "title": "From Storyboard to USD Scene" },
  "back": "../../#all"
};
