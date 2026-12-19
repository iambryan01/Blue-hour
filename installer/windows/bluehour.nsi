; Blue Hour – Piano Studio 2.0 – instalator Windows (NSIS 3, Unicode)
; Budowanie: makensis -DSRC=<katalog_z_plikami> -DOUT=<plik.exe> installer/windows/bluehour.nsi
; Instalacja dla bieżącego użytkownika (bez uprawnień administratora).

Unicode true
SetCompressor /SOLID lzma
RequestExecutionLevel user
ManifestDPIAware true

!ifndef SRC
  !error "Podaj -DSRC=katalog z plikami aplikacji"
!endif
!ifndef OUT
  !define OUT "Blue-Hour-2.2.1-Windows-x64-Setup.exe"
!endif
!define APPNAME "Blue Hour"
!define APPVER "2.2.1"
!define EXE "Blue Hour.exe"
!define UNINSTKEY "Software\Microsoft\Windows\CurrentVersion\Uninstall\BlueHourPianoStudio"
!define WV2KEY "{F3017226-FE2A-4295-8BDF-00C3A9A7E4C5}"

Name "${APPNAME} – Piano Studio ${APPVER}"
OutFile "${OUT}"
InstallDir "$LOCALAPPDATA\Programs\Blue Hour"
InstallDirRegKey HKCU "Software\BlueHour" "InstallDir"
BrandingText "Blue Hour ${APPVER}"

VIProductVersion "2.2.1.0"
VIAddVersionKey /LANG=1045 "ProductName" "Blue Hour – Piano Studio"
VIAddVersionKey /LANG=1045 "FileDescription" "Instalator Blue Hour – Piano Studio"
VIAddVersionKey /LANG=1045 "FileVersion" "${APPVER}"
VIAddVersionKey /LANG=1045 "ProductVersion" "${APPVER}"
VIAddVersionKey /LANG=1045 "LegalCopyright" "Blue Hour. Sample: Salamander Grand Piano V3 (Alexander Holm, CC BY 3.0)"

!include "MUI2.nsh"
!include "LogicLib.nsh"
!include "x64.nsh"

!define MUI_ICON "${SRC}\icon.ico"
!define MUI_UNICON "${SRC}\icon.ico"
!define MUI_ABORTWARNING
!define MUI_WELCOMEPAGE_TITLE "Blue Hour – Piano Studio"
!define MUI_WELCOMEPAGE_TEXT "Kurs jazzowej harmonii i improwizacji na pianinie z natywnym silnikiem audio i MIDI.$\r$\n$\r$\nInstalacja dla bieżącego użytkownika, bez uprawnień administratora. Twoje postępy są przechowywane osobno i nie zostaną usunięte przy aktualizacji."
!define MUI_FINISHPAGE_RUN "$INSTDIR\${EXE}"
!define MUI_FINISHPAGE_RUN_TEXT "Uruchom Blue Hour"
!define MUI_FINISHPAGE_SHOWREADME "$INSTDIR\INSTRUKCJA.txt"
!define MUI_FINISHPAGE_SHOWREADME_TEXT "Pokaż instrukcję (MIDI, niska latencja)"

!insertmacro MUI_PAGE_WELCOME
!insertmacro MUI_PAGE_LICENSE "${SRC}\LICENSES.txt"
!insertmacro MUI_PAGE_DIRECTORY
!insertmacro MUI_PAGE_COMPONENTS
!insertmacro MUI_PAGE_INSTFILES
!insertmacro MUI_PAGE_FINISH
!insertmacro MUI_UNPAGE_CONFIRM
!insertmacro MUI_UNPAGE_INSTFILES
!insertmacro MUI_LANGUAGE "Polish"

Function .onInit
  ${IfNot} ${RunningX64}
    MessageBox MB_ICONSTOP "Blue Hour wymaga 64-bitowego systemu Windows 10 lub 11."
    Abort
  ${EndIf}
FunctionEnd

