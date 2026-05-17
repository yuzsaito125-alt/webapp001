"""
server.py — Flask で静的ファイルを配信
ローカル: python server.py → http://localhost:5000
Render:   自動的に PORT 環境変数を使用
"""

from flask import Flask, send_from_directory, send_file
import os

app = Flask(__name__, static_folder='.')

@app.route('/')
def index():
    return send_from_directory('.', 'index.html')

@app.route('/<path:filename>')
def static_files(filename):
    return send_from_directory('.', filename)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    debug = os.environ.get('RENDER') is None  # Render上ではdebug=False
    print(f'\n🚀  http://localhost:{port}\n')
    app.run(host='0.0.0.0', port=port, debug=debug)
