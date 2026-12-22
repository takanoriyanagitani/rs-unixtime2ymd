pub fn unixdays2ymd(days: u64) -> (u64, u32, u32) {
    let z: u64 = days + 719_468;
    let era: u64 = z / 146_097;
    let doe: u64 = z - era * 146_097;
    let yoe: u64 = (doe - doe / 1460 + doe / 36524 - doe / 146_096) / 365;
    let y: u64 = yoe + era * 400;
    let doy: u64 = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp: u64 = (5 * doy + 2) / 153;
    let d: u64 = doy - (153 * mp + 2) / 5 + 1;
    let m0: u64 = mp + 3;
    let m1: u64 = mp - 9;
    let m: u64 = if mp < 10 { m0 } else { m1 };
    let y0: u64 = y + 1;
    let y1: u64 = y;
    let year: u64 = if m <= 2 { y0 } else { y1 };
    (year, m as u32, d as u32)
}

pub fn unixtime2ymd(unixtime: u64) -> (u64, u32, u32) {
    let days: u64 = unixtime / 86_400;
    unixdays2ymd(days)
}

pub fn ymd2packed(y: u32, m: u8, d: u8) -> u64 {
    let y8: u64 = y.into();
    let m8: u64 = m.into();
    let d8: u64 = d.into();
    let md: u64 = (m8 << 16) | d8;
    (y8 << 32) | md
}

pub fn unixtime2ymd2packed4rs(unixtime: u64) -> u64 {
    let ymd = unixtime2ymd(unixtime);
    let (y, m, d) = ymd;

    let y4: u32 = (y & 0xffff_ffff) as u32;
    let m1: u8 = (m & 0xff) as u8;
    let d1: u8 = (d & 0xff) as u8;
    ymd2packed(y4, m1, d1)
}

#[allow(unsafe_code)]
#[unsafe(no_mangle)]
pub extern "C" fn unixtime2ymd2packed(unixtime: u64) -> u64 {
    unixtime2ymd2packed4rs(unixtime)
}
