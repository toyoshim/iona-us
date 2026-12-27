// Copyright 2023 Takashi Toyoshima <toyoshim@gmail.com>. All rights reserved.
// Use of this source code is governed by a BSD-style license that can be found
// in the LICENSE file.

export class USB {
  type = 'usb';
  iona = null;
  device = null;

  constructor(iona) {
    this.iona = iona;
    this.iona.setInterface({
      select: this.select.bind(this),
      out: this.out.bind(this),
      in: this.in.bind(this)
    });
  }

  async initialize() {
    this.device = (await navigator.usb.requestDevice({ filters: [] }));
  }

  async getDeviceDescriptor() {
    if (!this.device.opened) {
      await this.device.open();
    }
    const d = this.device;
    const toBcd = (maj, min, sub) => ((maj & 0xff) << 8) | ((min & 0x0f) << 4) | (sub & 0x0f);
    const bcdUsb = toBcd(d.usbVersionMajor, d.usbVersionMinor, d.usbVersionSubminor);
    const bcdDev = toBcd(d.deviceVersionMajor, d.deviceVersionMinor, d.deviceVersionSubminor);
    const desc = new Uint8Array(18);
    desc[0] = 0x12;  // bLength
    desc[1] = 0x01;  // bDescriptorType: DEVICE
    desc[2] = bcdUsb & 0xff;
    desc[3] = (bcdUsb >> 8) & 0xff;
    desc[4] = d.deviceClass;
    desc[5] = d.deviceSubclass;
    desc[6] = d.deviceProtocol;
    desc[7] = 0x40;  // bMaxPacketSize0
    desc[8] = d.vendorId & 0xff;
    desc[9] = (d.vendorId >> 8) & 0xff;
    desc[10] = d.productId & 0xff;
    desc[11] = (d.productId >> 8) & 0xff;
    desc[12] = bcdDev & 0xff;
    desc[13] = (bcdDev >> 8) & 0xff;
    desc[14] = 0x00;  // iManufacturer
    desc[15] = 0x00;  // iProduct
    desc[16] = 0x00;  // iSerialNumber
    desc[17] = d.configurations.length;
    return desc.buffer;
  }

  async getConfigurationDescriptor() {
    const cfg = this.device.configuration || this.device.configurations[0];
    const epTypeMap = { control: 0, isochronous: 1, bulk: 2, interrupt: 3 };
    const bytes = [
      0x09,  // bLength
      0x02,  // bDescriptorType: CONFIGURATION
      0x00, 0x00,  // wTotalLength (filled below)
      cfg.interfaces.length,
      cfg.configurationValue,
      0x00,  // iConfiguration
      0x80,  // bmAttributes
      0xfa,  // bMaxPower
    ];
    for (const intf of cfg.interfaces) {
      const alt = intf.alternate || intf.alternates[0];
      bytes.push(
        0x09,  // bLength
        0x04,  // bDescriptorType: INTERFACE
        intf.interfaceNumber,
        alt.alternateSetting,
        alt.endpoints.length,
        alt.interfaceClass,
        alt.interfaceSubclass,
        alt.interfaceProtocol,
        0x00,  // iInterface
      );
      for (const ep of alt.endpoints) {
        const addr = (ep.endpointNumber & 0x0f) | (ep.direction === 'in' ? 0x80 : 0x00);
        const attr = epTypeMap[ep.type] ?? 3;
        bytes.push(
          0x07,  // bLength
          0x05,  // bDescriptorType: ENDPOINT
          addr,
          attr,
          ep.packetSize & 0xff,
          (ep.packetSize >> 8) & 0xff,
          0x04,  // bInterval
        );
      }
    }
    bytes[2] = bytes.length & 0xff;
    bytes[3] = (bytes.length >> 8) & 0xff;
    return (new Uint8Array(bytes)).buffer;
  }

  listen(callback) {
    this.requestAnimationFrame();
  }

  async select(intf) {
    const cfg = this.device.configuration || this.device.configurations[0];
    await this.device.selectConfiguration(cfg.configurationValue);
    await this.device.claimInterface(intf);
  }

  async out(ep, data) {
    this.device.transferOut(ep, data);
  }

  async in(ep, length) {
    const result = await this.device.transferIn(ep, length);
    return result.data.buffer;
  }

  requestAnimationFrame() {
    this.iona.poll();
    requestAnimationFrame(this.requestAnimationFrame.bind(this));
  }

}