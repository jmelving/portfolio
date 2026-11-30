/* Content for the master thesis page (From Storyboard to USD Scene). Rendered by js/project-page.js.
   See tools/PROJECT_DATA.md for every field. */
window.PROJECT = {
  "title": "From Storyboard to USD Scene",
  "meta": "Master Thesis · Salzburg University of Applied Sciences · 2026",
  "heading": "Storyboard<br/>to USD.",
  "tagline": "A storyboard goes in, a 3D layout scene comes out.",
  "facts": [
    {
      "label": "Role",
      "value": "Research, pipeline &amp; tool development, documentation video"
    },
    {
      "label": "Year",
      "value": "2026"
    },
    {
      "label": "Tools",
      "value": "Houdini Solaris, USD, Python, Qwen VL, Depth Anything v2, Segment Anything"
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
              "p": "My master thesis. In previsualization, layout scenes are still built by hand from the storyboard. I wanted to see how far locally running AI models can take that over: a storyboard image goes in, and Houdini Solaris builds a USD layout scene from it, with assets placed and a camera set up, without anyone stepping in."
            },
            {
              "p": "It took four experiments to get there. One vision-language model alone could name what's in the picture, but not where it stands. Splitting the work across specialist models solved that: one reads the scene, one estimates depth, one segments the objects, and a hero object anchors everything at real-world scale. The finished tool was tested on fifty storyboard images."
            },
            {
              "p": "The documentation video shows the process and what I learned, for people with and without a technical background. I made the video myself as well: the intro, the animations and the edit."
            }
          ],
          "work": [
            {
              "media": [
                { "type": "image", "src": "./img/Face_1.webp", "title": "The documentation video", "sub": "Presenting the thesis", "desc": "" },
                { "type": "image", "src": "./img/Still_4.webp", "title": "Reading the scene", "sub": "Vision-language model", "desc": "" },
                { "type": "image", "src": "./img/Still_5.webp", "title": "Depth", "sub": "Depth Anything v2", "desc": "" },
                { "type": "image", "src": "./img/Still_6.webp", "title": "Placing it in the camera", "sub": "Houdini Solaris", "desc": "" },
                { "type": "image", "src": "./img/Still_7.webp", "title": "The hero object", "sub": "Real-world scale", "desc": "" },
                { "type": "image", "src": "./img/Still_8.webp", "title": "Pipeline output", "sub": "USD layout scene", "desc": "" }
              ]
            }
          ]
        }
      ]
    }
  ],
  "hero": {
    "slides": [
      "./img/Face_0.webp",
      "./img/Still_0.webp",
      "./img/Still_1.webp",
      "./img/Still_2.webp"
    ],
    "video": {
      "id": "DLdh2kUi4FA",
      "platform": "youtube"
    }
  },
  "next": {
    "href": "../DontPushMyButtons/",
    "title": "Don't Push My Buttons"
  },
  "back": "../../#all"
};
