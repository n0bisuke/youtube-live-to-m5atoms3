import { LiveChat } from "youtube-chat";
import { SerialPort } from 'serialport';

// --- 設定 ---
// 1. ブラウザで開ける「配信中」のIDを入れてください
const VIDEO_ID = "_JOMjRiTs28";
// 2. 先ほど ls で確認した正しいパス
const SERIAL_PORT = "/dev/tty.usbmodem101"; 
const BAUD_RATE = 115200;

// シリアルポートの初期化
const port = new SerialPort({
    path: SERIAL_PORT,
    baudRate: BAUD_RATE,
}, (err) => {
    if (err) {
        console.error('--- シリアルポートエラー ---');
        console.error('AtomS3が開けません。接続を確認してください:', err.message);
        process.exit(1);
    }
});

const liveChat = new LiveChat({ liveId: VIDEO_ID });

// チャットを受信した時の処理
liveChat.on("chat", (chatItem) => {
    const message = chatItem.message.map(m => m.text).join("");
    const author = chatItem.author.name;
    
    // AtomS3に送る文字列
    const sendText = `[${author}]: ${message}\n`;

    console.log(`Sending: ${sendText.trim()}`);
    
    port.write(sendText, (err) => {
        if (err) console.error('送信エラー:', err.message);
    });
});

liveChat.on("error", (err) => {
    if (err.message.includes("Live Stream was not found")) {
        console.error('--- YouTubeエラー ---');
        console.error(`ID [${VIDEO_ID}] のライブが見つかりません。`);
        console.error('配信中のURLの v=xxxx の部分が正しいか確認してください。');
    } else {
        console.error("YouTube Chat Error:", err);
    }
});

console.log(`🚀 監視開始`);
console.log(`Port: ${SERIAL_PORT}`);
console.log(`Video ID: ${VIDEO_ID}`);
liveChat.start();