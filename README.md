# ASMS 2.0 — Associação Secreta de Magic das Sextas

App de gestão e estatísticas do nosso mesão de Magic Commander, publicado no GitHub Pages.
É **um único arquivo** (`index.html`, JavaScript puro, sem build) mais um arquivo de dados (`data/backup.json`).

```
index.html          o app inteiro (interface + motor de regras)
data/backup.json    o último backup publicado: é o que todo mundo vê
robots.txt          pede aos buscadores que não indexem
scripts/            validador do backup (usado também pelo GitHub Actions)
```

## Como funciona

| Quem | O que vê | Onde ficam os dados |
|---|---|---|
| **Visitante** (padrão) | Todas as telas de consulta, filtros, gráficos, exportação de imagem, Elo e simulador. **Nada pode ser editado.** | Lidos de `data/backup.json`. Nada é gravado no navegador. |
| **Editor** (administrador) | Tudo, inclusive lançar partidas e a aba Administração. | `localStorage` do **próprio navegador**. |

Uma faixa no topo de cada tela mostra **"Dados publicados em dd/mm/aaaa às hh:mm"** (a data de exportação do backup).
Se você publicar dados novos com a página aberta, o visitante vê **"Há dados novos. Atualizar"** em até 1 minuto (e também ao voltar para a aba).
A tela nunca recarrega sozinha.

> O modo editor é uma **conveniência, não segurança**. Quem digitar `#editor` vê as telas de edição, mas só no próprio navegador: nada chega ao site publicado. A segurança é só você ter permissão de commit neste repositório.

## Fluxo do administrador (publicar dados novos)

1. **Lance as partidas no modo editor.** Abra `https://SEU-USUARIO.github.io/ASMSc/#editor` (ou `?editor=1`). A escolha fica lembrada neste navegador. Para sair, use **Sair do modo editor** na faixa do topo.
2. **Exporte o backup:** Administração → Backup e restauração → **Baixar backup**. O arquivo se chama `asms-backup-AAAA-MM-DD.json`.
3. **Suba no GitHub:** abra a pasta `data/` → **Add file → Upload files** → envie o backup **renomeado para `backup.json`** (ele substitui o antigo) → **Commit changes** na `main`.
4. **Espere de 1 a 3 minutos** (o GitHub Pages leva esse tempo para publicar) e confira a faixa **"Dados publicados em…"** da página.

Para começar a lançar a partir dos dados mais recentes (por exemplo, num navegador novo), use no modo editor o botão **Carregar backup publicado**. Ele pede confirmação, porque substitui os dados locais, e guarda o estado anterior (Administração → Backup e restauração → *Voltar ao estado anterior*).

## Voltar a um backup anterior

Cada envio vira um commit, então o histórico guarda todas as versões.

1. No GitHub, abra `data/backup.json` e clique em **History**.
2. Escolha o commit da versão que você quer de volta e abra-o.
3. Em `data/backup.json`, clique em **⋯ → View file** e depois em **Download raw file** (ou **Raw** e salvar).
4. Suba esse arquivo de novo como `data/backup.json` (passo 3 acima).

Atalho: na página do commit ruim, **⋯ → Revert** cria um pull request que desfaz a mudança; é só fazer o merge.
Pela linha de comando: `git revert <commit>` ou `git checkout <commit> -- data/backup.json`.

## ⚠️ Privacidade

O `data/backup.json` tem **nomes, partidas e fotos (em base64)**. Num repositório **público**, esses dados ficam visíveis para qualquer pessoa, no repositório e em `…/data/backup.json`. O `noindex` e o `robots.txt` só pedem aos buscadores que não indexem. **Não são proteção.**

- Repositório **privado**: o GitHub Pages gratuito não publica; seria preciso plano pago ou outra hospedagem estática.
- Para publicar **sem as fotos** dos jogadores e as imagens dos comandantes, mude no topo do script do `index.html`:
  `EXPORTAR_BACKUP_SEM_FOTOS: true`. Aí o backup **exportado** sai sem imagens (os dados locais não mudam). Por padrão fica `false`.
  Com `true`, o arquivo baixado deixa de ser uma cópia completa para guardar para si: mantenha outra cópia com fotos, se quiser.

## Validação automática (opcional, já incluída)

`.github/workflows/validar-backup.yml` roda a cada push que altere `data/backup.json` e **falha** se o arquivo for inválido (JSON quebrado, checksum que não confere, referências quebradas…). Ele usa o mesmo `validateBackup` do app. Você também pode rodar na sua máquina:

```bash
node scripts/validar-backup.js            # valida data/backup.json
node scripts/validar-backup.js outro.json # valida outro arquivo
```

Se o arquivo publicado for inválido, a página não fica em branco: o visitante vê a última versão válida que já tinha carregado (ou uma mensagem clara, se for a primeira carga).

## Ativar o GitHub Pages

Settings → Pages → **Deploy from a branch** → `main` / `/ (root)` → Save. O endereço será `https://SEU-USUARIO.github.io/ASMSc/`.

## Testar localmente

O `fetch` não funciona via `file://`; sirva a pasta:

```bash
python3 -m http.server 8000
```

e abra `http://localhost:8000/` (visitante) ou `http://localhost:8000/#editor` (editor).

## Notas

- **Downloads** (backup e imagens PNG/SVG): usam o download normal do navegador.
- **Comentário com IA**: fora do Claude não há IA. O app usa o comentário automático (montado só com os fatos do período) e avisa isso na tela.
- **Datas e horas** da faixa seguem o fuso do navegador de quem abre.
