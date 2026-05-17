# Render.com へのデプロイ手順

## 前提
- GitHubアカウント
- Render.comアカウント（無料）

---

## ステップ1：GitHubにリポジトリを作る

1. https://github.com/new を開く
2. Repository name: `nyanko-toy`（任意）
3. Public を選択 → **Create repository**
4. 表示されたコマンドをターミナルで実行：

```bash
cd "C:\Users\yz_sa\OneDrive\Desktop\desktop仕事\@kiro\webapp001"
git init
git add .
git commit -m "initial commit"
git branch -M main
git remote add origin https://github.com/あなたのユーザー名/nyanko-toy.git
git push -u origin main
```

---

## ステップ2：Render.com でデプロイ

1. https://render.com にログイン
2. **New +** → **Web Service**
3. GitHubリポジトリを選択（`nyanko-toy`）
4. 以下を設定：

| 項目 | 値 |
|------|-----|
| Name | nyanko-toy |
| Runtime | Python 3 |
| Build Command | `pip install -r requirements.txt` |
| Start Command | `gunicorn server:app` |
| Instance Type | Free |

5. **Create Web Service** をクリック
6. 数分後に `https://nyanko-toy.onrender.com` のようなURLが発行される

---

## ステップ3：QRコードで確認

アプリを開いて右上の **📱 QR** ボタンを押すと、
そのURLのQRコードが表示されます。

---

## 更新方法

コードを変更したら：
```bash
git add .
git commit -m "update"
git push
```
Renderが自動的に再デプロイします（約1〜2分）。

---

## 注意事項

- **AR機能**はHTTPS必須（Renderは自動でHTTPS）
- **音声**はユーザー操作後（STARTボタン押下後）に有効化
- iOSのSafariはWebXR非対応のため、カメラ映像フォールバックを使用
- AndroidのChromeはWebXR（immersive-ar）対応
