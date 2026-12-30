// Aparência.
export const CSS = `
  :host { all: initial; }
  * { box-sizing: border-box; font: 11px Tahoma, Verdana, 'DejaVu Sans', sans-serif; }
  .win { position: fixed; z-index: 99990; min-width: 240px; background: #ece9e4; color: #000; border: 1px solid #1d2536;
    border-radius: 5px 5px 0 0; box-shadow: 0 0 0 2px #5d6b8a, 2px 3px 8px 2px #0008; }
  .bar { display: flex; align-items: center; height: 24px; padding: 0 5px; cursor: move; user-select: none; touch-action: none;
    border-radius: 4px 4px 0 0; color: #fff; background: linear-gradient(#a9b5cd, #64749a 45%, #3c4a6c 50%, #56678f); }
  .bar b { flex: 1; font-size: 13px; font-weight: bold; text-shadow: 1px 1px 1px #000; padding-left: 5px; }
  .bar i { width: 9px; height: 9px; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #fff, #8292b6 45%, #26304a); }
  .bar button { width: 17px; height: 16px; padding: 0; line-height: 12px; border: 1px solid #28324c; border-radius: 3px; color: #fff; background: linear-gradient(#8e9cbb, #44527a); }
  .menu { display: flex; background: linear-gradient(#fdfdfd, #d9d8d8); border-bottom: 1px solid #9a9a9a; }
  img { image-rendering: pixelated; vertical-align: middle; flex: none; } .ico { width: 14px; height: 14px; object-fit: contain; }
  .face { width: 24px; height: 24px; object-fit: contain; border: 1px solid #7f8bab; border-radius: 2px; background: #3b4256; }
  .face.r1 { border-color: #888; } .face.r2 { border-color: #2f9e3a; } .face.r3 { border-color: #2d6fe0; } .face.r4 { border-color: #9a3fd6; } .face.r5 { border-color: #d9a400; }
  .tools { display: flex; align-items: center; gap: 2px; padding: 3px 5px; border-bottom: 1px solid #b5b1a9; background: #e2dfd9; }
  .tools hr { width: 1px; height: 18px; margin: 0 3px; border: 0; background: #a5a199; }
  .tool { position: relative; display: flex; align-items: center; justify-content: center; width: 26px; height: 24px; padding: 0; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #98a0b5; border-radius: 3px; }
  .tool:hover { border-color: #44527a; background: linear-gradient(#fff, #c6d0e8); } .tool .ico { width: 16px; height: 16px; }
  .tool[aria-pressed=true] { background: linear-gradient(#bfe8b4, #7fc46d); border-color: #2c7a1c; box-shadow: inset 0 1px 3px #0005; }
  .gauges { display: flex; gap: 10px; padding: 4px 7px 0; } .gauges span { display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; } .gauges .bad { color: #b01005; font-weight: bold; }
  .opts { display: flex; min-height: 210px; } .opts nav { display: flex; flex-direction: column; padding: 4px; background: #fff; border-right: 1px solid #b5b1a9; }
  .opts nav button { display: flex; align-items: center; gap: 6px; padding: 5px 10px 5px 6px; border: 0; border-radius: 3px; background: none; color: #000; text-align: left; white-space: nowrap; }
  .opts nav button:hover { background: #dfe5f2; } .opts nav [aria-selected=true], .tabs [aria-selected=true] { background: linear-gradient(#8d9bbb, #54648c); color: #fff; }
  .opts section { width: 300px; padding: 10px; } .opts section[hidden] { display: none; } .opts section > b { display: flex; align-items: center; gap: 6px; margin-bottom: 8px; font-size: 12px; font-weight: bold; }
  .opts .row span { flex: 1; line-height: 1.3; } input[type=checkbox] { width: auto; }
  .foot { display: flex; justify-content: flex-end; gap: 6px; padding: 7px 8px; border-top: 1px solid #b5b1a9; }
  .tabs { display: flex; gap: 3px; margin-bottom: 7px; } .tabs button { display: flex; align-items: center; gap: 5px; padding: 4px 9px; border: 1px solid #98a0b5; border-radius: 3px; background: linear-gradient(#fff, #d4d2cd); color: #000; }
  .sum { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin-bottom: 7px; } .sum div { padding: 4px; text-align: center; background: #f7f6f3; border: 1px solid #c5c1b8; border-radius: 3px; } .sum b { display: block; font-size: 13px; font-weight: bold; }
  table { width: 100%; border-collapse: collapse; } th { position: sticky; top: -4px; padding: 3px 4px; font-weight: bold; text-align: right; background: #e2dfd9; } td { padding: 2px 4px; text-align: right; border-bottom: 1px solid #eee; } th:first-child, td:first-child { text-align: left; }
  .list.wide { width: 420px; height: 190px; } .hero { display: flex; align-items: center; gap: 8px; margin-bottom: 7px; } .hero .face { width: 40px; height: 40px; } .hero p { margin: 0; }
  .meter { height: 7px; margin: 3px 0; background: #c9c6be; border: 1px solid #7f8bab; } .meter i { display: block; height: 100%; background: linear-gradient(#8ad07a, #3f9130); }
  .list.steps { width: 430px; height: 330px; } .step { display: flex; align-items: center; gap: 8px; padding: 6px 4px; border-bottom: 1px solid #ddd; } .step > div { flex: 1; } .step b { font-weight: bold; } .step p { margin: 2px 0 0; color: #444; line-height: 1.35; } .step > .ico { width: 18px; height: 18px; } .step .btn { flex: none; }
  .line { display: flex; align-items: center; gap: 6px; } .bars div { display: grid; grid-template-columns: 62px 1fr 150px; align-items: center; gap: 6px; }
  .menu > button { border: 0; background: none; padding: 4px 7px; color: #000; }
  .menu > button::first-letter { text-decoration: underline; }
  .menu > button.open, .menu > button:hover, .drop button:hover:not(:disabled), .drop button:focus-visible { background: linear-gradient(#8d9bbb, #54648c); color: #fff; outline: 0; }
  .drop { position: fixed; z-index: 99995; min-width: 170px; padding: 2px; background: #fff; border: 1px solid #555; box-shadow: 2px 2px 4px #0006; }
  .drop button { display: flex; width: 100%; border: 0; background: none; padding: 4px 8px 4px 4px; text-align: left; color: #000; white-space: nowrap; }
  .drop button span:first-child { width: 20px; text-align: center; } .drop button[aria-checked=true] span:first-child { background: #bfe8b4; border-radius: 3px; } .drop button span:nth-child(2) { flex: 1; padding-right: 14px; }
  .drop button:disabled { color: #999; } .drop hr { border: 0; border-top: 1px solid #ccc; margin: 3px 2px 3px 22px; }
  .strip { display: flex; align-items: center; gap: 6px; padding: 4px 6px; }
  .strip div { flex: 1; } .on { color: #060; font-weight: bold; } .off { color: #666; }
  .btn { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #6c7690; border-radius: 3px; }
  .btn:disabled { color: #999; } .stop { color: #fff; font-weight: bold; background: linear-gradient(#e06a5c, #9d1c10); border-color: #570c05; }
  .btn:disabled img { opacity: .4; } .body { max-height: calc(100vh - 34px); overflow: auto; padding: 8px; max-width: 470px; } .body p { margin: 0 0 7px; line-height: 1.4; max-width: 400px; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 5px; }
  input { width: 64px; padding: 2px 4px; background: #fff; color: #000; border: 1px solid #7f8bab; } input.text { width: 150px; }
  input[aria-invalid=true] { background: #fcc; }
  .list { width: 300px; height: 130px; overflow: auto; padding: 4px; margin-bottom: 7px; background: #fff; border: 1px solid #7f8bab; line-height: 1.45; }
  .log { width: 100%; background: #000; color: #c0c0c0; } .log .good { color: #5cf25c; } .log .bad { color: #ff6b5c; } .log .warn { color: #f7d74a; }
  .teams { width: 100%; min-width: 340px; height: 210px; user-select: text; } .teams .head { font-weight: bold; margin-top: 5px; } .teams .unit { padding-left: 14px; }
  .near { display: flex; align-items: center; gap: 6px; width: 100%; padding: 2px 4px; border: 0; background: none; color: #000; text-align: left; } .near.on { color: #060; font-weight: bold; } .near:hover { background: #dfe5f2; }
  select.pick { max-width: 250px; }
  select { padding: 2px; background: #fff; color: #000; border: 1px solid #7f8bab; }
  .end { display: flex; justify-content: flex-end; gap: 6px; }
  button:focus-visible, input:focus-visible { outline: 1px dotted #000; outline-offset: -3px; }`;
