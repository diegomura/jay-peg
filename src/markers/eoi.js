// Everything after the marker is ignored. `new r.Reserved(r.uint8, Infinity)`
// would leave an Infinity in the offsets of the decoded struct, and V8 then
// slows down every other struct `restructure` has created in the process, such
// as the font tables of fontkit.
class RemainingBytes {
  decode(stream) {
    stream.pos = stream.length;
  }
}

const EndOfImageMarker = {
  name: () => "EOI",
  afterEOI: new RemainingBytes(),
};

export default EndOfImageMarker;
