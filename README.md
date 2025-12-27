# atoms3-youtube-chat

YouTube Live のチャットをリアルタイムで取得し、USBシリアル経由で **M5Stack AtomS3** の画面に「吹き出し風」に表示するツールです。

Node.js v25 の最新機能を利用し、外部の環境変数ライブラリ（dotenv）なしで動作します。

## 特徴

* **APIキー不要**: `youtube-chat` ライブラリにより、スクレイピングベースでチャットを取得します。
* **カラーアイコン対応**: `jimp` (v1.x) でアイコンを 40x40 にリサイズし、AtomS3 上にフルカラーで表示します。
* **視認性の高いUI**: 最新の2件に絞り、アイコンと文字を大きく表示するレイアウトを採用。
* **最新のNode.js構成**: `node --env-file` フラグを使用し、クリーンな環境で動作します。

## 必要なもの

* **ハードウェア**:
* M5Stack AtomS3
* USB Type-C ケーブル


* **ソフトウェア**:
* Node.js v20.6.0 以上 (v25.2.1 推奨)
* PlatformIO (VSCode 拡張)



## セットアップ

### 1. AtomS3 (ファームウェア)

1. VSCode でプロジェクトを開きます。
2. `src/main.cpp` をビルドし、AtomS3 に書き込み（Upload）ます。
* ※シリアルバッファを拡張しているため、画像データも安定して受信可能です。



### 2. Node.js (サーバー)

1. `server` ディレクトリに移動します。

```bash
cd server
npm install

```

2. 設定ファイルを作成します。

```bash
cp .env.example .env

```

3. `.env` を開き、自身の環境に合わせて `VIDEO_ID` と `SERIAL_PORT` を編集します。
* ポートの確認方法 (Mac): `ls /dev/tty.usb*`



## 使い方

AtomS3 を PC に接続した状態で、以下のコマンドを実行します。

```bash
# Node.js標準の環境変数読み込み機能を使用
node --env-file=.env sendPlusImage.mjs

```

## プロジェクト構成

* `src/main.cpp`: AtomS3 側の受信・描画ロジック。
* `server/sendPlusImage.mjs`: YouTube チャット取得・画像処理・シリアル送信ロジック。
* `.env`: ローカル環境設定（Git 管理外）。
* `.env.example`: 環境設定のテンプレート。

## 注意事項

* YouTube の仕様変更により `youtube-chat` ライブラリが動作しなくなる場合があります。その際は `npm update` を試してください。
* シリアル通信中に VSCode のシリアルモニタを開くと、Node.js 側からポートが開けなくなるため、モニタは閉じてから実行してください。

