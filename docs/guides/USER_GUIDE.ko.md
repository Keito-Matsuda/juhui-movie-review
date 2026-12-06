# 나의 영화 일기 시작하기

1. GitHub 계정을 만들고 GitHub Desktop에 로그인하세요. 템플릿 저장소에서 **Use this template**을 눌러 내 저장소를 만든 뒤 Mac에 복제하세요.
2. 폴더를 **Codex 데스크톱 앱** 또는 **Claude Desktop의 Code 모드**에서 로컬로 여세요. “영화 일기를 처음 설정하고 미리보기를 보여 줘”라고 요청하고 안내받은 주소를 여세요. 로그인, 설치, macOS 권한 창은 내용을 확인하고 직접 진행하세요.
3. “사이트 이름을 바꿔 줘”, “배경을 베이지로 바꿔 줘”, “이 글을 소개에 넣어 줘”라고 말할 수 있습니다. Claude Code에 스킬이 표시되면 `/setup`이나 `/preview`도 사용할 수 있어요. [Codex 안내](https://learn.chatgpt.com/docs/app) · [Claude Code 안내](https://code.claude.com/docs/en/desktop)

## 리뷰 관리

영화 제목과 감상을 입력하고 초안으로 저장해 달라고 하세요. 수정하거나 삭제할 때는 대상과 원하는 변경을 말하세요. 삭제하기 전에 대상과 복구 방법을 확인하세요. 이미지는 첨부하거나 Finder에서 `workspace/temporary/`에 저장한 뒤 파일 이름을 알려 주세요. 원하는 언어로 번역하거나 미리 볼 수 있게 해 달라고 요청하세요.

## Notion 리뷰 가져오기

앱에서 공식 Notion MCP에 연결하고 직접 로그인하세요. 대상 링크를 알려 주고 먼저 5개만 가져오도록 요청하세요. 초안을 확인한 뒤 나머지를 진행하세요. 연결이 어렵다면 **Markdown & CSV**로 내보낸 ZIP 또는 폴더를 `workspace/imports/`에 넣으세요. [가져오기 안내](../NOTION_IMPORT.md)

## 공개와 복구

GitHub 내 저장소의 **Settings → Pages**에서 **GitHub Actions**를 선택하세요. 공개할 파일과 저장소를 보여 달라고 한 뒤 확인하고 승인하세요. 완료되면 공개 주소에서 확인하세요. 업데이트도 같은 방법으로 할 수 있습니다. 오류가 나면 화면이나 오류 문구를 보여 주세요. 필요한 경우 특정 변경만 되돌려 달라고 요청하세요. Mac을 바꾸기 전에 `workspace/`를 백업하세요. [배포 안내](../DEPLOYMENT.md) · [작업과 복구](../OPERATIONS.md)
