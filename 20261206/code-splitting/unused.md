# es-toolkit Unused-Code Check

> Generated file: run `mise verify:unused` to regenerate it.

Generated on 2026-12-06T10:21:22.650Z.

Home imports `chunk` from `es-toolkit`, About imports `kebabCase`, and both import the shared `sum`. Both are lazy routes, so each page should only load its own helper plus the shared `sum`. The check builds every variant with source maps + a manifest, then walks each page's reachable chunks and their source maps.

## Summary

| App | Variant | Home es-toolkit modules | About es-toolkit modules | Shared `sum` | Cross-page leakage |
| --- | --- | --- | --- | --- | --- |
| Vue | default | dist/array/chunk.mjs, dist/math/sum.mjs | dist/math/sum.mjs, dist/string/kebabCase.mjs, dist/string/words.mjs | yes | none |
| Vue | code-splitting | dist/array/chunk.mjs, dist/math/sum.mjs | dist/math/sum.mjs, dist/string/kebabCase.mjs, dist/string/words.mjs | yes | none |
| React | default | dist/array/chunk.mjs, dist/math/sum.mjs | dist/math/sum.mjs, dist/string/kebabCase.mjs, dist/string/words.mjs | yes | none |
| React | code-splitting | dist/array/chunk.mjs, dist/math/sum.mjs | dist/math/sum.mjs, dist/string/kebabCase.mjs, dist/string/words.mjs | yes | none |

<details><summary>Vue / Default Reachable Chunks</summary>

| Page | Reachable chunks |
| --- | --- |
| Home | assets/Home-6GKMTssc.js<br>assets/index-D2hgApx1.js<br>assets/message-BlWpgNyC.js |
| About | assets/About-CUGtxA-x.js<br>assets/index-D2hgApx1.js<br>assets/message-BlWpgNyC.js |

</details>

<details><summary>Vue / Code-Splitting Reachable Chunks</summary>

| Page | Reachable chunks |
| --- | --- |
| Home | assets/Home-CdKn2nyW.js<br>assets/echarts-DZhs_Lva.js<br>assets/index-CqgeVbMK.js<br>assets/source-D_9gI4Lg.js<br>assets/vendor-CQgUX-BO.js<br>assets/vue-BLMcXNlm.js |
| About | assets/About-CFbqKWAO.js<br>assets/echarts-DZhs_Lva.js<br>assets/index-CqgeVbMK.js<br>assets/source-D_9gI4Lg.js<br>assets/vendor-CQgUX-BO.js<br>assets/vue-BLMcXNlm.js |

</details>

<details><summary>React / Default Reachable Chunks</summary>

| Page | Reachable chunks |
| --- | --- |
| Home | assets/Home-Ds6kh51e.js<br>assets/echarts-Dn7yNSLu.js<br>assets/index-BDGfEDN5.js |
| About | assets/About-3bQcCQT0.js<br>assets/echarts-Dn7yNSLu.js<br>assets/index-BDGfEDN5.js |

</details>

<details><summary>React / Code-Splitting Reachable Chunks</summary>

| Page | Reachable chunks |
| --- | --- |
| Home | assets/Home-rfgK1y05.js<br>assets/echarts-G9Rg3_Qs.js<br>assets/index-CdRHUtG-.js<br>assets/react-DAFhvIZY.js<br>assets/rolldown-runtime-BLXQ4ufn.js<br>assets/source-cm_e7WXk.js<br>assets/vendor-CQgUX-BO.js |
| About | assets/About-BKes4Y_D.js<br>assets/echarts-G9Rg3_Qs.js<br>assets/index-CdRHUtG-.js<br>assets/react-DAFhvIZY.js<br>assets/rolldown-runtime-BLXQ4ufn.js<br>assets/source-cm_e7WXk.js<br>assets/vendor-CQgUX-BO.js |

</details>
