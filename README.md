# VESPER 매칭 웹앱

HTML + Firebase(무료 Spark 플랜). 빌드·설치 없이 정적 파일만 올립니다.

## 1. Firebase 설정 (최초 1회, 약 10분)
1. https://console.firebase.google.com 에서 프로젝트 생성
2. 빌드 > **Authentication** > 시작하기 > 로그인 방법에서 **익명**, **이메일/비밀번호** 사용 설정
3. Authentication > 사용자 > **사용자 추가**: 호스트 이메일/비밀번호 생성
4. 빌드 > **Firestore Database** > 데이터베이스 만들기 (프로덕션 모드)
5. Firestore > **규칙** 탭에 `firestore.rules` 내용을 붙여넣고, `host@example.com`을 3번의 호스트 이메일로 바꾼 뒤 **게시**
6. 프로젝트 설정 > 내 앱 > 웹 앱 추가 > `firebaseConfig` 값을 `js/firebase-init.js`에 붙여넣기

## 2. 올리기
`file://`로는 동작하지 않습니다(ES 모듈). 둘 중 하나로 호스팅하세요.
- **Netlify Drop**: https://app.netlify.com/drop 에 이 폴더를 끌어다 놓으면 URL 생성
- Firebase Hosting: `firebase init hosting` → `firebase deploy`

생성된 URL을 QR로 만들어 참가자에게 공유합니다. 인증 도메인은 Authentication > 설정 > 승인된 도메인에 Netlify 도메인을 추가해야 할 수 있습니다.

## 3. 사용
- 참가자: `/` 접속 → 닉네임·성별 → 일정 / 하트 / 내 결과
- 호스트: `/host.html` 로그인 → ◀ ▶ 로 현재 순서 이동, 2부에 **공개하기**

## 규칙 동작 (서버 규칙으로 강제)
- 하트 3개, 이성에게만, 같은 사람 중복 불가, 취소·변경 불가
- 공개 전: 받은 개수만 조회 가능(보낸 사람 데이터는 읽기 차단)
- 공개 후: 나에게 보낸 사람, 내가 보낸 사람, 서로 보낸 **매칭** 표시

## 주의
- 익명 로그인이라 브라우저 데이터를 지우거나 다른 브라우저로 열면 다른 참가자로 인식됩니다. 이 경우 호스트가 Firestore 콘솔에서 해당 users 문서를 삭제해야 재입장할 수 있습니다.
- 행사 후 개인정보 삭제: Firestore에서 users, nicknames, hearts, counts 컬렉션을 삭제하세요.
