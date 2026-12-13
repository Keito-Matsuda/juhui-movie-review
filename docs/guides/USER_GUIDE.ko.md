# 나의 영화 일기 시작하기

Mac에서 영화 일기를 열고, 첫 리뷰를 작성해 내 GitHub 계정으로 공개하는 순서입니다. 설치와 파일 작업은 AI에게 부탁할 수 있어요.

## 1. 내 영화 일기 열기

1. 내 GitHub 계정으로 로그인하세요. 영화 일기가 이미 내 계정의 저장소에 있다면 그 저장소를 사용하세요. 템플릿을 받았다면 **Use this template → Create a new repository**를 누르고 **Owner**에 내 계정을 선택하세요. 파일을 확인한 뒤 공개하려면 먼저 **Private**으로 만들 수 있습니다. 템플릿 버튼이 보이지 않으면 전달한 사람에게 설정을 켜 달라고 하거나 내 저장소의 주소를 요청하세요. [GitHub 템플릿 안내](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template)
2. 내 저장소에서 **Code → Open with GitHub Desktop**을 누르세요. GitHub Desktop에서 같은 계정으로 로그인한 뒤, Mac에 폴더를 저장할 위치를 고르고 **Clone**을 누르세요. [GitHub Desktop 안내](https://docs.github.com/en/desktop/adding-and-cloning-repositories/cloning-and-forking-repositories-from-github-desktop)
3. **Codex 데스크톱 앱** 또는 **Claude Desktop의 Code 모드**에서 방금 만든 폴더를 로컬 프로젝트로 여세요. 계정 로그인과 macOS 권한 확인은 화면의 내용을 읽고 직접 진행하세요. [Codex 안내](https://learn.chatgpt.com/docs/app) · [Claude Code 안내](https://code.claude.com/docs/en/desktop)
4. 채팅에 “영화 일기를 처음 설정해 줘. 이 폴더가 내 GitHub 저장소에 연결되어 있는지 확인하고, 미리보기를 열어 줘”라고 입력하세요. AI가 필요한 도구와 폴더를 확인합니다. 안내받은 주소로 열어 보세요. `127.0.0.1`로 시작하는 주소는 내 Mac에서 보는 미리보기입니다.

## 2. 첫 리뷰 작성하기

1. “타이타닉 리뷰 예시를 한국어 비공개 미리보기로 보여 줘”라고 말하면 포스터, 별점, 본문이 어떻게 보이는지 확인할 수 있어요. 사이트 상단에서 표시 언어를 바꿀 수 있습니다.
2. “리뷰를 쓰고 싶어”라고 말하고 영화 제목, 감상, 별점(0~5점, 0.5점 단위)을 알려 주세요. AI가 채팅에 보여 준 본문을 읽고 승인하세요. 그다음 비공개 미리보기에서 포스터, 글, 번역을 확인하세요. 별점은 비워도 됩니다.
3. 포스터는 영화마다 원어 제목이 들어간 공식 포스터 한 장을 모든 언어에서 함께 씁니다. 새 이미지의 출처 링크를 알려 주거나 파일을 첨부하세요. AI가 파일을 읽지 못하면 복제한 폴더 안의 `workspace/temporary/`에 저장하고 파일 이름을 알려 주세요. [이미지 관리](../IMAGE_MANAGEMENT.md)

## 3. 내 주소로 공개하기

1. AI에게 “이 리뷰를 공개할 준비를 해 줘. 공개될 파일과 GitHub 저장소 주소를 보여 줘”라고 요청하세요. 본문, 번역, 이미지와 저장소의 소유자를 확인하세요. GitHub Free에서 Pages를 쓰려면 저장소를 **Public**으로 설정해야 하며, GitHub에서 소스 파일도 볼 수 있습니다. [GitHub Pages 안내](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. 내 GitHub 저장소의 **Settings → Pages**에서 **Source**를 **GitHub Actions**로 설정하세요. 공개할 내용과 주소를 확인한 뒤 AI에게 GitHub에 올려도 된다고 말하세요.
3. GitHub의 **Actions**에서 배포 결과와 공개 주소를 확인하세요. 처음에 배포가 시작되지 않으면 **Deploy movie diary to GitHub Pages → Run workflow**에서 `main`을 선택해 실행할 수 있습니다. 공개 주소를 열어 새 리뷰가 보이는지 확인하세요. [배포 안내](../DEPLOYMENT.md)

## 다음에 할 수 있는 일

- “사이트 이름을 바꿔 줘”나 “샘플 리뷰를 사이트에서 숨겨 줘”라고 요청할 수 있어요. 함께 제공된 다섯 편의 샘플 리뷰는 연습에 쓸 수 있습니다.
- Notion에서 가져올 때는 앱에서 공식 Notion MCP에 로그인하고 대상 링크를 알려 주세요. 처음에는 5개만 가져와 확인해 보세요. 연결이 어렵다면 **Markdown & CSV**로 내보낸 ZIP이나 폴더를 `workspace/imports/`에 넣으세요. [가져오기 안내](../NOTION_IMPORT.md)
- 오류가 나면 오류 문구를 AI에게 보여 주세요. 수정이나 삭제는 영화 제목을 지정하고, 삭제 전에 대상과 복구 방법을 확인하세요. Mac을 바꾸기 전에 초안과 원본 이미지가 든 `workspace/`를 따로 백업하세요. [작업과 복구](../OPERATIONS.md)
