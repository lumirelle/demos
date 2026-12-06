# Chunk splitting comparison

> Generated file: run `mise compare` to regenerate it.

Generated on 2026-12-06T10:03:35.370Z.

Both variants use the same production settings (minification on, default assets layout). Only chunking, the output directory and the preview ports differ. Gzip sizes are computed with Node's `zlib.gzipSync`.

## Summary

| App | Variant | Files | JS files | JS raw | JS gzip | Total raw | Total gzip | Largest chunk |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Vue | default | 7 | 5 | 632.57 kB | 218.95 kB | 633.07 kB | 219.32 kB | message.js (183.05 kB) |
| Vue | code-splitting | 10 | 8 | 633.09 kB | 219.56 kB | 633.67 kB | 219.95 kB | echarts.js (182.97 kB) |
| React | default | 7 | 5 | 801.24 kB | 265.85 kB | 801.74 kB | 266.22 kB | echarts.js (183.00 kB) |
| React | code-splitting | 11 | 9 | 801.80 kB | 266.61 kB | 802.46 kB | 267.04 kB | echarts.js (182.90 kB) |

## Vue

| Metric | Default | Code splitting |
| --- | ---: | ---: |
| Files | 7 | 10 |
| JS files | 5 | 8 |
| JS raw | 632.57 kB | 633.09 kB |
| JS gzip | 218.95 kB | 219.56 kB |
| Total raw | 633.07 kB | 633.67 kB |
| Total gzip | 219.32 kB | 219.95 kB |

### Chunk comparison

| Chunk | Default raw | Default gzip | Split raw | Split gzip | Delta gzip |
| --- | ---: | ---: | ---: | ---: | ---: |
| message.js | 540.37 kB | 183.05 kB | n/a | n/a | n/a |
| echarts.js | n/a | n/a | 540.20 kB | 182.97 kB | n/a |
| index.js | 90.43 kB | 34.78 kB | 3.40 kB | 1.66 kB | -33.12 kB |
| vue.js | n/a | n/a | 87.31 kB | 33.47 kB | n/a |
| Home.js | 1.05 kB | 0.61 kB | 1.12 kB | 0.64 kB | +0.03 kB |
| About.js | 0.66 kB | 0.43 kB | 0.69 kB | 0.44 kB | +0.02 kB |
| index.html | 0.41 kB | 0.28 kB | 0.48 kB | 0.30 kB | +0.02 kB |
| source.js | n/a | n/a | 0.24 kB | 0.20 kB | n/a |
| index.css | 0.10 kB | 0.10 kB | 0.10 kB | 0.10 kB | +0.00 kB |
| vendor.js | n/a | n/a | 0.08 kB | 0.10 kB | n/a |
| lazy.js | 0.06 kB | 0.08 kB | 0.06 kB | 0.08 kB | +0.00 kB |

<details><summary>default output (7 files)</summary>

| File | Raw | Gzip |
| --- | ---: | ---: |
| assets/message-DNRTgimY.js | 540.37 kB | 183.05 kB |
| assets/index-Acu33C5c.js | 90.43 kB | 34.78 kB |
| assets/Home-xAXBWbbi.js | 1.05 kB | 0.61 kB |
| assets/About-ClGq0XOR.js | 0.66 kB | 0.43 kB |
| index.html | 0.41 kB | 0.28 kB |
| assets/index-B4lC9s8h.css | 0.10 kB | 0.10 kB |
| assets/lazy-DJfrbvvd.js | 0.06 kB | 0.08 kB |

</details>

<details><summary>code-splitting output (10 files)</summary>

