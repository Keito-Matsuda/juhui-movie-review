# はじめての映画日記

Macで映画日記を開き、最初のレビューを自分のGitHubアカウントで公開するまでの手順です。インストールやファイルの操作はAIに頼めます。

## 1. 自分の映画日記を開く

1. 自分のGitHubアカウントでサインインします。映画日記がすでに自分のリポジトリに入っていれば、そちらを使います。テンプレートを受け取った場合は **Use this template → Create a new repository** を押し、**Owner** で自分のアカウントを選びます。中身を確認してから公開したい場合は、最初は **Private** を選べます。テンプレートのボタンが見当たらなければ、渡してくれた人に設定を有効にしてもらうか、自分用のリポジトリのURLを聞いてください。 [GitHubのテンプレートガイド](https://docs.github.com/en/repositories/creating-and-managing-repositories/creating-a-repository-from-a-template)
2. 自分のリポジトリで **Code → Open with GitHub Desktop** を選びます。GitHub Desktopに同じアカウントでサインインし、Macで保存する場所を選んで **Clone** を押します。 [GitHub Desktopのガイド](https://docs.github.com/en/desktop/adding-and-cloning-repositories/cloning-and-forking-repositories-from-github-desktop)
3. **Codexデスクトップアプリ** または **Claude DesktopのCodeモード** で、複製したフォルダをローカルプロジェクトとして開きます。サインインやmacOSの権限を確認する画面は、内容を読んで自分で操作します。 [Codexのガイド](https://learn.chatgpt.com/docs/app) · [Claude Codeのガイド](https://code.claude.com/docs/en/desktop)
4. チャットで「映画日記をセットアップして。このフォルダが私のGitHubリポジトリにつながっているか確認して、プレビューを開いて」と頼みます。AIが必要なツールとフォルダを確認します。案内されたURLを開きます。`127.0.0.1` で始まるURLは、自分のMacで見るプレビューです。

## 2. 最初のレビューを書く

1. 「タイタニックのレビュー見本を日本語で非公開プレビューして」と頼むと、ポスター、星評価、本文がどう表示されるか確認できます。サイトの上部で表示言語を切り替えられます。
2. 「レビューを書きたい」と頼み、映画のタイトル、感想、星評価（0〜5、0.5刻み）を伝えます。AIがチャットに出した本文を読み、よければ承認します。その後、非公開プレビューでポスター、本文、翻訳を確認します。評価は空欄にもできます。
3. 公式ポスターは映画ごとに原語タイトル入りの1枚を全言語で使います。新しい画像を使う場合は、出典のURLを伝えるか、ファイルを添付します。添付をAIが読み込めない場合は、複製したフォルダの `workspace/temporary/` に保存してファイル名を伝えます。 [画像のガイド](../IMAGE_MANAGEMENT.md)

## 3. 自分のURLで公開する

1. 「このレビューの公開を準備して、公開するファイルとGitHubリポジトリのURLを見せて」と頼みます。本文、翻訳、画像とリポジトリの所有者を確認します。GitHub FreeでPagesを使う場合、リポジトリを **Public** にする必要があり、ソースファイルもGitHubで閲覧できます。 [GitHub Pagesのガイド](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site)
2. 自分のリポジトリで **Settings → Pages** を開き、**Source** を **GitHub Actions** に設定します。公開する内容と送信先を確認したら、GitHubに送ってよいとAIに伝えます。
3. GitHubの **Actions** で公開の結果とURLを確認します。初回の処理が始まらない場合は **Deploy movie diary to GitHub Pages → Run workflow** で `main` を選んで実行できます。公開URLを開いて、レビューが表示されることを確認します。 [公開手順](../DEPLOYMENT.md)

## 次にできること

- 「サイト名を変えて」「サンプルレビューをサイトで非表示にして」と頼めます。同梱のサンプルレビュー5件は練習に使えます。
- Notionから移す場合は、使っているアプリで公式Notion MCPにサインインし、対象のリンクを伝えます。まず5件を下書きとして取り込み、内容を確認します。接続できない場合は **Markdown & CSV** で書き出したZIPかフォルダを `workspace/imports/` に保存します。 [Notion移行ガイド](../NOTION_IMPORT.md)
- エラーが出たら文面をAIに伝えます。編集・削除を頼むときは映画名を指定し、削除前に対象と戻し方を確認します。Macを替える前に、下書きや元画像が入った `workspace/` を別にバックアップしてください。 [操作と復元](../OPERATIONS.md)
