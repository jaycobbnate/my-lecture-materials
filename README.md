# 클로드 코워크 업무자동화 강의 — 웹교안

이 폴더 자체가 배포용 정적 웹사이트입니다. `content/` 안의 `.md` 파일이 원본(진짜 내용)이고,
`index.html`·`viewer.html`은 그 md 파일을 그때그때 브라우저에서 직접 읽어와 화면에 그려주는
껍데기입니다. 그래서 **md 파일만 고치면 사이트를 다시 만들 필요 없이 바로 반영됩니다.**

## 폴더 구조

```
05 최종 교안 배포/
├── index.html          # 홈(목차) 페이지
├── viewer.html          # 실제 내용을 보여주는 공용 뷰어 (?part=...&file=...)
├── manifest.json        # 파트/페이지 제목과 순서 정의 (내비게이션에 사용)
├── content/              # ★ 원본 md 파일들 — 여기만 고치면 됩니다
│   ├── 파트1_코워크첫걸음/
│   ├── 파트2_파일관리실습/
│   ├── 파트3_문서자동생성실습/
│   └── 파트4_예약자동화_응용/
├── assets/
│   ├── css/style.css
│   ├── js/app.js         # md fetch + 렌더링 + 내비게이션 로직
│   └── images/           # 교안 안에서 쓰는 이미지 (현재 20개 페이지엔 이미지 없음)
└── .nojekyll             # GitHub Pages가 Jekyll로 재가공하지 않도록 표시
```

## 내용을 수정하고 싶을 때

1. `content/파트N_.../00_개요.md` 등 원하는 md 파일을 직접 연다.
2. 내용을 고쳐서 저장한다.
3. 새 파트나 페이지를 통째로 추가했다면 `manifest.json`에도 해당 파트/페이지를 한 줄 추가한다
   (제목과 파일명만 맞으면 됨 — 순서는 배열 순서를 따른다).
4. 그게 전부입니다. 빌드 스크립트나 변환 과정이 없습니다.

## 로컬에서 미리 보기

브라우저가 `file://`로 열면 `fetch()`가 막혀서 md가 안 보일 수 있습니다. 아래처럼 로컬 서버를
하나 띄워서 확인하세요 (이 폴더 안에서 실행):

```bash
# 파이썬이 있다면
python3 -m http.server 8000
# 이후 브라우저에서 http://localhost:8000 접속
```

## GitHub Pages로 배포하기

1. 이 폴더(`05 최종 교안 배포`) 전체를 새 GitHub 저장소로 만든다.
   ```bash
   cd "05 최종 교안 배포"
   git init
   git add .
   git commit -m "클로드 코워크 업무자동화 강의 웹교안 최초 배포"
   git branch -M main
   git remote add origin https://github.com/<계정명>/<저장소명>.git
   git push -u origin main
   ```
2. GitHub 저장소 페이지에서 **Settings → Pages** 로 이동한다.
3. **Source**를 `Deploy from a branch`로, **Branch**를 `main` / `/(root)`로 지정하고 저장한다.
4. 몇 분 후 `https://<계정명>.github.io/<저장소명>/` 주소로 사이트가 열린다.

이후 강의 내용을 고치고 싶으면 `content/` 안의 md 파일만 수정해서 다시 `git add` → `git commit` →
`git push` 하면 됩니다. 별도 빌드 과정이 없어서 그대로 반영됩니다.

## 참고

- 마크다운 렌더링은 [marked.js](https://marked.js.org/)를 사용합니다. CDN이 아니라
  `assets/js/marked.min.js`에 파일 자체를 함께 배포하므로, 외부 네트워크가 막힌 사내망이나
  오프라인 환경에서도 그대로 동작합니다.
- 현재 20개 페이지 안에는 이미지가 없어서 `assets/images/`는 비어 있습니다. 나중에 md에
  `![설명](../../assets/images/파일명.png)` 형식으로 이미지를 추가하면 됩니다.
