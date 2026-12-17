import fs from "fs";
import url from "url";
import path from "path";
import { describe, it, expect, vi } from "vitest";
import { Struct } from "restructure";

import JPEG from "../src";

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const images = fs.readdirSync(`${__dirname}/images`);
const nonPassingImages = ["ExifTool.jpg"];
const passingImages = images.filter(image => !nonPassingImages.includes(image));

expect.addSnapshotSerializer({
  serialize: (val) => Buffer.from(val).toString("hex"),
  test: (val) => Buffer.isBuffer(val) || val?.constructor.name === "Uint8Array",
});

describe("decode w/buffers", () => {
  it.each(passingImages)("%s", (image) => {
    const buffer = fs.readFileSync(`${__dirname}/images/${image}`);
    const markers = JPEG.decode(buffer);

    expect(markers).toMatchSnapshot();
  });
});

describe("decode w/int arrays", () => {
  it.each(passingImages)("%s", (image) => {
    const buffer = fs.readFileSync(`${__dirname}/images/${image}`);
    const markers = JPEG.decode(new Uint8Array(buffer));

    expect(markers).toMatchSnapshot();
  });
});

describe("decode does not mutate input", () => {
  it.each(passingImages)("%s", (image) => {
    const buffer = fs.readFileSync(`${__dirname}/images/${image}`);
    const original = Buffer.from(buffer);

    JPEG.decode(buffer);

    expect(buffer.equals(original)).toBe(true);
  });
});

describe("decode keeps struct offsets within the file", () => {
  it.each(passingImages)("%s", (image) => {
    const buffer = fs.readFileSync(`${__dirname}/images/${image}`);
    const setup = vi.spyOn(Struct.prototype, "_setup");

    JPEG.decode(buffer);

    const offsets = setup.mock.results.map((r) => r.value._currentOffset);
    setup.mockRestore();

    expect(offsets.length).toBeGreaterThan(0);
    expect(Math.max(...offsets)).toBeLessThanOrEqual(buffer.length);
  });
});
