# Muhammad Zubair Raihan

[Portfolio](https://reinch.github.io/) · [Projects](https://reinch.github.io/#projects)

[Download CV](./Muhammad-Zubair-Raihan-CV.pdf)

## Add or update a project

1. Open [projects.js](./projects.js) and click the pencil icon on GitHub.
2. Copy an existing entry inside the array, including its trailing comma. Change the title, category and description. Use an existing category or enter a new one to create a filter automatically.
3. Add an optional public URL. To include a screenshot, upload it to [assets/img/portfolio](./assets/img/portfolio/) and enter its exact path in the image field. Leave out unused fields.
4. Commit the changes to main. Check the [Pages deployment](https://github.com/reinch/reinch.github.io/actions) and refresh the portfolio once it finishes.

Example entry

```js
{
  title: "Project name",
  category: "AI & ML",
  description: "A short description of what the project does.",
  url: "https://github.com/reinch/example",
  image: "assets/img/portfolio/example.webp",
  tools: ["Python", "FastAPI"],
  art: "code"
},
```

The optional art field selects a cover illustration. The optional `tools` list goes under the description. Cover choices include `document`, `code`, `house`, `road`, `planet`, `search`, `test`, `phone` and `weave`. The default is `code`. The image field adds a separate Preview button. Projects appear in array order.

## Local preview

Open index.html in a browser. The site uses static HTML, CSS and JavaScript with no build step. Use the filename Muhammad-Zubair-Raihan-CV.pdf when updating the downloadable CV. Edit the page text in index.html, the visual styling in portfolio.css and the AI Lab explanations in portfolio.js.
