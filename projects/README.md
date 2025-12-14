# Projects Folder

This folder contains individual project detail pages.

## Adding Project Images

To add images to your projects:

1. Create an `images` folder inside this `projects` folder
2. For each project, add your images with descriptive names:
   - `deepfake-detection-main.jpg` (or .png)
   - `deepfake-detection-1.jpg`
   - `deepfake-detection-2.jpg`
   - etc.

3. Update the HTML in each project page:

### For the main gallery image:
Replace this:
```html
<div class="gallery-placeholder">
    <svg>...</svg>
    <span>Project Screenshot / Demo</span>
</div>
```

With:
```html
<img src="images/your-project-name-main.jpg" alt="Project Screenshot">
```

### For thumbnail images:
Replace this:
```html
<div class="thumb-placeholder">Image 1</div>
```

With:
```html
<img src="images/your-project-name-1.jpg" alt="Screenshot 1">
```

## Current Projects

- **deepfake-detection.html** - Deepfake Detection Model
- **ursa.html** - URSA Rocket Simulation
- **misinformation-detector.html** - Mis-Information Detector
- **fin-actuator.html** - Fin-Actuator for Active Roll Control

## Image Recommendations

- Main gallery image: 1920x1080px (16:9 ratio)
- Thumbnails: 640x360px (16:9 ratio)
- Format: JPG or PNG
- Optimize images for web (compress them)

## GitHub Links

All GitHub links currently point to: https://github.com/oslowtech

Update each project page with the specific repository URL for each project.
