# Segurança e conformidade do NowCast

## Regras do Firestore (equivalente ao RLS)

`firestore.rules` agora nega tudo por padrão e libera só a coleção `tasks`, e só para o dono:

- ler e excluir: apenas quando `userId` do documento é o `uid` de quem está logado;
- criar: o documento precisa nascer com `userId == request.auth.uid` e com campos válidos;
- atualizar: só o dono, sem trocar o `userId`.

O app (`src/lib/tasksService.ts`) grava `userId` ao criar e consulta com `where('userId', '==', uid)`.
Sem login real (modo demonstração), as tarefas ficam só no `localStorage` do navegador.

### Como aplicar no projeto Firebase

As regras deste repositório **não são aplicadas sozinhas**. Para publicar:

1. Teste antes num projeto de testes ou no emulador: `firebase emulators:start --only firestore`.
2. Publique: `firebase deploy --only firestore:rules --project <id-do-projeto>`
   (ou cole o conteúdo de `firestore.rules` em Firebase Console › Firestore › Regras › Publicar).
3. Tarefas antigas sem `userId` deixam de aparecer para todos. Se quiser mantê-las, atribua o
   `userId` do dono a cada uma pelo Console antes de publicar; se forem só dados de teste, apague-as.

## Administrador

O papel `admin` não vem mais do e-mail digitado no navegador. Ele só aparece quando o usuário tem a
custom claim `admin: true`, definida pelo Firebase Admin SDK num ambiente confiável:

```js
await admin.auth().setCustomUserClaims(uid, { admin: true });
```

## Modo demonstração

`VITE_DEMO_MODE=true` liga as contas fictícias e a biometria simulada. Em produção deixe `false`:
as senhas de teste deixam de funcionar e não aparecem na tela de login.

## Servidor (`server.ts`)

- Limite de 20 chamadas por minuto por IP nas rotas `/api/ai/*` (`AI_RATE_LIMIT_PER_MIN`).
- Corpo JSON de até 100 KB (8 MB só na análise de imagem), textos cortados antes de ir ao modelo,
  lista fechada de modelos, proporções e tipos de imagem.
- Cabeçalhos `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`
  e, em produção, `Strict-Transport-Security`.
- Mensagens de erro internas não são mais devolvidas ao navegador.

Pendente para produção: exigir login (token do Firebase) nas rotas de IA e definir uma
Content-Security-Policy.

## Itens legais

- `public/privacidade.html` e `public/termos.html` (rascunhos para revisão de advogado).
- Rodapé com empresa e links (`src/components/LegalFooter.tsx`, dados em `src/legal.ts`).
- Aviso de cookies (`src/components/CookieNotice.tsx`). O app não tem analytics nem pixel; se um
  dia tiver, carregue-os só quando `hasAnalyticsConsent()` for verdadeiro.
- Caixa de aceite dos termos começa desmarcada no login, com links e resumo da coleta de dados.

Campos a preencher: `[RAZÃO SOCIAL]`, `[CNPJ]`, `[ENDEREÇO COMPLETO]`, `[E-MAIL DE CONTATO]`,
`[NOME DO ENCARREGADO]`, `[E-MAIL DO ENCARREGADO]`, `[PRAZO, ex.: 30]` e `[DATA DE VIGÊNCIA]`.
