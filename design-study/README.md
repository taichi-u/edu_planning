# デザイン比較

本番の外観を変える前の比較用。保存・連携・認証の本番コードとは分離している。実際の個人計画を含まない仮データを使用する。

## 黒基調の参考画面

[shadcn/ui Dashboard 01の複製](shadcn-dashboard/README.md)。公式ブロックのダーク版を独立して起動できる。配置・寸法と操作を照合した。[画面](shadcn-dashboard/preview-dark.png)

## SF外観の比較

[週の作業記録](sf-week.html) をブラウザーで開き、上部でA「軌道管制卓」とB「観測記録紙」を切り替える。Aは暗い盤面で累計点と作業記録を先に読み、Bは明るい紙面で節目と作業記録を並べて読む。どちらも同じ4件の仮データを使用し、日別の累計は 3 → 5 → 5 → 10 → 18 → 18 → 18 pt。作業行を開くと完了内容を確認できる。

[Aの画面](../docs/design/previews/sf-orbit-week.png) ／ [Bの画面](../docs/design/previews/sf-folio-week.png)

## 実験ノート案（2026-11-25）

本人の「デザインをAIっぽくしたくない」「角ばっているのも、角が丸いのもAIっぽい」との指摘を受けて、[振り返り画面の比較](notebook-week.html)を作成した。上部で明色・暗色を切り替える。仮データは`sf-week.js`と同じ4件。

- 英語の小見出し（WEEKLY RECORD、01 ─ SPRINTなど）、番号、枠の角の飾り、巨大な数字、ライムの強調色をやめた。
- 色はプロジェクトの識別だけに使う。操作色は青1色。
- 枠で囲んだカードやボタンを並べない。操作は文字と下線、区切りは罫線で示し、角丸か直角かが目立たないようにした。
- 累計の折れ線を、日別の積み上げ（1ブロック＝1ポイント、プロジェクト色）と当日・累計の数表に置き換えた。
- 暗色は青緑ではなく無彩色の背景。

[明色](../docs/design/previews/notebook-week-light.png) ／ [暗色](../docs/design/previews/notebook-week-dark.png) ／ [スマホ](../docs/design/previews/notebook-week-mobile.png)

比較用の画面であり、本番には未反映。

## 案1の修正版

本人の「配色・機能・形状がまだAIっぽい」との指摘を受けて、[修正版](http://127.0.0.1:4317/revised.html?lang=ja&view=week)を作成した。`revised.html`・`revised.css`・`revised.mjs`が対応する。初稿を上書きせず、同じ仮データで比較できるようにしている。

- 作業、状態、締切、見積もり、時間軸を一つの表に統合。
- 本人の希望を反映し、プロジェクト別の6色を期間・節目・目印に使う。締切は塗りつぶしの菱形、目標日は白抜きの菱形とし、色以外でも区別する。色は`revised-colors.mjs`で管理する。
- 期間切り替えは下線、プロジェクトは行で選択。操作しないメニューや追加ボタンは置かない。
- プロジェクト絞り込み、検索、記録、完了を実装。スマホではプロジェクト選択と直近の一覧を表示する。
- 記録・完了の保存先は比較用のブラウザ領域。GitHub・Site・Trello・Calendarへは反映しない。画面にも外部更新を行っていないことを示す。
- 日英のUIを切り替えても、入力した作業記録は原文を保持する。

この修正版はFigmaに未反映。上限で停止したFigmaの8画面は初稿。修正版の外観は引き続き確認中で、本番への統合は未実施。

```sh
node design-study/serve.mjs
```

- 比較一覧: http://127.0.0.1:4317/compare.html
- 個別画面: http://127.0.0.1:4317/
- 公開サンプルの再現: http://127.0.0.1:4317/studies/
- 状態: 通常、予定なし、取得失敗、同日の締切集中。
- 表示: 今週・3か月・博士全体。3案×日英で18画面。
- 言語選択はこのプレビューのブラウザに保持する。URL指定を優先する。

作業行を選ぶと作業記録を入力できる。保存先はタブ内の仮の記録で、再読み込み後も同じタブで確認できる。Site・GitHub・Trello・Calendarへ送信しない。新規作業のボタンは配置比較のみで無効。ナビゲーションの全機能を作った製品版ではない。

画面の構造は`scene.mjs`、配色・書体・用語は`themes.mjs`、表示状態のデータは`model.mjs`。同じ画面構造をHTMLとFigmaの要素生成に使う。Figmaには呼び出し上限による未作成画面がある（[進捗](figma/README.md)）。選定後にFigmaの採用仕様と実装を揃える。

## 面談用の図

- [Canva：日付補正版](https://www.canva.com/d/u3LldXiY09wL3bK)
- [日英2ページのPDF](../output/pdf/research-plan-comparison.pdf)
- 元の配置計算: `meeting-figure.py`

自動生成した最初のCanva案には誤字と時間軸のずれがあり、採用していない。修正版はPDFの図形と文字を取り込んだもの。2ページのプレビューと文字の抽出結果を確認した。Canvaのグループ分割・文字幅は元PDFと一致するとは保証しない。UI仕様はCanvaで管理しない。

PDF生成にはPythonの`reportlab`、`fonttools`と、既存の`@fontsource/ibm-plex-sans-jp`を使う。WOFFからTrueType形式を展開して埋め込む。書体の許諾表示は`output/pdf/FONT-LICENSE.txt`。

## 再現練習と利用条件

`studies/manifest.json`に対象サンプル、取得日、Git blob ID、差分を保存。`studies/sources/`にはMITの許諾表示と取得したソースを保存している。3例とも部分的なHTML再構成であり、公式のReact実装や製品画面全体を複製したものではない。寸法表はソースの指定値とこのブラウザの計算値の比較。公式画面のスクリーンショットとの差分率ではない。

ソースはGit blob IDの確認のため元のバイト列を保持する。`smart-preset.ts.txt`の元コードにある1行の末尾空白は変更せず、このファイルだけ`.gitattributes`で空白検査の対象外にしている。独自コードの空白検査は継続する。

## 検証

```sh
node --test design-study/study.test.mjs
```

期間と日付の計算、空の状態、同じ仮データによる比較、未入力と0、本文のコントラストを確認する。ブラウザでの検証結果と残る事項は[検証記録](../docs/design/verification-2026-10.md)に記録する。
