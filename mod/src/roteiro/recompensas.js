// Recompensas prontas para pegar: nível, concha diária, quests e Natal. Nenhuma custa nada.
import { Halt } from '../nucleo/erros.js';
import { act } from '../historico/batalhas.js';
import { player } from '../nucleo/jogo.js';
import { log } from '../nucleo/registro.js';
import { api } from '../nucleo/servidor.js';
import { gains, quests, receive, setQuest } from './conta.js';
import { finishTask, newTask, taskState } from './caca.js';

// Conta do jogo: um nível de jogador a cada 400 de experiência.
export const playerLevel = () => Math.floor((player()?.exp || 0) / 400) + 1;

// Quests de Natal que dão para conferir pelo estado: [nome no servidor, marca, texto, pronta?]
const XMAS = [
  ['xmasQuestB', 'gotB', 'O Grynch Clan (+10 vagas no bestiário)', (x) => x.kills >= 2500],
  ['xmasQuestD', 'gotD', 'Cashback do Ruprecht', (x) => x.tokensSpent >= 25000],
  ['xmasQuestI', 'gotI', 'Regicida', (x) => x.defeatedReigns?.count >= 10]
];

async function level(mine) {
  const reply = await api('account.redeemPlayerLevelReward', undefined, mine);
  if (reply.nextLastLevelReward == null) throw new Halt('Resposta inesperada. Recarregue o jogo.');
  receive(reply, (next) => ({ ...next, lastLevelReward: reply.nextLastLevelReward, nextLevelReward: reply.nextLevelReward }));
  return reply;
}

async function seashell(mine) {
  const reply = await api('quest.seashell', undefined, mine);
  if (!reply.nextState) throw new Halt('Resposta inesperada. Recarregue o jogo.');
  receive(reply, (next) => {
    const task = reply.taskState ?? (reply.marksDiff && next.questLog.task ? { ...next.questLog.task, points: next.questLog.task.points + reply.marksDiff } : next.questLog.task);
    return { ...next, questLog: { ...next.questLog, seashell: reply.nextState, task } };
  });
  return reply;
}

async function story(name, mine) {
  const reply = await api('quest.' + name, undefined, mine);
  if (!reply.nextState) throw new Halt('Resposta inesperada. Recarregue o jogo.');
  receive(reply, setQuest(name, reply.nextState));
  return reply;
}

// Só quem tem o passe VIP de Natal pode sacar estes (o servidor recusa os outros).
async function bank(mine) {
  const amount = quests().xmas.tokensBank;
  await api('quest.xmasCashoutBank', amount, mine, { vazio: true });
  receive({}, (next) => setQuest('xmas', { ...next.questLog.xmas, tokens: next.questLog.xmas.tokens + amount, tokensBank: Math.max(0, next.questLog.xmas.tokensBank - amount) })(next));
}

async function xmasQuest(call, flag, mine) {
  const reply = await api('quest.' + call, undefined, mine);
  receive(reply, (next) => ({
    ...setQuest('xmas', { ...next.questLog.xmas, [flag]: true, tokens: next.questLog.xmas.tokens + (Number(reply.xmasTokensDiff) || 0) })(next),
    monsterContainerTierGold: (next.monsterContainerTierGold || 0) + (Number(reply.monsterContainerTierGoldDiff) || 0)
  }));
  return reply;
}

// Recompensa -> quando tentar de novo. Acontece se ela já foi pega em outro aparelho e esta página ainda não sabe.
const refused = new Map();

// O que já pode ser pego agora.
export function readyRewards() {
  const p = player();
  const q = quests();
  const list = [];
  const levels = playerLevel() - p.lastLevelReward;
  if (levels > 0) list.push({ name: 'Recompensa de nível' + (levels > 1 ? ' (' + levels + ')' : ''), icon: 'yes', run: level });
  if (q.seashell && q.seashell.readyAt <= Date.now()) list.push({ name: 'Concha diária (sequência de ' + q.seashell.streak + ')', icon: 'yes', run: seashell });
  if (q.tutorial?.ready && q.tutorial.step > 7) list.push({ name: 'Quest principal concluída', icon: 'quest', run: (mine) => story('tutorial', mine) });
  if (q.cards?.ready) list.push({ name: 'Quest de cartas concluída', icon: 'quest', run: (mine) => story('cards', mine) });
  if (q.xmas?.pass && q.xmas.tokensBank > 0) list.push({ name: q.xmas.tokensBank + ' tokens de Natal das invasões', icon: 'xmas-token', run: bank });
  if (q.xmas) for (const [call, flag, name, ready] of XMAS) if (!q.xmas[flag] && ready(q.xmas)) list.push({ name: 'Natal: ' + name, icon: 'quest', run: (mine) => xmasQuest(call, flag, mine) });
  const task = taskState();
  if (task?.done) list.push({ name: 'Task de caça: ' + task.name, icon: 'quest', run: finishTask });
  if (task?.canStart) list.push({ name: 'Pegar nova task de caça', icon: 'quest', run: newTask });
  return list.filter((r) => !(Date.now() < refused.get(r.name)));
}

export async function claimAll(mine) {
  // Entregar uma task libera a próxima, então a lista é refeita até acabar.
  for (let i = 0; i < 30; i++) {
    const [next] = readyRewards();
    if (!next) return;
    try {
      const got = gains((await next.run(mine)) || {});
      act('recompensa', 'Pegou: ' + next.name + (got ? ' (' + got + ')' : '') + '.');
    } catch (error) {
      if (!error.recusado) throw error;
      refused.set(next.name, Date.now() + 3600000);
      log(next.name + ': o jogo não liberou. ' + error.message, 'warn');
    }
  }
}
