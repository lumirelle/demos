# Windows Font Builder

Run from `playgrounds/font-families` in PowerShell with Python 3.10+ and Windows 11.
Builds and previews stay in `%LOCALAPPDATA%\TypeLab\<family>` for personal use.
Do not redistribute the generated Windows fonts.

## Build and Compare

```powershell
python -m pip install fonttools==4.69.1
python windows/build.py ibm-plex-sans
Start-Process "$env:LOCALAPPDATA\TypeLab\ibm-plex-sans\preview.html"
.\windows\deploy.ps1 status
```

Use `--source path\to\file.ttf` for an offline build with the same SHA-256.
Compare the small title samples at 100% zoom. A browser cannot reproduce every
Windows title-bar renderer. Check real windows after rebooting.

## Apply and Restore

Run as administrator under the same account. Restore any previous font tool's
changes first. Run one command, then restart Windows.

```powershell
.\windows\deploy.ps1 apply ibm-plex-sans
# To revert:
.\windows\deploy.ps1 restore
```

Apply verifies build hashes and copies uniquely named files before switching
six or seven registry values. Restore switches back to the original files. It leaves
inactive copies on disk because Windows may still have them open.

## IBM Plex Presets

Both `ibm-plex-sans` and `ibm-plex-serif` use complete Roman variable TTFs
from [IBM/plex](https://github.com/IBM/plex). Update the pinned commit and
SHA-256 together when upgrading. Both support weights 100–700, so Semilight
uses 350 and Black uses 700. Only Sans has a width axis.
Use the same slug for build, preview directory and apply. Restore any active
preset before switching.

## Add a Family

Copy `families/ibm-plex-sans.json` to `<slug>.json`. Supply a variable TrueType
URL, SHA-256 and six `wght` values in Light, Semilight, Regular, Semibold, Bold,
Black order. Use the slug in the build and apply commands.
For static families, supply a `{style}` URL template, a `styles` object mapping
style names to SHA-256 hashes and six style names in `weights` in the same order.
For offline static builds, pass `--source` a directory with the original TTF filenames.

Static builds replace shared Latin outlines and advances, discard hinting and
retain Segoe layout tables. Check kerning, accents and mixed scripts visually.
The variable face uses the source font's own coverage and axes; IBM Plex Sans
has width and weight but no optical size. Missing characters depend on Windows
fallback. Italics and separate symbol and emoji fonts keep their original mappings.
