# /screenshot — 가장 최근 스크린샷 참고

`C:\Users\DESKTOP\Pictures\Screenshots` 폴더에서 가장 최근에 저장된 스크린샷을 찾아 읽고 현재 작업의 시각적 레퍼런스로 활용한다.

## 실행 절차

1. **최근 파일 탐색** — 아래 PowerShell 명령으로 가장 최근 파일 경로를 가져온다:
   ```powershell
   Get-ChildItem "C:\Users\DESKTOP\Pictures\Screenshots" -File |
     Sort-Object LastWriteTime -Descending |
     Select-Object -First 1 -ExpandProperty FullName
   ```

2. **이미지 읽기** — 위에서 얻은 경로를 Read 툴로 읽는다.

3. **활용** — `$ARGUMENTS` 가 있으면 해당 지시에 따라 이미지를 분석·참고한다.
   없으면 화면 현황을 간략히 설명하고 개선점이 있으면 제안한다.
