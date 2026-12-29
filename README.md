# NertySoft: site institucional

Site estático (HTML, CSS e JavaScript, sem etapa de build), servido por Nginx no Docker.

## Rodar

```bash
docker compose up -d
```

Abre em `http://localhost:8081`. Produção: `nertsoft.nerty.com.br`.

## Trocar o WhatsApp

No fim do `index.html`, preencha `const WHATSAPP` com 55 + DDD + número, só dígitos.

## Pastas

- `assets/marca`: logo NertySoft em SVG
- `assets/v2`: cenas 3D (three.js 0.170, licença MIT). `nerty.js` é a janela da página inicial; `sala.js`, `pele.js` e `cozinha.js` são os modelos
- `assets/telas`: telas reais dos sistemas, com dados de exemplo
- `assets/modelos`: modelos de site com empresas fictícias
- `assets/fontes`: Plus Jakarta Sans (licença OFL)

Arquivos de `assets` ficam 6 meses em cache. Ao mudar um arquivo de `assets`, use um nome novo (ou crie a pasta `v3`).
