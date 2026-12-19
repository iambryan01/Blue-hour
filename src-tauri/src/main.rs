// Bez okna konsoli w wydaniu Windows
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

fn main() {
    let args: Vec<String> = std::env::args().skip(1).collect();
    if args.first().map(|a| a == "--selftest").unwrap_or(false) {
        // diagnostyka sprzętu: raport w pliku tymczasowym i na stdout
        let report = bluehour_engine::selftest::run(&args[1..]);
        let path = std::env::temp_dir().join("blue-hour-selftest.txt");
        let _ = std::fs::write(&path, &report);
        println!("{report}\nRaport zapisano: {}", path.display());
        return;
    }
    blue_hour_lib::run()
}
