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
  .win:not(.front) .bar { background: linear-gradient(#c3c9d6, #8f99ad 45%, #717c94 50%, #8791a8); }
  .rolled > :not(.bar):not(.keep) { display: none; } [hidden] { display: none !important; }
  .bar button + button { margin-left: 3px; } .bar button:hover { background: linear-gradient(#b3bfdb, #5d6da0); }
  .bar button { width: 17px; height: 16px; padding: 0; line-height: 12px; border: 1px solid #28324c; border-radius: 3px; color: #fff; background: linear-gradient(#8e9cbb, #44527a); }
  .menu { display: flex; background: linear-gradient(#fdfdfd, #d9d8d8); border-bottom: 1px solid #9a9a9a; }
  img { image-rendering: pixelated; vertical-align: middle; flex: none; } .ico { width: 14px; height: 14px; object-fit: contain; }
  .face { width: 24px; height: 24px; object-fit: contain; border: 1px solid #7f8bab; border-radius: 2px; background: #3b4256; }
  .face.r1 { border-color: #888; } .face.r2 { border-color: #2f9e3a; } .face.r3 { border-color: #2d6fe0; } .face.r4 { border-color: #9a3fd6; } .face.r5 { border-color: #d9a400; }
  .main { padding: 8px 8px 4px; } .label { margin: 0 0 6px; color: #44527a; font-weight: bold; }
  .tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; } .big.first { grid-column: 1 / -1; } .side { display: grid; grid-template-columns: repeat(4, 1fr); gap: 6px; margin-top: 6px; } .side .btn { justify-content: center; }
  .big { display: flex; align-items: center; gap: 10px; height: 46px; padding: 0 12px; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #6c7690; border-radius: 4px; text-align: left; }
  .big .ico { width: 24px; height: 24px; } .big b { display: block; font-size: 13px; font-weight: bold; } .big small { color: #555; } .big:hover, .btn:hover:not(:disabled):not(.stop):not(.go) { border-color: #44527a; background: linear-gradient(#fff, #c6d0e8); }
  .btn.go { color: #fff; font-weight: bold; background: linear-gradient(#7cc069, #2f7d20); border-color: #1d5212; text-shadow: 0 1px 1px #0008; } .btn.go:disabled { color: #dfeeda; opacity: .6; } .btn.go:hover:not(:disabled) { background: linear-gradient(#8fd37b, #37902a); }
  .btn.wide { flex: 1; justify-content: center; height: 32px; font-size: 13px; } .big:active, .btn:active:not(:disabled) { box-shadow: inset 0 1px 3px #0007; }
  .run { min-height: 112px; } .run .hero b { display: block; font-size: 14px; font-weight: bold; } .run .hero .ico { width: 28px; height: 28px; } .run p { margin: 0 0 4px; line-height: 1.4; } .run .hero p { margin: 0; } .run .left { font-weight: bold; } .run .sum { margin: 6px 0; }
  .stick { position: sticky; bottom: -8px; margin: 0 -8px -8px; padding: 8px; background: #ece9e4; border-top: 1px solid #c5c1b8; }
  .chips { display: flex; flex-wrap: wrap; gap: 5px; margin-bottom: 9px; } .chip { display: inline-flex; align-items: center; gap: 4px; padding: 4px 8px; background: #f7f6f3; border: 1px solid #98a0b5; border-radius: 12px; cursor: pointer; } .chip:has(input:checked) { background: linear-gradient(#e4f5de, #c3e6b8); border-color: #2c7a1c; } .chip input { margin: 0; } .chips.no .chip:has(input:checked), .switch.ban:has(input:checked) { background: linear-gradient(#fdeceb, #f3c9c5); border-color: #a5342a; } .switches + .end, .switches + .btn { margin-top: 8px; } .pickteam { display: flex; gap: 6px; padding: 4px 6px; } .switch.ban { cursor: pointer; } .switch.ban input { width: 16px; height: 16px; margin: 0; } .switch em.ban { display: block; color: #a5342a; }
  .more { margin-bottom: 4px; border-top: 1px solid #c5c1b8; } .more summary { padding: 6px 0; color: #44527a; cursor: pointer; font-weight: bold; } .more .row span { flex: 1; } .more .btn { margin: 2px 4px 6px 0; }
  .nears { display: grid; grid-template-columns: repeat(4, 1fr); gap: 5px; margin-bottom: 8px; } .nears .near { flex-direction: column; gap: 3px; padding: 5px 2px; background: #f7f6f3; border: 1px solid #98a0b5; border-radius: 4px; text-align: center; } .nears .near.on { background: linear-gradient(#e4f5de, #c3e6b8); border-color: #2c7a1c; } .nears .face { width: 32px; height: 32px; }
  .pickable { cursor: pointer; } .pickable:hover { background: #dfe5f2; } .pickable:has(input:checked) { background: #dff2d8; } .pickable input { flex: none; margin: 0; } .step .acts { flex: none; display: flex; flex-direction: column; gap: 4px; } .step .acts .btn { justify-content: center; }
  .tabs.wrap { display: grid; grid-template-columns: repeat(3, 1fr); } .tabs.wrap button { justify-content: center; }
  .switches { width: 380px; background: #fff; border: 1px solid #7f8bab; } .switch { display: flex; align-items: center; gap: 8px; padding: 7px 8px; border-bottom: 1px solid #e4e1da; } .switch:last-child { border: 0; } .switch > div { flex: 1; } .switch b { display: block; font-weight: bold; } .switch span { color: #555; line-height: 1.35; } .switch > .ico { width: 18px; height: 18px; } .switch > i { width: 26px; }
  .icon { display: inline-flex; align-items: center; justify-content: center; width: 26px; height: 22px; padding: 0; border: 1px solid #98a0b5; border-radius: 3px; background: linear-gradient(#fff, #d4d2cd); }
  .toggle { position: relative; width: 36px; height: 20px; flex: none; padding: 0; border: 1px solid #7f8bab; border-radius: 10px; background: #c9c6be; } .toggle::after { content: ''; position: absolute; top: 1px; left: 1px; width: 16px; height: 16px; border-radius: 50%; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #6c7690; } .toggle[aria-checked=true] { background: linear-gradient(#7cc069, #2f7d20); border-color: #1d5212; } .toggle[aria-checked=true]::after { left: 17px; }
  .gauges { display: flex; gap: 12px; padding: 4px 7px; border-top: 1px solid #fff; background: #e2dfd9; } .gauges span:last-child { min-width: 0; overflow: hidden; text-overflow: ellipsis; } .gauges > span:last-child { margin-left: auto; } .gauges span { display: inline-flex; align-items: center; gap: 3px; white-space: nowrap; } .gauges .bad { color: #b01005; font-weight: bold; }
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
  .strip div { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; } .led { width: 9px; height: 9px; flex: none; border: 1px solid #555; border-radius: 50%; background: radial-gradient(circle at 35% 30%, #ddd, #888); } .led.lit { border-color: #1d5212; background: radial-gradient(circle at 35% 30%, #d6ffc9, #35a51f); } .on { color: #060; font-weight: bold; } .off { color: #666; }
  .btn { display: inline-flex; align-items: center; gap: 5px; padding: 4px 10px; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #6c7690; border-radius: 3px; }
  .btn:disabled { color: #999; } .stop { color: #fff; font-weight: bold; background: linear-gradient(#e06a5c, #9d1c10); border-color: #570c05; }
  .btn:disabled img { opacity: .4; } .body { max-height: calc(100vh - 34px); overflow: auto; padding: 8px; max-width: 470px; } .body p { margin: 0 0 7px; line-height: 1.4; max-width: 400px; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-bottom: 5px; }
  input { width: 64px; padding: 2px 4px; background: #fff; color: #000; border: 1px solid #7f8bab; } input.text { width: 150px; }
  input[aria-invalid=true] { background: #fcc; }
  .list { width: 300px; height: 130px; overflow: auto; padding: 4px; margin-bottom: 7px; background: #fff; border: 1px solid #7f8bab; line-height: 1.45; }
  .log { width: 100%; height: 96px; margin: 0; border-width: 1px 0; user-select: text; } .log time { color: #6f7788; } .log { background: #000; color: #c0c0c0; } .log .good { color: #5cf25c; } .log .bad { color: #ff6b5c; } .log .warn { color: #f7d74a; }
  .teams { width: 100%; min-width: 340px; height: 210px; user-select: text; } .teams .head { font-weight: bold; margin-top: 5px; } .teams .unit { padding-left: 14px; }
  .near { display: flex; align-items: center; gap: 6px; width: 100%; padding: 2px 4px; border: 0; background: none; color: #000; text-align: left; } .near.on { color: #060; font-weight: bold; } .near:hover { background: #dfe5f2; }
  select.pick { max-width: 250px; }
  select { padding: 2px; background: #fff; color: #000; border: 1px solid #7f8bab; }
  .dot { width: 10px; height: 10px; flex: none; border: 1px solid #666; border-radius: 50%; background: #c9c6be; } .dot.good { background: #4caf3a; } .dot.bad { background: #d23a2a; } .step .need { color: #8a1c10; } .grow { flex: 1; align-self: center; }
  .here { padding: 5px 7px; background: #f7f6f3; border: 1px solid #c5c1b8; border-radius: 3px; font-weight: bold; } .body p.here { max-width: none; } .btn + .tested { margin-top: 7px; } .path { width: auto; height: auto; max-height: 170px; }
  .path { margin-bottom: 7px; line-height: 1.5; } .path div { font-weight: normal; } .near-list { height: 110px; }
  .cards { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; margin-bottom: 7px; }
  .card { display: grid; grid-template-columns: 20px 1fr; align-items: center; gap: 2px 6px; padding: 7px 8px; background: #f7f6f3; border: 1px solid #98a0b5; border-radius: 4px; cursor: pointer; }
  .card input { position: absolute; opacity: 0; width: 1px; } .card b { font-size: 12px; font-weight: bold; } .card span { grid-column: 2; color: #555; } .card .ico { width: 18px; height: 18px; }
  .card:hover { border-color: #44527a; } .card:has(input:checked) { background: linear-gradient(#e4f5de, #c3e6b8); border-color: #2c7a1c; box-shadow: inset 0 0 0 1px #2c7a1c; } .card:has(input:focus-visible) { outline: 1px dotted #000; }
  .genes { width: 400px; margin-bottom: 7px; background: #fff; border: 1px solid #7f8bab; }
  .gene { display: grid; grid-template-columns: 18px 84px 1fr 22px 28px 60px; align-items: center; gap: 5px; width: 100%; padding: 5px 7px; border: 0; border-bottom: 1px solid #e4e1da; background: none; color: #000; text-align: left; }
  .gene:last-child { border: 0; } .gene:hover:not(:disabled) { background: #dfe5f2; } .gene b { font-size: 13px; font-weight: bold; text-align: right; } .gene .meter { margin: 0; }
  .gene[aria-pressed=true] { background: #fff3c4; } .gene[aria-pressed=true]:hover:not(:disabled) { background: #ffe99a; } .gene em { white-space: nowrap; color: #7a5a00; font-style: normal; font-weight: bold; }
  .up { color: #1d7a10; font-weight: bold; } .down { color: #b01005; font-weight: bold; }
  .dice { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; margin-bottom: 7px; width: 400px; } .dice button { padding: 4px 2px; color: #000; background: linear-gradient(#fff, #d4d2cd); border: 1px solid #98a0b5; border-radius: 3px; line-height: 1.35; } .dice b { display: block; font-weight: bold; } .dice button:disabled { opacity: .5; }
  .dice [aria-pressed=true] { background: linear-gradient(#e4f5de, #c3e6b8); border-color: #2c7a1c; box-shadow: inset 0 0 0 1px #2c7a1c; }
  .result { width: 400px; margin-bottom: 7px; padding: 6px 8px; background: #f7f6f3; border: 1px solid #c5c1b8; border-radius: 3px; font-size: 12px; } .result.good { background: #e4f5de; border-color: #2c7a1c; } .result.bad { background: #fbe3df; border-color: #b01005; }
  .list.rolls { width: 400px; height: 74px; }
  .end { display: flex; justify-content: flex-end; gap: 6px; }
  button:focus-visible, input:focus-visible { outline: 1px dotted #000; outline-offset: -3px; }
  .list .row { position: sticky; top: -4px; margin: -4px -4px 4px; padding: 5px; background: #e2dfd9; } .list .row .head { font-weight: bold; }
  @media (max-width: 640px) {
    * { font-size: 13px; }
    .win { left: 0 !important; width: 100% !important; min-width: 0; border-width: 1px 0; border-radius: 0; box-shadow: 0 0 8px 2px #0008; }
    .win:not(:has(.strip)) { top: 0 !important; }
    .bar { height: 40px; border-radius: 0; } .bar b { font-size: 15px; } .bar button { width: 40px; height: 32px; font-size: 18px; } .bar button + button { margin-left: 6px; }
    .menu > button { flex: 1; padding: 10px 4px; } .drop { min-width: 230px; max-height: 80vh; overflow: auto; } .drop button { padding: 10px 8px 10px 4px; }
    .big { height: 58px; padding: 0 8px; } .big b { font-size: 15px; } .big small { font-size: 12px; } .side { grid-template-columns: 1fr 1fr; } .switches { width: 100%; } .toggle { width: 50px; height: 28px; border-radius: 14px; } .toggle::after { width: 24px; height: 24px; } .toggle[aria-checked=true]::after { left: 23px; } .icon { width: 40px; height: 34px; } .chip { padding: 8px 10px; border-radius: 18px; } .btn.wide { height: 46px; font-size: 16px; } .more summary { padding: 11px 0; }
    .btn { min-height: 38px; padding: 6px 12px; } .stop { min-width: 84px; justify-content: center; } .strip div { white-space: normal; max-height: 34px; }
    .gauges { flex-wrap: wrap; gap: 4px 12px; } .log { height: 130px; font-size: 12px; } .log div, .log time { font-size: 12px; }
    .body { max-width: none; max-height: calc(100vh - 42px); max-height: calc(100dvh - 42px); } .body p { max-width: none; }
    .list, .list.wide, .list.steps, .list.rolls, .genes, .dice, .result, .opts section { width: 100%; } .teams { min-width: 0; }
    .list:not(.log):not(.rolls) { height: auto; max-height: 52vh; min-height: 90px; } .line { padding: 3px 0; }
    input, select, input.text { min-height: 36px; font-size: 16px; } input { width: 84px; } input[type=checkbox] { width: 22px; min-height: 22px; height: 22px; } select, select.pick { max-width: 100%; }
    .tabs { flex-wrap: wrap; } .tabs button { flex: 1; justify-content: center; padding: 9px 6px; }
    .opts { flex-direction: column; min-height: 0; max-height: calc(100vh - 100px); max-height: calc(100dvh - 100px); overflow: auto; } .opts nav { flex: none; flex-flow: row wrap; border: 0; border-bottom: 1px solid #b5b1a9; } .opts nav button { padding: 9px 8px; }
    .end, .foot { flex-wrap: wrap; } .cards { grid-template-columns: 1fr; } .gene { grid-template-columns: 18px 74px 1fr 20px 20px 64px; gap: 4px; padding: 9px 5px; }
    .step { flex-wrap: wrap; } .step > div { flex: 1 0 70%; } .step .btn { margin-left: auto; } .sum { grid-template-columns: 1fr 1fr; }
    .bars div { grid-template-columns: 62px 1fr; } .bars div > span:last-child { grid-column: 1 / -1; } .row { flex-wrap: wrap; } .opts .row { flex-wrap: nowrap; } .near { padding: 8px 4px; }
  }`;
