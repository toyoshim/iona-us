# Copyright 2026 Takashi Toyoshima <toyoshim@gmail.com>. All rights reserved.
# Use of this source code is governed by a BSD-style license that can be
# found in the LICENSE file.

AUN      ?= ../aun-chlib/third_party/aun/target/release/aun
AUNFLAGS ?= --release
OUT_DIR  ?= build
TARGET   = iona
LOGGER   = logger

CHLIB_DIR = ../aun-chlib/src
JVSIO_DIR = ../aun-jvsio/src

CHLIB_SRCS = \
	$(CHLIB_DIR)/ch559_target.aun \
	$(CHLIB_DIR)/io.aun \
	$(CHLIB_DIR)/ch559.aun \
	$(CHLIB_DIR)/gpio.aun \
	$(CHLIB_DIR)/serial.aun \
	$(CHLIB_DIR)/timer3.aun \
	$(CHLIB_DIR)/adc.aun \
	$(CHLIB_DIR)/led.aun \
	$(CHLIB_DIR)/pwm1.aun \
	$(CHLIB_DIR)/usb/usb.aun \
	$(CHLIB_DIR)/usb/usb_host.aun \
	$(CHLIB_DIR)/usb/hid/hid_types.aun \
	$(CHLIB_DIR)/usb/hid/hid_dualshock3.aun \
	$(CHLIB_DIR)/usb/hid/hid_guncon3.aun \
	$(CHLIB_DIR)/usb/hid/hid_keyboard.aun \
	$(CHLIB_DIR)/usb/hid/hid_mouse.aun \
	$(CHLIB_DIR)/usb/hid/hid_switch.aun \
	$(CHLIB_DIR)/usb/hid/hid_xbox.aun \
	$(CHLIB_DIR)/usb/hid/hid.aun

JVSIO_SRCS = \
	$(JVSIO_DIR)/jvsio_types.aun \
	$(JVSIO_DIR)/jvsio_common.aun \
	$(JVSIO_DIR)/jvsio_node.aun

APP_SRCS = \
	main.aun \
	soft485.aun \
	settings.aun \
	controller.aun \
	client.aun \
	jvs_handler.aun \
	jvsio_client.aun

LOGGER_CHLIB_SRCS = \
	$(CHLIB_DIR)/ch559_target.aun \
	$(CHLIB_DIR)/io.aun \
	$(CHLIB_DIR)/ch559.aun \
	$(CHLIB_DIR)/flash.aun \
	$(CHLIB_DIR)/gpio.aun \
	$(CHLIB_DIR)/serial.aun \
	$(CHLIB_DIR)/timer3.aun \
	$(CHLIB_DIR)/led.aun \
	$(CHLIB_DIR)/usb/usb.aun \
	$(CHLIB_DIR)/usb/usb_host.aun \
	$(CHLIB_DIR)/usb/hid/hid_types.aun \
	$(CHLIB_DIR)/usb/hid/hid_dualshock3.aun \
	$(CHLIB_DIR)/usb/hid/hid_guncon3.aun \
	$(CHLIB_DIR)/usb/hid/hid_keyboard.aun \
	$(CHLIB_DIR)/usb/hid/hid_mouse.aun \
	$(CHLIB_DIR)/usb/hid/hid_switch.aun \
	$(CHLIB_DIR)/usb/hid/hid_xbox.aun \
	$(CHLIB_DIR)/usb/hid/hid.aun

WASM_SRCS = \
	wasm/wasm.aun \
	wasm/wasm_target.aun \
	wasm/timer3.aun \
	wasm/usb_host.aun \
	wasm/settings.aun \
	controller.aun \
	$(CHLIB_DIR)/usb/usb.aun \
	$(CHLIB_DIR)/usb/hid/hid_types.aun \
	$(CHLIB_DIR)/usb/hid/hid_dualshock3.aun \
	$(CHLIB_DIR)/usb/hid/hid_guncon3.aun \
	$(CHLIB_DIR)/usb/hid/hid_keyboard.aun \
	$(CHLIB_DIR)/usb/hid/hid_mouse.aun \
	$(CHLIB_DIR)/usb/hid/hid_switch.aun \
	$(CHLIB_DIR)/usb/hid/hid_xbox.aun \
	$(CHLIB_DIR)/usb/hid/hid.aun

.PHONY: all clean program run logger wasm compiler test

all: $(TARGET).bin $(LOGGER).bin

test:
	$(AUN) test aun.toml

compiler:
	cargo build --manifest-path ../aun-chlib/third_party/aun/Cargo.toml --bin aun --release

$(OUT_DIR):
	mkdir -p $(OUT_DIR)

$(TARGET).bin: $(OUT_DIR) $(APP_SRCS) $(JVSIO_SRCS) $(CHLIB_SRCS)
	$(AUN) build $(AUNFLAGS) -o $(OUT_DIR) $(APP_SRCS) $(JVSIO_SRCS) $(CHLIB_SRCS)
	cp $(OUT_DIR)/main.bin $(TARGET).bin

$(LOGGER).bin: $(OUT_DIR) logger.aun $(LOGGER_CHLIB_SRCS)
	$(AUN) build $(AUNFLAGS) -o $(OUT_DIR) logger.aun $(LOGGER_CHLIB_SRCS)
	cp $(OUT_DIR)/logger.bin $(LOGGER).bin

wasm: $(OUT_DIR) $(WASM_SRCS)
	$(AUN) build $(AUNFLAGS) --format wasm -o $(OUT_DIR) $(WASM_SRCS)
	cp $(OUT_DIR)/wasm.wasm iona.wasm

program: $(TARGET).bin
	ch559flasher -w $(TARGET).bin

run: program
	ch559flasher -b

logger: $(LOGGER).bin
	ch559flasher -w $(LOGGER).bin

clean:
	rm -rf $(OUT_DIR) $(TARGET).bin $(LOGGER).bin iona.wasm
