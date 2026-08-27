# 2D Drawing Tool

A lightweight browser-based 2D drawing application built with raw HTML Canvas, CSS and JavaScript.

## Features

### Required
- Line, Rectangle and Circle drawing tools
- Live dimensions while drawing
- Select and visually highlight shapes
- Move selected shapes
- Delete selected shapes
- Export drawing as JSON

### Bonus
- Undo / Redo
- PNG export
- Persistent dimension labels
- Grid background

## Tech Stack
- HTML5
- CSS3
- Vanilla JavaScript
- HTML Canvas 2D API

No drawing/canvas libraries such as Fabric.js, Konva or Paper.js are used.

## Run Locally

No build step is required.

Option 1: Open `index.html` directly in a modern browser.

Option 2: Use VS Code Live Server.

## Controls

- Select: select and move an existing shape
- Line: click and drag to draw a line
- Rectangle: click and drag to draw a rectangle
- Circle: click and drag from the center to define radius
- Delete / Backspace: delete selected shape
- Ctrl+Z: Undo
- Ctrl+Y: Redo
- Export JSON: download shape geometry
- Export PNG: download the canvas image

## Export Format

Example:

```json
{
  "shapes": [
    {
      "type": "line",
      "x1": 40,
      "y1": 60,
      "x2": 220,
      "y2": 140
    },
    {
      "type": "rectangle",
      "x": 80,
      "y": 200,
      "width": 150,
      "height": 90
    },
    {
      "type": "circle",
      "cx": 400,
      "cy": 150,
      "r": 60
    }
  ]
}
```

## Design Approach

Shape geometry is stored as plain JavaScript objects. Rendering is performed directly with the Canvas 2D context. Hit testing is implemented separately for lines, rectangles and circles. This keeps drawing state, geometry calculations and rendering logic reasonably separated.

## Known Limitations

- Dimensions use canvas pixels as arbitrary units.
- Shapes are moved as whole objects; resizing handles are not implemented.
- PNG export captures the canvas drawing surface.
- No external drawing library is required.

## Git Submission

Create a Git repository and use meaningful incremental commits, for example:

```bash
git init
git add index.html style.css
git commit -m "Create drawing tool UI"

git add app.js
git commit -m "Implement canvas drawing and geometry"

git add .
git commit -m "Add selection movement deletion and export"

git remote add origin YOUR_REPOSITORY_URL
git branch -M main
git push -u origin main
```