| File | Raw | Gzip |
| --- | ---: | ---: |
| assets/echarts-DfAAz3S6.js | 540.20 kB | 182.97 kB |
| assets/vue-Bsdez5ss.js | 87.31 kB | 33.47 kB |
| assets/index-DtepkX5q.js | 3.40 kB | 1.66 kB |
| assets/Home-BRSifK6c.js | 1.12 kB | 0.64 kB |
| assets/About-C4axfkew.js | 0.69 kB | 0.44 kB |
| index.html | 0.48 kB | 0.30 kB |
| assets/source-3iSaT1HB.js | 0.24 kB | 0.20 kB |
| assets/index-B4lC9s8h.css | 0.10 kB | 0.10 kB |
| assets/vendor-BDVczNU9.js | 0.08 kB | 0.10 kB |
| assets/lazy-DJfrbvvd.js | 0.06 kB | 0.08 kB |

</details>

## React

| Metric | Default | Code splitting |
| --- | ---: | ---: |
| Files | 7 | 11 |
| JS files | 5 | 9 |
| JS raw | 801.24 kB | 801.80 kB |
| JS gzip | 265.85 kB | 266.61 kB |
| Total raw | 801.74 kB | 802.46 kB |
| Total gzip | 266.22 kB | 267.04 kB |

### Chunk comparison

| Chunk | Default raw | Default gzip | Split raw | Split gzip | Delta gzip |
| --- | ---: | ---: | ---: | ---: | ---: |
| echarts.js | 540.23 kB | 183.00 kB | 540.02 kB | 182.90 kB | -0.10 kB |
| index.js | 259.19 kB | 81.80 kB | 3.70 kB | 1.70 kB | -80.10 kB |
| react.js | n/a | n/a | 255.02 kB | 80.15 kB | n/a |
| Home.js | 1.11 kB | 0.58 kB | 1.22 kB | 0.63 kB | +0.05 kB |
| rolldown-runtime.js | n/a | n/a | 0.78 kB | 0.45 kB | n/a |
| About.js | 0.65 kB | 0.39 kB | 0.68 kB | 0.41 kB | +0.02 kB |
| index.html | 0.41 kB | 0.28 kB | 0.57 kB | 0.33 kB | +0.05 kB |
| source.js | n/a | n/a | 0.24 kB | 0.20 kB | n/a |
| index.css | 0.10 kB | 0.10 kB | 0.10 kB | 0.10 kB | +0.00 kB |
| vendor.js | n/a | n/a | 0.08 kB | 0.10 kB | n/a |
| lazy.js | 0.06 kB | 0.08 kB | 0.06 kB | 0.08 kB | +0.00 kB |

<details><summary>default output (7 files)</summary>

| File | Raw | Gzip |
| --- | ---: | ---: |
| assets/echarts-BtfCPiEr.js | 540.23 kB | 183.00 kB |
| assets/index-Ca8oKP_u.js | 259.19 kB | 81.80 kB |
| assets/Home-UCtdXibX.js | 1.11 kB | 0.58 kB |
| assets/About-etVDw5FS.js | 0.65 kB | 0.39 kB |
| index.html | 0.41 kB | 0.28 kB |
| assets/index-B4lC9s8h.css | 0.10 kB | 0.10 kB |
| assets/lazy-DJfrbvvd.js | 0.06 kB | 0.08 kB |

</details>

<details><summary>code-splitting output (11 files)</summary>

| File | Raw | Gzip |
| --- | ---: | ---: |
| assets/echarts-CGUtqX0Q.js | 540.02 kB | 182.90 kB |
| assets/react-BDqwYgwf.js | 255.02 kB | 80.15 kB |
| assets/index-BFJdAbyb.js | 3.70 kB | 1.70 kB |
| assets/Home-BkMfBy3r.js | 1.22 kB | 0.63 kB |
| assets/rolldown-runtime-BLXQ4ufn.js | 0.78 kB | 0.45 kB |
| assets/About-BCuYN-wD.js | 0.68 kB | 0.41 kB |
| index.html | 0.57 kB | 0.33 kB |
| assets/source-CfAUr63R.js | 0.24 kB | 0.20 kB |
| assets/index-B4lC9s8h.css | 0.10 kB | 0.10 kB |
| assets/vendor-BDVczNU9.js | 0.08 kB | 0.10 kB |
| assets/lazy-DJfrbvvd.js | 0.06 kB | 0.08 kB |

</details>
