# 집 PC에서 VESPER 이어서 작업하기

저장소: https://github.com/yeongeun109/vesper
공개 주소(GitHub Pages): https://yeongeun109.github.io/vesper/
호스트 화면: https://yeongeun109.github.io/vesper/host.html

> 사이트 주소는 회사 PC가 없어도 휴대폰·집 PC 어디서든 열립니다.
> 아래 순서는 **코드를 수정하거나 다시 올릴 때**만 필요합니다. 보기만 하면 1~3번은 건너뛰세요.

---

## 1. 집 PC에 준비할 것 (최초 1회)
1. **Git 설치**: https://git-scm.com/download/win (기본 옵션으로 설치)
2. 편집기: Kiro, VS Code, 메모장 중 아무거나
3. (로컬 테스트용) 아래 중 하나
   - Python 3: https://www.python.org/downloads/ (설치 시 *Add to PATH* 체크)
   - 또는 Node.js: https://nodejs.org

설치 후 PowerShell을 **새로 열어서** 확인합니다.

```powershell
git --version
```

## 2. 저장소 내려받기 (최초 1회)
```powershell
cd $HOME
git clone https://github.com/yeongeun109/vesper.git
cd vesper
```

폴더 안에 `index.html`, `host.html`, `css`, `js`, `firestore.rules`, `README.md`가 있으면 정상입니다.
편집기로 `vesper` 폴더를 엽니다. (Kiro/VS Code: File > Open Folder)

## 3. 이미 해 둔 설정 확인
| 항목 | 위치 | 확인 |
|---|---|---|
| Firebase 웹 설정값 | `js/firebase-init.js` | `YOUR_API_KEY`가 아니라 실제 값이어야 함 |
| 보안 규칙 | Firebase 콘솔 > Firestore > 규칙 | `firestore.rules` 내용이 **게시**되어 있고 호스트 이메일로 바뀌어 있어야 함 |
| 로그인 방식 | Firebase 콘솔 > Authentication | **익명**, **이메일/비밀번호** 사용 설정 + 호스트 계정 생성 |
| 승인된 도메인 | Authentication > 설정 > 승인된 도메인 | `yeongeun109.github.io` 추가 |

> `firestore.rules`는 git으로 올라가도 **Firebase에는 자동 반영되지 않습니다.**
> 규칙을 수정하면 콘솔의 규칙 탭에 직접 붙여넣고 게시해야 합니다.

## 4. 집 PC에서 미리 확인하기 (로컬)
`index.html`을 더블클릭해서 열면 동작하지 않습니다. 작은 서버를 띄워서 엽니다.

```powershell
cd $HOME\vesper
python -m http.server 8080
```
(Python이 없으면 `npx serve -l 8080`)

브라우저에서 http://localhost:8080 을 엽니다. `localhost`는 Firebase에서 기본 승인된 도메인이라 따로 추가하지 않아도 됩니다.
`192.168.x.x` 같은 IP 주소로 접속하면 로그인이 되지 않습니다.

종료는 PowerShell에서 `Ctrl + C`.

## 5. 수정 후 다시 올리기
```powershell
cd $HOME\vesper
git status
git add .
git commit -m "수정 내용"
git push
```

- 처음 푸시할 때 로그인 창이 뜨면 GitHub 계정으로 로그인합니다. 안 되면 **개인 액세스 토큰(PAT)** 을 비밀번호 칸에 넣습니다.
  - https://github.com/settings/tokens/new → 권한 `repo` 하나, 만료 7일 → 복사
  - Username: `yeongeun109`, Password: 토큰
  - 끝나면 https://github.com/settings/tokens 에서 토큰 삭제
- 커밋할 때 이름/이메일 오류가 나면 한 번만 설정합니다.
  ```powershell
  git config --global user.name "yeongeun109"
  git config --global user.email "본인GitHub이메일"
  ```
- 푸시 후 1~2분 뒤 https://yeongeun109.github.io/vesper/ 에 반영됩니다. 안 보이면 브라우저 강력 새로고침(`Ctrl + F5`).

## 6. 회사 PC와 번갈아 쓸 때
작업을 시작하기 전에 항상 최신본을 먼저 받습니다.

```powershell
git pull
```
`git pull` 없이 푸시하면 `rejected` 오류가 납니다. 이때는 `git pull` 후 다시 `git push`. **`--force`는 쓰지 마세요.**

## 7. 자주 나는 문제
| 증상 | 원인/해결 |
|---|---|
| `Authentication failed` | 비밀번호 대신 PAT 사용. 위 5번 참고 |
| `Repository not found` | 계정/저장소 이름 확인, 로그인한 계정이 `yeongeun109`인지 확인 |
| `'origin' does not appear to be a git repository` | `git remote -v`로 확인. `git remote add origin https://github.com/yeongeun109/vesper.git` (clone으로 받았다면 보통 이미 있음) |
| 사이트에서 로그인/하트 오류 | 승인된 도메인, 익명 로그인 사용 설정, 규칙 게시 여부 확인 |
| 하트 보낼 때 권한 오류 | `firestore.rules` 게시 및 호스트 이메일 치환 확인. 규칙은 콘솔에서 직접 게시 |
| 변경했는데 반영이 안 됨 | 푸시 완료 여부(GitHub 저장소 화면), Pages 배포 대기(1~2분), `Ctrl + F5` |

## 8. 행사 당일 체크리스트
- [ ] 호스트 계정 로그인 확인 (`/host.html`)
- [ ] 휴대폰 2대(남/여)로 입장 → 하트 전송 → 공개 → 매칭 표시 리허설
- [ ] 리허설 데이터 삭제 (Firebase 콘솔 > Firestore에서 `users`, `nicknames`, `hearts`, `counts` 컬렉션 삭제, 호스트 확인 후 `config/state`의 `reveal`을 `false`, `current`를 `0`으로)
- [ ] 참가자용 QR 코드 준비 (https://yeongeun109.github.io/vesper/)
- [ ] 행사 종료 후 개인정보 삭제 및 저장소 Private 전환 또는 삭제

## 9. 보안 메모
- GitHub 저장소는 Pages 때문에 Public입니다. Firebase 웹 설정값은 공개되어도 되지만, **호스트 비밀번호·개인 액세스 토큰은 어떤 파일에도 넣지 마세요.**
- 실제 보호는 `firestore.rules`입니다. 규칙을 게시하지 않으면 데이터가 열려 있을 수 있습니다.
