# Shell Benchmark

Compare the startup time of nushell, elvish and xonsh with
[hyperfine](https://github.com/sharkdp/hyperfine).

These shells are both cross-platform.

Command:

```sh
hyperfine -w 3 -r 5 -N 'nu -n -c exit' 'elvish -norc -c exit' 'xonsh --no-rc -c pass' --export-markdown results.md
```

Results are in [results.md](results.md).
