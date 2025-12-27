import { LiveChat } from "youtube-chat";
import { SerialPort } from 'serialport';
import { Jimp } from 'jimp';

// Node.js v20.6.0+ の標準機能 --env-file で読み込んだ値を使用
// 未設定時のデフォルト値を || で指定しておく
const VIDEO_ID = process.env.VIDEO_ID; 
const SERIAL_PORT = process.env.SERIAL_PORT; 

const port = new SerialPort({ path: SERIAL_PORT, baudRate: 115200 });
const liveChat = new LiveChat({ liveId: VIDEO_ID });

liveChat.on("chat", async (chatItem) => {
    const author = chatItem.author.name;
    const message = chatItem.message.map(m => m.text).join("");
    const thumbnailUrl = chatItem.author.thumbnail.url;

    try {
        const res = await fetch(thumbnailUrl);
        const buffer = await res.arrayBuffer();
        const image = await Jimp.read(Buffer.from(buffer));
        
        // 40x40にリサイズ
        image.resize({ w: 40, h: 40 });

        let hexImage = "";
        for (let y = 0; y < 40; y++) {
            for (let x = 0; x < 40; x++) {
                const color = image.getPixelColor(x, y); 
                const r = (color >> 24) & 0xff;
                const g = (color >> 16) & 0xff;
                const b = (color >> 8)  & 0xff;
                const rgb565 = ((r & 0xf8) << 8) | ((g & 0xfc) << 3) | (b >> 3);
                hexImage += rgb565.toString(16).padStart(4, '0');
            }
        }

        const sendData = `${hexImage}|${author}|${message}\n`;
        port.write(sendData);
        console.log(`[Sent] ${author}: ${message}`);

    } catch (err) {
        console.error("Error:", err.message);
    }
});

liveChat.start();
console.log(`YouTube監視中: ${VIDEO_ID}`);