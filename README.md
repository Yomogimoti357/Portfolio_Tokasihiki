# Tokashiki's Portfolio

[Hoda's Portfolio](https://hodalab.com/portfolio/) の **デザインの再現を優先**したページです。
作成範囲はトップ、About this site、About meまでです。

## 表示

`index.html` をブラウザーで開いてください。フォント・画像はローカルに配置しているため、外部サービスへの接続なしで表示できます。

Node.js でローカル配信する場合：

```sh
npm run dev
```

http://localhost:3000 を開きます。終了は Ctrl+C です。
以前のプレビューサーバーが起動している場合は、一度終了して再起動してください。

## 再現した要素

- ミント色の全画面トップ、中央配置の見出しとサブタイトル。
- 300×200pxの白いコントローラー、RGBボタンと8通りの色変更。
- Capriolaフォント、64pxのナビゲーション、参考ページと同じ幅のコンテナー。
- About this siteの中央見出しと4行の文章、画面の高さを使った余白。
- About meの中央見出し、150pxの猫の画像、紹介文、Blog/GitHub/Qiitaの3行。
- 独自の装飾、追加情報、フッターは削除。ナビゲーションは今回の範囲の3項目のみ。

名前・文章・プロフィールリンクは `content.js` にまとめています。すべて仮の内容です。
構文確認は `npm run check` で実行します。

参照元・素材・フォントの出典は [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) に記載しています。
