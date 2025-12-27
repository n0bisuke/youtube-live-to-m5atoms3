#include <M5AtomS3.h>
#include <M5Unified.h>
#include <vector>

struct ChatMsg {
    uint16_t icon[1600]; // 40x40 = 1600 pixels
    String name;
    String text;
};

std::vector<ChatMsg> history;
const int MAX_HISTORY = 2; // 2つに絞る

void drawUI() {
    M5.Lcd.fillScreen(BLACK);
    int y = 4;
    for (const auto& chat : history) {
        // 吹き出し背景（高さを58pxに拡大）
        M5.Lcd.fillRoundRect(2, y, 124, 58, 8, M5.Lcd.color565(50, 50, 50));
        M5.Lcd.drawRoundRect(2, y, 124, 58, 8, WHITE);

        // カラーアイコン描画 (40x40)
        M5.Lcd.pushImage(6, y + 9, 40, 40, chat.icon);

        // 名前（少し大きく表示）
        M5.Lcd.setTextColor(YELLOW);
        M5.Lcd.setCursor(50, y + 6);
        M5.Lcd.printf("%.8s", chat.name.c_str());

        // 本文（フォントサイズアップ）
        M5.Lcd.setTextColor(WHITE);
        M5.Lcd.setCursor(50, y + 24);
        
        // メッセージが長い場合は2行に分けるか省略
        String msg = chat.text;
        if(msg.length() > 14) msg = msg.substring(0, 12) + "..";
        M5.Lcd.print(msg);

        y += 62; // 次のチャットへ
    }
}

void setup() {
    auto cfg = M5.config();
    M5.begin(cfg);
    
    // データ量が増えるのでバッファを8KBに拡張
    Serial.begin(115200);
    Serial.setRxBufferSize(8192); 
    
    M5.Lcd.setRotation(1);
    M5.Lcd.setFont(&fonts::efontJA_12); // フォントを10→12にサイズアップ
    M5.Lcd.fillScreen(BLACK);
    M5.Lcd.println("Large UI Ready");
}

void loop() {
    if (Serial.available() > 0) {
        // 画像データが約6400文字届くのでしっかり読み切る
        String raw = Serial.readStringUntil('\n');
        int p1 = raw.indexOf('|');
        int p2 = raw.lastIndexOf('|');

        if (p1 > 0 && p2 > p1) {
            ChatMsg msg;
            String hex = raw.substring(0, p1);
            // 40x40パース
            for (int i = 0; i < 1600; i++) {
                msg.icon[i] = (uint16_t)strtol(hex.substring(i*4, i*4+4).c_str(), NULL, 16);
            }
            msg.name = raw.substring(p1 + 1, p2);
            msg.text = raw.substring(p2 + 1);

            history.push_back(msg);
            if (history.size() > MAX_HISTORY) history.erase(history.begin());
            drawUI();
        }
    }
}