/** @type {string} */
const wname = "./rs_unixtime2ymd.wasm";

/** @typedef {function(bigint): bigint} UnixtimeToPackedYmd */

const imain = () =>
  Promise.resolve().then(async (_) => {
    /** @type {Promise<Uint8Array>} */
    const pwbytes = Deno.readFile(wname);

    /** @type {Promise<WebAssembly.Instance>} */
    const pwresult = pwbytes.then(WebAssembly.instantiate);

    /** @type {WebAssembly.Instance} */
    const wins = await pwresult;

    if (!("instance" in wins)) return Promise.reject(new Error("invalid wasm"));

    /** @type {unknown} */
    const uins = wins.instance;

    if (!(uins instanceof WebAssembly.Instance)) {
      return Promise.reject(new Error("not wasm"));
    }

    /** @type {WebAssembly.Instance} */
    const instance = uins;

    /** @type {WebAssembly.Exports} */
    const exports = instance.exports;

    /** @type {WebAssembly.ExportValue} */
    const unixtime2ymd2packed = exports.unixtime2ymd2packed;

    /** @type {UnixtimeToPackedYmd} */
    const converter = /** @type {UnixtimeToPackedYmd} */ (unixtime2ymd2packed);

    /** @type {bigint} */
    const converted = converter(BigInt(Date.now()) / 1000n);

    const buf = new ArrayBuffer(8);
    const view = new DataView(buf);

    view.setBigInt64(0, converted, true);

    const year = view.getUint32(4, true);
    const month = view.getUint16(2, true);
    const day = view.getUint16(0, true);

    console.info(`simple test`);

    console.table({
      year,
      month,
      day,
    });

    console.info();
    console.info(`checking many dates...`);

    const msday = 86400n * 1000n;
    const umax = 10000n * 365n * msday;
    let oks = 0;

    const started = Date.now();
    for (let ums = 0n; ums < umax; ums += msday) {
      const date = new Date(Number(ums));

      const converted = converter(BigInt(ums / 1000n));
      view.setBigInt64(0, converted, true);
      const year = view.getUint32(4, true);
      const month = view.getUint16(2, true);
      const day = view.getUint16(0, true);

      const ey = date.getUTCFullYear();
      const em = date.getUTCMonth() + 1;
      const ed = date.getUTCDate();

      const by = ey === year;
      const bm = em === month;
      const bd = ed === day;

      const ok = by && bm && bd;

      if (!ok) {
        console.error(
          `expected: ${ey}-${em}-${ed}, got: ${year}-${month}-${day}`,
        );
      }

      oks++;
    }
    const elapsed = Date.now() - started;

    console.info(
      `oks=${oks}, elapsed: ${elapsed}`,
    );
  });

imain().catch(console.error);
