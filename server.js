// 必要なパッケージを読み込む
const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const dotenv = require('dotenv');
const cors = require('cors');

// .envファイルから環境変数を読み込む
dotenv.config();

// Expressアプリを初期化
const app = express();
const port = 3000;

// CORSとJSONのミドルウェアを設定
app.use(cors()); // これで、このWebページからのアクセスが許可される
app.use(express.json()); // 送られてきたJSONデータを読めるようにする
app.use(express.static('public')); // publicフォルダ内のファイルを配信する

// Gemini AIを初期化
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// '/chat' というURLへのリクエストを処理する
app.post('/chat', async (req, res) => {
  try {
    // ユーザーからのメッセージを取得
    const userMessage = req.body.message;
    if (!userMessage) {
      return res.status(400).json({ error: 'メッセージが空です' });
    }

    // Geminiモデルを取得して、AIにメッセージを送信
    const model = genAI.getGenerativeModel({ model: 'gemini-1.0-pro' });
    const result = await model.generateContent(userMessage);
    const response = await result.response;
    const aiReply = response.text();

    // AIの返事をWebページに送り返す
    res.json({ reply: aiReply });

  } catch (error) {
    console.error('エラー:', error);
    res.status(500).json({ error: 'AIとの通信中にエラーが発生しました。' });
  }
});

// サーバーを起動
app.listen(port, () => {
  console.log(`サーバーが http://localhost:${port} で起動しました`);
});
