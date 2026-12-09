# 오류고 프로그래밍부 팀 프로젝트 작품전

학교 저장소 `oryu2027/oryu` 안의 `programming` 폴더에 올려 GitHub Pages로 여는 한 페이지짜리 작품전입니다.

- 주소: https://oryu2027.github.io/oryu/programming/

## 올리는 방법

저장소 맨 위(루트)에는 학교 안내 브로셔의 `index.html`과 `README.md`가 있어서, 이 폴더의 파일을 루트에 올리면 브로셔를 덮어씁니다. 반드시 `programming` 폴더째 올리세요.

1. 저장소 첫 화면에서 [Add file] → [Upload files]를 누릅니다.
2. `programming` 폴더를 통째로 끌어다 놓고 [Commit changes]를 누릅니다.
3. 저장소 첫 화면에 `programming` 폴더가 생기고, 그 안에 `index.html`이 바로 있으면 맞게 올라간 것입니다. 1~2분 뒤 위 주소로 열립니다.

고친 파일은 저장소에서 `programming` 폴더(이미지는 `programming/img`)로 들어가 [Add file] → [Upload files]로 같은 이름의 파일을 올리면 덮어쓰기됩니다. 폴더 이름을 바꾸면 주소도 바뀝니다.

## 파일 구성

- `index.html` : 작품전 페이지. 팀 정보는 파일 안의 `TEAMS` 목록만 고치면 됩니다.
- `img/` : 팀별 대표 이미지(16:10)
- `works/team1/` : 1팀 「편식하면 잡아간다」 웹 버전(Godot 4.7.2에서 Web으로 내보냄)
  - `index-engine.zip` : 게임 엔진(index.wasm, 39MB)을 깃허브 웹 업로드 한도(25MB) 때문에 zip으로 묶은 파일. 페이지가 브라우저에서 풀어 씁니다.
  - `index.zip` : 게임 데이터
  - 원본 프로젝트와 다른 점: 웹에서 한글이 깨지지 않도록 한글 글꼴을 넣었고, 엔딩 뒤 프로젝트에 없는 장면(`game_clear_screen.tscn`) 대신 시작 화면으로 돌아가게 했습니다.
- `works/team2-infection.html` : 2팀 「감염병 시뮬레이션」(학생 원본에 아래 검색 제외 설정 한 줄만 추가)
- `works/team3-factory.html` : 3팀 「3D 자동화 공장」 웹 버전(`AutomationFactory.html`에 아래 검색 제외 설정 한 줄만 추가). PC 전용이고, 진행 상황은 저장되지 않습니다. 게임 메뉴의 '게임 종료'를 누르면 실행 창이 닫힙니다.

좋아요와 댓글은 지금 각자의 브라우저에만 저장됩니다(미리보기 모드).

## 검색 엔진 제외

네 HTML 페이지(`index.html`, `works/team1/index.html`, `works/team2-infection.html`, `works/team3-factory.html`)의 `<head>`에 다음 줄이 들어 있습니다.

```html
<meta name="robots" content="noindex, nofollow">
```

구글·네이버 같은 검색 엔진 결과에 이 사이트가 뜨지 않게 하는 설정입니다. 비공개로 만드는 것은 아니어서 링크를 아는 사람은 누구나 볼 수 있습니다. 검색에 노출하고 싶어지면 네 파일에서 이 줄을 지우면 됩니다.

※ `robots.txt`는 `계정.github.io/저장소이름/` 같은 프로젝트 주소에서는 검색 엔진이 읽지 않으므로 쓰지 않았습니다.

## 크리스마스 장식

12월에는 페이지가 크리스마스 모습(초록 띠, 꼬마전구 줄, 내리는 눈, 눈 쌓인 모니터, '메리 크리스마스!' 인사)으로 바뀌고, 1월이 되면 저절로 원래 모습으로 돌아갑니다. 날짜는 보는 사람 기기의 날짜를 따릅니다.

`index.html` 위쪽 `<script>`의 `SEASON` 값을 바꾸면 됩니다.

- `'auto'` : 12월에만 장식(기본)
- `'xmas'` : 날짜와 상관없이 항상 장식
- `'off'` : 장식 끄기

눈은 머리 그림이 화면에 보일 때만 움직이고, 작품 실행 창이 열려 있으면 멈춥니다. 기기에서 '동작 줄이기'를 켠 사람에게는 멈춘 눈으로 보입니다.
