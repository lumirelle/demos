| Command | Mean Wall Time [ms] | Change | Factor |
|:---|---:|---:|:---|
| `nu -n -c exit` | 25.6 ± 2.0 |  |  |
| `elvish -norc -c exit` | 16.4 ± 1.0 | -35.7% | (1.6x faster) |
| `xonsh --no-rc -c pass` | 191.0 ± 5.2 | +647.5% | (7.5x slower) |
