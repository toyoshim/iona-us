# IONA-US

This is an open source firmware project to develop a JVS I/O with CH559 microcontroller.
The official board, MP07-IONA-US; Designed By Mellow PCB, is sold around the world with this firmware, and it helps motivating the author to buy it through official distributors.

## Important Notice

Today, the author find cloned boards were sold. It is permitted as long as you follow the LICENSE, and I don't want to ban such activities.
But if sellers respect the original project, please consider to support the project via the GitHub Sponsors.

## Build/Test Status

- chlib ![chlib Aun CI](https://github.com/toyoshim/chlib/actions/workflows/aun.yml/badge.svg)
- jvsio ![jvsio Aun CI](https://github.com/toyoshim/jvsio/actions/workflows/aun.yml/badge.svg)

## Firmware Implementations

- **`us/` (v2.xx — Legacy C / SDCC)**: Production C firmware using the legacy C branches of `chlib` and `jvsio`.
- **`aun-us/` (v3.00 — Aun prototype)**: Full port of `us/` (main firmware, USB traffic logger, and WebAssembly target) written in [Aun](https://github.com/toyoshim-i/aun), using `aun-chlib` (`main`) and `aun-jvsio` (`main`).

### ROM / Binary Size Comparison (C / SDCC vs Aun)

| Target | C (`us/`) | Aun (`aun-us/`) | Delta |
| :--- | ---: | ---: | ---: |
| `iona.bin` (CH559 main firmware) | 52,015 B | **42,802 B** | **-9,213 B (-17.7%)** |
| `logger.bin` (CH559 USB logger) | 35,345 B | **28,003 B** | **-7,342 B (-20.8%)** |
| `iona.wasm` (WebAssembly) | 19,525 B (legacy Emscripten) | **15,540 B** (`docs/iona.wasm`, `aun-wasm` standalone) | **-3,985 B (-20.4%)** |

### CPU Performance Comparison (`sim559` cycles, CH559 @ 48 MHz)

| Workload | C (SDCC 4.5.0) | Aun (`aun-us/`) | Speedup |
| :--- | ---: | ---: | ---: |
| `controller_update` × 100 | 2,236,383 cycles | **1,648,959 cycles** | **1.36x faster (-26.3%)** |
| `settings_init` + `adjust_x/y` + `rapid_sync` × 200 | 528,985 cycles | **490,133 cycles** | **1.08x faster (-7.3%)** |
| Cold boot → UART0 banner | 2,010,624 cycles | **1,970,601 cycles** | **1.02x faster (-2.0%)** |

### Building & Testing `aun-us/`

```sh
git submodule update --init --recursive

# Build the Aun compiler CLI (from aun-chlib/third_party/aun)
make -C aun-us compiler

# Build CH559 firmware images (iona.bin, logger.bin)
make -C aun-us all

# Build standalone WebAssembly binary (iona.wasm)
make -C aun-us wasm

# Run host unit tests (aun test)
make -C aun-us test
```

## Support

- [Support Site in English](https://toyoshim.github.io/iona-us/en)
  + [Distributor Information](https://toyoshim.github.io/iona-us/shop_en)
  + [Firmware Update](https://toyoshim.github.io/iona-us/firmware_en)
- [サポートページ（日本語）](https://toyoshim.github.io/iona-us/)
  + [販売店](https://toyoshim.github.io/iona-us/shop)
  + [ファーム更新](https://toyoshim.github.io/iona-us/firmware)
- [Bug Report (English or Japanese)](https://github.com/toyoshim/iona-us/issues)
