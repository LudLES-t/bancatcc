import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { resolve, dirname } from 'node:path';
import ts from 'typescript';

const file = resolve(dirname(fileURLToPath(import.meta.url)), '../src/utils/domain.ts');
const output = ts.transpileModule(readFileSync(file, 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext }
}).outputText;
const { conflitoSala, calcularResultado } = await import(`data:text/javascript;base64,${Buffer.from(output).toString('base64')}`);

const base = { id: 1, tccId: 1, salaId: 1, dataHoraInicio: '2026-12-12T10:00:00', duracaoMinutos: 90, status: 'CONFIRMADA' };

test('RF11 - detecta sobreposição na mesma sala', () => {
  assert.equal(conflitoSala({ salaId: 1, dataHoraInicio: '2026-12-12T11:00:00', duracaoMinutos: 60 }, [base]), true);
  assert.equal(conflitoSala({ salaId: 1, dataHoraInicio: '2026-12-12T11:30:00', duracaoMinutos: 60 }, [base]), false);
  assert.equal(conflitoSala({ salaId: 2, dataHoraInicio: '2026-12-12T11:00:00', duracaoMinutos: 60 }, [base]), false);
  assert.equal(conflitoSala({ salaId: null, dataHoraInicio: '2026-12-12T11:00:00', duracaoMinutos: 60 }, [base]), false);
});

test('RF11 - ignora banca cancelada e própria banca ao reagendar', () => {
  assert.equal(conflitoSala({ salaId: 1, dataHoraInicio: '2026-12-12T11:00:00', duracaoMinutos: 60 }, [{ ...base, status: 'CANCELADA' }]), false);
  assert.equal(conflitoSala({ salaId: 1, dataHoraInicio: '2026-12-12T11:00:00', duracaoMinutos: 60 }, [base], 1), false);
});

const membros = [
  { id: 11, papel: 'PRESIDENTE' },
  { id: 12, papel: 'AVALIADOR' },
  { id: 13, papel: 'AVALIADOR' },
  { id: 14, papel: 'SUPLENTE' }
];
const avaliacao = (id, nota, exigeCorrecoes = false) => ({ membroBancaId: id, nota, exigeCorrecoes });

test('RF14 - aguarda todos os titulares e desconsidera suplente', () => {
  assert.equal(calcularResultado(membros, [avaliacao(11, 10), avaliacao(12, 8)]), null);
  assert.deepEqual(calcularResultado(membros, [avaliacao(11, 8), avaliacao(12, 8), avaliacao(13, 8), avaliacao(14, 0)]), { nota: 8, resultado: 'APROVADO' });
});

test('RF14 - reprovação abaixo de 6 e aprovação com ressalvas', () => {
  assert.deepEqual(calcularResultado(membros, [avaliacao(11, 5), avaliacao(12, 5), avaliacao(13, 5)]), { nota: 5, resultado: 'REPROVADO' });
  assert.deepEqual(calcularResultado(membros, [avaliacao(11, 6), avaliacao(12, 6, true), avaliacao(13, 6)]), { nota: 6, resultado: 'APROVADO_COM_RESSALVAS' });
});
