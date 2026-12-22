# Chris Pacheco · 3D & Arte

Loja virtual estática para catálogo de impressão 3D e artesanato. Desenvolvida com HTML5, CSS3 e JavaScript vanilla, sem build ou frameworks.

## Estrutura esperada

```
.
├── index.html
├── styles.css
├── script.js
└── images/
    ├── bandeja.jpg
    ├── piri.jpg
    ├── cortadores.jpg
    ├── camisas.webp
    ├── galo.webp
    ├── raposa.webp
    ├── yuyu.jpeg
    └── trofeu.jpeg
```

> As imagens precisam estar versionadas no diretório `images/` com esses nomes exatos para aparecerem no catálogo e no destaque.

## Publicar no GitHub Pages

1. Abra **Settings → Pages** no repositório.
2. Em **Build and deployment**, selecione **Deploy from a branch**.
3. Escolha a branch `main` e a pasta `/ (root)`.
4. Salve e aguarde a publicação.

## Funcionalidades

- Catálogo com filtros por categoria.
- Seleção de cor ou variação antes de adicionar.
- Drawer lateral de orçamento com quantidades, remoção e subtotal.
- Persistência da seleção no navegador via localStorage.
- Montagem de mensagem com itens e subtotal para envio pelo WhatsApp.
- Layout responsivo, navegação mobile e suporte a teclado.

## Observações

- O catálogo é uma vitrine com solicitação de orçamento, não um checkout com pagamento.
- Frete, disponibilidade final, prazo e personalizações são confirmados pelo WhatsApp.
- Os valores são apresentados como subtotal estimado; não há cobrança automática.
