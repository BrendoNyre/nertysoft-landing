# NertySoft: site institucional

Site estático (HTML, CSS e JavaScript, sem etapa de build), servido por Nginx no Docker.

## Rodar

```bash
docker compose up -d
```

Abre em `http://localhost:8081`. Produção: `nertsoft.nerty.com.br`.

## Trocar o WhatsApp

Em `assets/v7/pedido.js`, preencha `const WHATSAPP` com 55 + DDD + número, só dígitos.

## Pastas

- `assets/marca`: logo NertySoft em SVG
- `assets/v3`: three.js 0.170 (licença MIT) e peças 3D comuns
- `assets/v4/agente.js`: conversa de exemplo do atendimento
- `assets/v5`: estilo e script dos modelos; `foto3d.js` dá profundidade às fotos (usa o arquivo `-prof.webp` de cada uma), `cozinha.js` e `pele.js` são os desenhos 3D dentro dos modelos
- `assets/fotos`: fotos do Unsplash, com licença livre para uso comercial. Trocar pelas fotos do cliente em cada site vendido
- `assets/telas`: páginas inteiras dos modelos, em computador (`pc-`) e celular (`cel-`), usadas no carrossel
- `assets/modelos`: seis modelos de site com empresas fictícias
- `assets/fontes`: fontes com licença OFL

Arquivos de `assets` ficam 6 meses em cache. Ao mudar um arquivo de `assets`, use um nome novo (ou crie uma pasta nova, como `v8`).

## Página inicial (versão 7)
- Estilo em `assets/v7/inicio.css`; abertura em `assets/v7/abertura.js`; carrossel em `assets/v7/carrossel.js`.
- Os quadros da abertura ficam em `assets/abertura` (`p-*` para computador, `c-*` para celular).
- As cenas 3D foram feitas no Blender. Os arquivos para gerar de novo estão em `fontes-3d` e não precisam ir para o servidor.
- As demonstrações da seção "Funções" ficam em `assets/v7/funcoes.js`.
- O pedido de orçamento fica em `assets/v7/pedido.js` e o luz do rodapé em `assets/v7/rodape.js`.
