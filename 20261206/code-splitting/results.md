# Chunk splitting comparison

> Generated file: run `mise compare` to regenerate it.

Generated on 2026-12-06T09:52:43.576Z.

Both variants use the same production settings (minification on, default assets layout). Only chunking, the output directory and the preview ports differ. Gzip sizes are computed with Node's `zlib.gzipSync`.

## Summary

| App | Variant | Files | JS files | JS raw | JS gzip | Total raw | Total gzip | Largest chunk |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Vue | default | 7 | 5 | 631.78 kB | 218.55 kB | 632.28 kB | 218.92 kB | message.js (183.02 kB) |
| Vue | code-splitting | 9 | 7 | 632.24 kB | 219.05 kB | 632.81 kB | 219.45 kB | echarts.js (182.97 kB) |
| React | default | 7 | 5 | 800.41 kB | 265.42 kB | 800.91 kB | 265.80 kB | echarts.js (182.95 kB) |
| React | code-splitting | 10 | 8 | 800.89 kB | 266.08 kB | 801.56 kB | 266.51 kB | echarts.js (182.90 kB) |

## Vue

| Metric | Default | Code splitting |
| --- | ---: | ---: |
| Files | 7 | 9 |
| JS files | 5 | 7 |
| JS raw | 631.78 kB | 632.24 kB |
| JS gzip | 218.55 kB | 219.05 kB |
| Total raw | 632.28 kB | 632.81 kB |
| Total gzip | 218.92 kB | 219.45 kB |

### Chunk comparison

| Chunk | Default raw | Default gzip | Split raw | Split gzip | Delta gzip |
| --- | ---: | ---: | ---: | ---: | ---: |
| message.js | 540.26 kB | 183.02 kB | n/a | n/a | n/a |
| echarts.js | n/a | n/a | 540.20 kB | 182.97 kB | n/a |
| index.js | 90.43 kB | 34.78 kB | 3.37 kB | 1.65 kB | -33.13 kB |
| vue.js | n/a | n/a | 87.31 kB | 33.47 kB | n/a |
| Home.js | 0.72 kB | 0.43 kB | 0.75 kB | 0.45 kB | +0.02 kB |
| index.html | 0.41 kB | 0.28 kB | 0.48 kB | 0.30 kB | +0.02 kB |
| About.js | 0.32 kB | 0.24 kB | 0.31 kB | 0.23 kB | -0.01 kB |
| source.js | n/a | n/a | 0.24 kB | 0.20 kB | n/a |
| index.css | 0.10 kB | 0.10 kB | 0.10 kB | 0.10 kB | +0.00 kB |
| lazy.js | 0.06 kB | 0.08 kB | 0.06 kB | 0.08 kB | +0.00 kB |

<details><summary>default output (7 files)</summary>

| File | Raw | Gzip |
| --- | ---: | ---: |
| assets/message-BUhQcPjX.js | 540.26 kB | 183.02 kB |
| assets/index-D8DeHNrG.js | 90.43 kB | 34.78 kB |
| assets/Home-DwaJllZ1.js | 0.72 kB | 0.43 kB |
| index.html | 0.41 kB | 0.28 kB |
| assets/About-BhRUO0ZZ.js | 0.32 kB | 0.24 kB |
| assets/index-B4lC9s8h.css | 0.10 kB | 0.10 kB |
| assets/lazy-DJfrbvvd.js | 0.06 kB | 0.08 kB |

</details>

<details><summary>code-splitting output (9 files)</summary>

| File | Raw | Gzip |
| --- | ---: | ---: |
| assets/echarts-DfAAz3S6.js | 540.20 kB | 182.97 kB |
| assets/vue-Bsdez5ss.js | 87.31 kB | 33.47 kB |
| assets/index-D8HIRYoS.js | 3.37 kB | 1.65 kB |
| assets/Home-Z9ff4waM.js | 0.75 kB | 0.45 kB |
| index.html | 0.48 kB | 0.30 kB |
| assets/About-CN_xWLgJ.js | 0.31 kB | 0.23 kB |
| assets/source-3iSaT1HB.js | 0.24 kB | 0.20 kB |
| assets/index-B4lC9s8h.css | 0.10 kB | 0.10 kB |
| assets/lazy-DJfrbvvd.js | 0.06 kB | 0.08 kB |

</details>

## React

| Metric | Default | Code splitting |
| --- | ---: | ---: |
| Files | 7 | 10 |
| JS files | 5 | 8 |
| JS raw | 800.41 kB | 800.89 kB |
| JS gzip | 265.42 kB | 266.08 kB |
| Total raw | 800.91 kB | 801.56 kB |
| Total gzip | 265.80 kB | 266.51 kB |

### Chunk comparison

| Chunk | Default raw | Default gzip | Split raw | Split gzip | Delta gzip |
| --- | ---: | ---: | ---: | ---: | ---: |
| echarts.js | 540.13 kB | 182.95 kB | 540.02 kB | 182.90 kB | -0.05 kB |
| index.js | 259.19 kB | 81.80 kB | 3.66 kB | 1.68 kB | -80.12 kB |
| react.js | n/a | n/a | 255.02 kB | 80.15 kB | n/a |
| rolldown-runtime.js | n/a | n/a | 0.78 kB | 0.45 kB | n/a |
| Home.js | 0.75 kB | 0.39 kB | 0.82 kB | 0.42 kB | +0.04 kB |
| index.html | 0.41 kB | 0.28 kB | 0.57 kB | 0.33 kB | +0.05 kB |
| About.js | 0.28 kB | 0.20 kB | 0.28 kB | 0.20 kB | +0.00 kB |
| source.js | n/a | n/a | 0.24 kB | 0.20 kB | n/a |
| index.css | 0.10 kB | 0.10 kB | 0.10 kB | 0.10 kB | +0.00 kB |
| lazy.js | 0.06 kB | 0.08 kB | 0.06 kB | 0.08 kB | +0.00 kB |

<details><summary>default output (7 files)</summary>

| File | Raw | Gzip |
| --- | ---: | ---: |
| assets/echarts-C5Eqisjd.js | 540.13 kB | 182.95 kB |
| assets/index-SOkWWOKy.js | 259.19 kB | 81.80 kB |
| assets/Home-dK71Q8UL.js | 0.75 kB | 0.39 kB |
| index.html | 0.41 kB | 0.28 kB |
| assets/About-CDTpIkq_.js | 0.28 kB | 0.20 kB |
| assets/index-B4lC9s8h.css | 0.10 kB | 0.10 kB |
| assets/lazy-DJfrbvvd.js | 0.06 kB | 0.08 kB |

</details>

<details><summary>code-splitting output (10 files)</summary>

| File | Raw | Gzip |
| --- | ---: | ---: |
| assets/echarts-CGUtqX0Q.js | 540.02 kB | 182.90 kB |
| assets/react-BDqwYgwf.js | 255.02 kB | 80.15 kB |
| assets/index-DpLd22fB.js | 3.66 kB | 1.68 kB |
| assets/rolldown-runtime-BLXQ4ufn.js | 0.78 kB | 0.45 kB |
| assets/Home-Cx3SmjjQ.js | 0.82 kB | 0.42 kB |
| index.html | 0.57 kB | 0.33 kB |
| assets/About-D855PkF_.js | 0.28 kB | 0.20 kB |
| assets/source-CfAUr63R.js | 0.24 kB | 0.20 kB |
| assets/index-B4lC9s8h.css | 0.10 kB | 0.10 kB |
| assets/lazy-DJfrbvvd.js | 0.06 kB | 0.08 kB |

</details>
