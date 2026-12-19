// 手机 <-> 电脑 中继桥：把任一客户端发来的 JSON 消息转发给所有其他客户端。
// 用法：node ws_bridge.js   （监听 8090）
// 电脑端开  index.html            手机端开  stick.html
// 两端会自动连 ws://<本机IP>:8090，无需手输参数。
const { WebSocketServer } = require('ws');

const PORT = 8090;
const wss = new WebSocketServer({ port: PORT, host: '0.0.0.0' });
const clients = new Set();

wss.on('connection', (ws) => {
  clients.add(ws);
  console.log('[桥] 客户端接入，当前在线', clients.size);
  ws.on('message', (data) => {
    // 组播给所有其他客户端（发送者自己不再收到）
    for (const c of clients) {
      if (c !== ws && c.readyState === 1) {
        try { c.send(data.toString()); } catch (e) { /* 忽略断连 */ }
      }
    }
  });
  ws.on('close', () => { clients.delete(ws); console.log('[桥] 客户端断开，剩余', clients.size); });
  ws.on('error', () => { clients.delete(ws); });
});

console.log('==================================================');
console.log('  空战中继桥已启动:  ws://0.0.0.0:' + PORT);
console.log('  电脑端开 index.html  ·  手机端开 stick.html');
console.log('  两端会自动连此桥，消息实时互转。');
console.log('==================================================');
