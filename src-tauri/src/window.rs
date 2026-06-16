use std::ffi::OsString;
use std::os::windows::ffi::OsStringExt;

#[cfg(target_os = "windows")]
use windows::Win32::Foundation::{CloseHandle, HWND};
#[cfg(target_os = "windows")]
use windows::Win32::System::ProcessStatus::{GetModuleBaseNameW, GetModuleFileNameExW};
#[cfg(target_os = "windows")]
use windows::Win32::System::Threading {
    OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_FORMAT, PROCESS_QUERY_LIMITED_INFORMATION,
};
#[cfg(target_os = "windows")]
use windows::Win32::UI::WindowsAndMessaging::{GetForegroundWindow, GetWindowTextW, GetWindowThreadProcessId};

pub fn get_foreground_window_info() -> Result<(String, String), String> {
    #[cfg(target_os = "windows")]
    {
        unsafe {
            let hwnd = GetForegroundWindow();
            if hwnd.is_invalid() {
                return Err("Failed to get foreground window".to_string());
            }

            let mut title_buffer = [0u16; 512];
            let title_len = GetWindowTextW(hwnd, &mut title_buffer);
            let title = if title_len > 0 {
                OsString::from_wide(&title_buffer[..title_len as usize])
                    .to_string_lossy()
                    .into_owned()
            } else {
                String::new()
            };

            let mut process_id: u32 = 0;
            GetWindowThreadProcessId(hwnd, Some(&mut process_id));

            let process_name = if process_id != 0 {
                let handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, process_id);
                match handle {
                    Ok(h) => {
                        let mut name_buffer = [0u16; 512];
                        let mut name_len = name_buffer.len() as u32;
                        let result = QueryFullProcessImageNameW(
                            h,
                            PROCESS_NAME_FORMAT(0),
                            windows::core::PWSTR(name_buffer.as_mut_ptr()),
                            &mut name_len,
                        );
                        CloseHandle(h).ok();

                        if result.is_ok() && name_len > 0 {
                            let full_path =
                                OsString::from_wide(&name_buffer[..name_len as usize])
                                    .to_string_lossy()
                                    .into_owned();

                            std::path::Path::new(&full_path)
                                .file_name()
                                .map(|n| n.to_string_lossy().into_owned())
                                .unwrap_or_else(|| "Unknown".to_string())
                        } else {
                            "Unknown".to_string()
                        }
                    }
                    Err(_) => "Unknown".to_string(),
                }
            } else {
                "Unknown".to_string()
            };

            Ok((process_name, title))
        }
    }

    #[cfg(not(target_os = "windows"))]
    {
        Ok(("Unknown".to_string(), "Unknown".to_string()))
    }
}