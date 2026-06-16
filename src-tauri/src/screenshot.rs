use screenshots::image::ImageFormat;
use screenshots::Screen;
use std::io::Cursor;
use tracing::info;

pub fn capture_full_screen() -> Result<String, String> {
    info!("Capturing full screen for region selection");

    let screens = Screen::all().map_err(|e| format!("Failed to get screens: {}", e))?;

    let screen = screens
        .into_iter()
        .next()
        .ok_or("No screen found")?;

    let image = screen
        .capture()
        .map_err(|e| format!("Failed to capture screen: {}", e))?;

    let mut buffer = Cursor::new(Vec::new());
    image
        .write_to(&mut buffer, ImageFormat::Png)
        .map_err(|e| format!("Failed to encode image: {}", e))?;

    let base64 = base64_encode(buffer.into_inner());

    info!("Screenshot captured, size: {} bytes", base64.len());

    Ok(base64)
}

pub fn capture_region_data(
    screen_x: i32,
    screen_y: i32,
    width: u32,
    height: u32,
) -> Result<String, String> {
    info!("Capturing region: x={}, y={}, w={}, h={}", screen_x, screen_y, width, height);

    let screens = Screen::all().map_err(|e| format!("Failed to get screens: {}", e))?;

    let screen = screens
        .into_iter()
        .next()
        .ok_or("No screen found")?;

    let image = screen
        .capture_area(screen_x, screen_y, width, height)
        .map_err(|e| format!("Failed to capture region: {}", e))?;

    let mut buffer = Cursor::new(Vec::new());
    image
        .write_to(&mut buffer, ImageFormat::Png)
        .map_err(|e| format!("Failed to encode image: {}", e))?;

    let base64 = base64_encode(buffer.into_inner());

    Ok(base64)
}

fn base64_encode(data: Vec<u8>) -> String {
    const CHARSET: &[u8] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut result = String::new();
    let mut i = 0;

    while i < data.len() {
        let b0 = data[i] as usize;
        let b1 = if i + 1 < data.len() { data[i + 1] as usize } else { 0 };
        let b2 = if i + 2 < data.len() { data[i + 2] as usize } else { 0 };

        result.push(CHARSET[b0 >> 2] as char);
        result.push(CHARSET[((b0 & 0x03) << 4) | (b1 >> 4)] as char);

        if i + 1 < data.len() {
            result.push(CHARSET[((b1 & 0x0f) << 2) | (b2 >> 6)] as char);
        } else {
            result.push('=');
        }

        if i + 2 < data.len() {
            result.push(CHARSET[b2 & 0x3f] as char);
        } else {
            result.push('=');
        }

        i += 3;
    }

    format!("data:image/png;base64,{}", result)
}