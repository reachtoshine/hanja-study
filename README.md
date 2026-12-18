# Hanja Study · 한자 마스터

뜻과 음을 연습하는 한자 학습 앱입니다. 플래시카드, 과별 테스트, 어조사 모드, 오답노트를 제공합니다.

## 실행

Node.js 20.9 이상에서 다음 명령을 실행하고 http://localhost:3000 을 엽니다.

```sh
npm ci
npm run dev
```

`npm run build`를 실행하면 `out/`에 정적 웹사이트가 생성됩니다. Android는 웹 빌드 후 `npx cap sync android`를 실행하고 Android Studio에서 `android/`를 열어 빌드할 수 있습니다.

## 학습 데이터

공개판에는 바로 실행할 수 있도록 예제 한자 11자를 넣었습니다. 학습 자료를 바꾸려면 `public/hanja_master.json`의 형식을 따라 사용 권한이 있는 자료를 넣으면 됩니다.

## 라이선스

프로젝트 코드는 [MIT](LICENSE) 라이선스로 배포합니다. 번들 글꼴에는 [글꼴별 라이선스](public/fonts)가 적용됩니다.
