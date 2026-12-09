| Command | Mean Wall Time [ms] | Change | Factor |
|:---|---:|---:|:---|
| `nu -n -c exit` | 23.9 ± 0.3 |  |  |
| `elvish -norc -c exit` | 16.4 ± 0.2 | -31.4% | (1.5x faster) |
| `xonsh --no-rc -c pass` | 283.8 ± 15.9 | +1085.2% | (11.9x slower) |
