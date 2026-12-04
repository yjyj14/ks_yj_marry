# 8BIT LOVE QUEST — 신관선 ♥ 이예지

두 사람의 실제 에피소드를 플레이하는 3분짜리 모바일 청첩장 미니게임입니다.

## 실행

`index.html`을 더블클릭해 `file://`로 열면 Supabase 요청이 브라우저에서 차단될 수 있습니다. 같은 폴더에서 정적 서버를 실행하세요.

```bash
python3 -m http.server 8000
```

그 다음 `http://localhost:8000`에 접속하세요.

실제 하객에게 배포할 때는 GitHub Pages, Vercel 등 정적 호스팅에 올리면 됩니다. GitHub에 올리는 것 자체가 업로드 기능의 필수 조건은 아니지만, `file://`로 직접 여는 방식은 Supabase 업로드용으로 사용할 수 없습니다.

## 플레이

- PC: `←` `→` 이동, `SPACE` 또는 `↑` 점프
- 모바일: 화면 하단 `◀` `▶` `ACTION`
- 각 챕터의 추억 아이템을 전부 모은 뒤 상대 캐릭터에게 접근하면 다음 에피소드로 진행됩니다.

## 구성

1. 오스테리아세콘디 — 소개팅으로 처음 만난 날
2. 예지 생일 — 소주 3잔을 마시고 잠든 관선
3. 쓰레기처럼 살아보자! — 금요일 연차·낮술·낮잠 데이트
4. GAME CLEAR — 2027.05.22 14:50 스타시티 웨딩홀

배경, 캐릭터 걷기 포즈 시트, 아이템 시트, 타이틀·클리어 아트는 Higgsfield에서 생성해 연결했습니다. 신부 캐릭터에는 모든 걷기 포즈에서 보이는 금색 B.zero1 스타일 체인·링 펜던트를 추가했습니다.

## 사진 기능

GAME CLEAR 화면의 `행복 들춰보기`와 `행복 전달하기`에서 사진 팝업을 사용할 수 있습니다.

- Supabase 설정 전: 현재 브라우저에서만 사진을 미리 볼 수 있습니다.
- Supabase 설정 후: `supabase-schema.sql`을 SQL Editor에서 실행하고 `supabase-config.js`에 Project URL과 `Publishable key`를 입력하면 하객 간 사진 공유가 활성화됩니다.
- `행복 들춰보기`: 신랑·신부의 웨딩사진 갤러리
- `행복 전달하기`: 하객이 원하는 폴더명을 입력하고 결혼식 사진 업로드
- 사진은 격자로 표시되고, 누르면 크게 볼 수 있습니다.

### 웨딩사진 갤러리 관리

`행복 들춰보기`에는 업로드 버튼이나 로그인 기능이 없습니다. 신관선·예지의 사진은 Supabase Storage에서 직접 관리합니다.

1. `supabase-schema.sql`을 SQL Editor에서 실행합니다.
2. Storage의 `wedding-photos` 버킷 안에 `gallery` 폴더를 만듭니다.
3. 신관선·예지의 사진을 `gallery` 폴더에 직접 업로드합니다. Supabase Storage가 한글 파일명을 거부할 수 있으므로 `wedding-01.jpg`, `gwanseon-02.png`처럼 영문·숫자·하이픈 파일명으로 올려주세요.
4. 청첩장 게임의 `행복 들춰보기`를 열면 해당 폴더의 사진이 자동으로 격자 갤러리에 표시됩니다.

`Project Settings → API`의 `Publishable key`(화면에 `sb_publishable_...`로 표시됨)를 복사해 `supabase-config.js`에 넣습니다.

```js
window.SUPABASE_CONFIG = {
  url: 'https://plxkgabeoxdzqksezhfo.supabase.co',
  publishableKey: 'sb_publishable_여기에_전체_값_붙여넣기',
};
```

`Secret key`(`sb_secret_...`)는 절대 브라우저 코드에 넣지 않습니다. SQL Editor에서 스키마를 다시 실행했을 때 `Success. No rows returned`가 표시되어도 정상입니다.

GitHub Pages처럼 공개된 사이트에서 익명 업로드를 허용할 경우 스팸 방지나 업로드 제한을 추가하는 것을 권장합니다.

### 테스트 사진 전체 초기화

Storage의 `guest` 폴더를 비운 뒤에도 DB 기록은 남을 수 있습니다. 테스트 기록까지 모두 지우려면 Supabase SQL Editor에서 아래 문장을 한 번 실행합니다.

```sql
delete from public.shared_photos where mode = 'guest';
```

이 작업은 하객 사진 기록을 모두 삭제하므로 실제 운영 사진이 있을 때는 실행하지 않습니다.

### GitHub에 올리고 청첩장 주소 만들기

압축파일 자체를 GitHub Pages에 올리는 것이 아니라, 압축을 푼 폴더 안의 파일과 `assets` 폴더를 저장소에 올립니다.

1. GitHub 저장소의 첫 화면에서 `Add file` → `Upload files`를 선택합니다.
2. `index.html`, `styles.css`, `game.js`, `supabase-config.js`, `supabase-schema.sql`, `README.md`와 `assets` 폴더를 함께 끌어다 놓습니다.
3. 아래쪽의 `Commit changes`를 눌러 저장합니다.
4. 저장소의 `Settings` → `Pages`로 이동합니다.
5. `Deploy from a branch`를 선택하고 Branch는 `main`, Folder는 `/ (root)`로 지정한 뒤 `Save`를 누릅니다.
6. 잠시 후 표시되는 GitHub Pages 주소를 하객에게 공유합니다.

`index.html`은 저장소 최상위에 있어야 하고, `assets` 폴더도 같은 위치에 있어야 합니다.