Section "Blue Hour (wymagane)" SecMain
  SectionIn RO
  ; zamknij działającą aplikację przed nadpisaniem plików
  nsExec::Exec 'taskkill /IM "${EXE}" /F'
  SetOutPath "$INSTDIR"
  File "/oname=${EXE}" "${SRC}\blue-hour.exe"
  File "${SRC}\WebView2Loader.dll"
  File "${SRC}\LICENSES.txt"
  File "${SRC}\INSTRUKCJA.txt"
  File "${SRC}\icon.ico"
  SetOutPath "$INSTDIR\samples\grand"
  File "${SRC}\samples\grand\*.*"
  SetOutPath "$INSTDIR"

  WriteRegStr HKCU "Software\BlueHour" "InstallDir" "$INSTDIR"
  WriteUninstaller "$INSTDIR\Odinstaluj.exe"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayName" "Blue Hour – Piano Studio"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayVersion" "${APPVER}"
  WriteRegStr HKCU "${UNINSTKEY}" "Publisher" "Blue Hour"
  WriteRegStr HKCU "${UNINSTKEY}" "DisplayIcon" "$INSTDIR\icon.ico"
  WriteRegStr HKCU "${UNINSTKEY}" "InstallLocation" "$INSTDIR"
  WriteRegStr HKCU "${UNINSTKEY}" "UninstallString" '"$INSTDIR\Odinstaluj.exe"'
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoModify" 1
  WriteRegDWORD HKCU "${UNINSTKEY}" "NoRepair" 1

  CreateDirectory "$SMPROGRAMS\Blue Hour"
  CreateShortcut "$SMPROGRAMS\Blue Hour\Blue Hour.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\icon.ico"
  CreateShortcut "$SMPROGRAMS\Blue Hour\Instrukcja.lnk" "$INSTDIR\INSTRUKCJA.txt"
  CreateShortcut "$SMPROGRAMS\Blue Hour\Odinstaluj.lnk" "$INSTDIR\Odinstaluj.exe"

  ; WebView2 Runtime (wbudowany w Windows 11; zwykle obecny w Windows 10)
  ReadRegStr $0 HKLM "SOFTWARE\WOW6432Node\Microsoft\EdgeUpdate\Clients\${WV2KEY}" "pv"
  ${If} $0 == ""
    ReadRegStr $0 HKCU "Software\Microsoft\EdgeUpdate\Clients\${WV2KEY}" "pv"
  ${EndIf}
  ${If} $0 == ""
  ${OrIf} $0 == "0.0.0.0"
    MessageBox MB_YESNO|MB_ICONINFORMATION "Do wyświetlania okna Blue Hour potrzebny jest Microsoft Edge WebView2 Runtime (darmowy komponent systemu). Nie znaleziono go.$\r$\n$\r$\nOtworzyć stronę pobierania Microsoft?" IDNO +2
      ExecShell "open" "https://developer.microsoft.com/microsoft-edge/webview2/#download-section"
  ${EndIf}
SectionEnd

Section "Skrót na pulpicie" SecDesktop
  CreateShortcut "$DESKTOP\Blue Hour.lnk" "$INSTDIR\${EXE}" "" "$INSTDIR\icon.ico"
SectionEnd

LangString DESC_Main ${LANG_POLISH} "Aplikacja, silnik audio/MIDI i fortepian Salamander (sample w pamięci RAM, ok. 170 MB po uruchomieniu)."
LangString DESC_Desk ${LANG_POLISH} "Ikona Blue Hour na pulpicie."
!insertmacro MUI_FUNCTION_DESCRIPTION_BEGIN
  !insertmacro MUI_DESCRIPTION_TEXT ${SecMain} $(DESC_Main)
  !insertmacro MUI_DESCRIPTION_TEXT ${SecDesktop} $(DESC_Desk)
!insertmacro MUI_FUNCTION_DESCRIPTION_END

Section "Uninstall"
  nsExec::Exec 'taskkill /IM "${EXE}" /F'
  Delete "$INSTDIR\${EXE}"
  Delete "$INSTDIR\WebView2Loader.dll"
  Delete "$INSTDIR\LICENSES.txt"
  Delete "$INSTDIR\INSTRUKCJA.txt"
  Delete "$INSTDIR\icon.ico"
  RMDir /r "$INSTDIR\samples"
  Delete "$INSTDIR\Odinstaluj.exe"
  RMDir "$INSTDIR"
  Delete "$DESKTOP\Blue Hour.lnk"
  RMDir /r "$SMPROGRAMS\Blue Hour"
  DeleteRegKey HKCU "${UNINSTKEY}"
  DeleteRegKey HKCU "Software\BlueHour"
  ; postępy (%APPDATA%\pl.bluehour.pianostudio) celowo zostają
SectionEnd
