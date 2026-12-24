# 21pages

Landing page e link da bio da 21pages. HTML, CSS e JavaScript puros, sem build.

| Página | Arquivo | Endereço na Vercel |
| --- | --- | --- |
| Landing page | `index.html` | `/` |
| Link da bio | `links.html` | `/links` |
| Formulário do site | `briefing.html` | `/briefing` |
| Formulário de identidade visual | `identidade.html` | `/identidade` |

## Trocar o WhatsApp

O número é `5512981060421`. Para mudar, busque e substitua em `index.html` e `links.html`.

## Publicar na Vercel

1. Em vercel.com, escolha **Add New** e depois **Project**.
2. Importe este repositório.
3. Em **Framework Preset**, deixe **Other**. Não há comando de build.
4. Clique em **Deploy**.

Cada push na `main` publica de novo.

## Pastas

* `assets/img`: capas dos projetos em WebP, com 480 e 808 pixels de largura
* `assets/fonts`: Schibsted Grotesk, Inter e Instrument Serif, com licença SIL Open Font License
* `assets/style.css`: base para celular, depois tablet (700px) e computador (960px)
* `assets/site.js`: escolha do serviço, animação, carrossel e botão fixo no celular, entrada dos blocos na rolagem
* `assets/medir.js`: aviso de cookies, Google Tag Manager e eventos

## Formulários

Envie os dois links com o mesmo `?cliente=`, para tudo cair na mesma pasta:

* `/briefing?cliente=nome_do_cliente`
* `/identidade?cliente=nome_do_cliente`

`assets/envio.js` salva no aparelho e envia cada etapa ao Google Drive. As respostas vão para a planilha `Respostas dos formulários`, uma aba por formulário. Tudo fica em `04 Clientes`, no Drive da 21pages, com uma pasta por cliente.

Para ligar o Drive:

1. Em script.google.com, com a conta da 21pages, crie um projeto e cole `apps-script/Codigo.gs`.
2. Escolha a função `configurar`, clique em **Executar** e autorize.
3. Em **Implantar**, **Nova implantação**, tipo **App da Web**: executar como **Eu**, acesso para **Qualquer pessoa**.
4. Copie o endereço que termina em `/exec` para `ENDPOINT`, em `assets/envio.js`.
