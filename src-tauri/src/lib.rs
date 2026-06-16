use serde::{Deserialize, Serialize};
use tauri::Manager;
use tracing::{error, info};
use tracing_appender::rolling::{RollingFileAppender, Rotation};
use tracing_subscriber::{fmt, layer::SubscriberExt, util::SubscriberInitExt};

mod clipboard;
mod screenshot;
mod window;

use clipboard::{capture_clipboard_content, capture_selection_with_copy};
use screenshot::{capture_full_screen, capture_region_data};
use window::get_foreground_window_info;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct CaptureResult {
    pub text: String,
    pub app_name: String,
    pub window_title: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ScreenshotResult {
    pub image_data: String,
    pub app_name: String,
    pub window_title: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct RegionCaptureRequest {
    pub x: i32,
    pub y: i32,
    pub width: u32,
    pub height: u32,
}

fn setup_logging() {
    let log_dir = dirs::data_local_dir()
        .unwrap_or_else(|| std::path::PathBuf::from("."))
        .join("ContextLens")
        .join("logs");

    std::fs::create_dir_all(&log_dir).ok();

    let file_appender = RollingFileAppender::new(Rotation::DAILY, log_dir, "contextlens.log");

    tracing_subscriber::registry()
        .with(fmt::layer().with_writer(file_appender))
        .init();
}

#[tauri::command]
fn capture_selection() -> Result<CaptureResult, String> {
    info!("Capturing selection via hotkey");

    let window_info = get_foreground_window_info().map_err(|e| e.to_string())?;

    let (text, _original_clipboard) = capture_selection_with_copy().map_err(|e| e.to_string())?;

    info!("Captured text length: {} from app: {}", text.len(), window_info.0);

    Ok(CaptureResult {
        text,
        app_name: window_info.0,
        window_title: window_info.1,
    })
}

#[tauri::command]
fn capture_clipboard() -> Result<CaptureResult, String> {
    info!("Capturing clipboard via hotkey");

    let window_info = get_foreground_window_info().map_err(|e| e.to_string())?;

    let text = capture_clipboard_content().map_err(|e| e.to_string())?;

    info!("Clipboard text length: {} from app: {}", text.len(), window_info.0);

    Ok(CaptureResult {
        text,
        app_name: window_info.0,
        window_title: window_info.1,
    })
}

#[tauri::command]
fn capture_screenshot_full() -> Result<ScreenshotResult, String> {
    info!("Capturing full screen for region selection");

    let window_info = get_foreground_window_info().map_err(|e| e.to_string())?;

    let image_data = capture_full_screen().map_err(|e| e.to_string())?;

    info!("Captured full screen from app: {}", window_info.0);

    Ok(ScreenshotResult {
        image_data,
        app_name: window_info.0,
        window_title: window_info.1,
    })
}

#[tauri::command]
fn capture_screenshot_region(region: RegionCaptureRequest) -> Result<ScreenshotResult, String> {
    info!("Capturing screenshot region: {:?}", region);

    let window_info = get_foreground_window_info().map_err(|e| e.to_string())?;

    let image_data = capture_region_data(region.x, region.y, region.width, region.height)
        .map_err(|e| e.to_string())?;

    info!("Captured screenshot region from app: {}", window_info.0);

    Ok(ScreenshotResult {
        image_data,
        app_name: window_info.0,
        window_title: window_info.1,
    })
}

#[tauri::command]
fn register_hotkeys() -> Result<(), String> {
    info!("Registering global hotkeys");
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    setup_logging();

    info!("Starting ContextLens application");

    std::panic::set_hook(Box::new(|panic_info| {
        error!("Application panic: {}", panic_info);
    }));

    tauri::Builder::default()
        .plugin(tauri_plugin_clipboard_manager::init())
        .plugin(tauri_plugin_global_shortcut::Builder::new().build())
        .plugin(tauri_plugin_store::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            capture_selection,
            capture_clipboard,
            capture_screenshot_full,
            capture_screenshot_region,
            register_hotkeys,
        ])
        .setup(|app| {
            info!("Application setup complete");

            #[cfg(desktop)]
            {
                use tauri::menu::{Menu, MenuItem};
                use tauri::tray::TrayIconBuilder;

                let quit = MenuItem::with_id(app, "quit", "Quit", true, None::<&str>)?;
                let show = MenuItem::with_id(app, "show", "Show Window", true, None::<&str>)?;
                let menu = Menu::with_items(app, &[&show, &quit])?;

                let _tray = TrayIconBuilder::new()
                    .icon(app.default_window_icon().unwrap().clone())
                    .menu(&menu)
                    .on_menu_event(|app, event| {
                        match event.id.as_ref() {
                            "quit" => {
                                info!("Quit requested from tray");
                                app.exit(0);
                            }
                            "show" => {
                                if let Some(window) = app.get_webview_window("main") {
                                    window.show().ok();
                                    window.set_focus().ok();
                                }
                            }
                            _ => {}
                        }
                    })
                    .build(app)?;
            }

            Ok(())
        })
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}