# Jeito de Cozinha: sistema visual do site

O mundo visual vem do selo da marca (preto recortado, amarelo, letras brancas
arredondadas) e da ilustração colorida da capa. Fundo claro para leitura no
celular; preto e amarelo ocupam faixas inteiras da página, não só detalhes.

## Cor

| Token | Valor | Uso |
|---|---|---|
| `--ink` | `#151311` | Texto, botões principais, faixas pretas (serviço, promoções, rodapé) |
| `--paper` | `#ffffff` | Fundo padrão |
| `--surface` | `#f4f2ee` | Fundos de mídia, hover suave |
| `--yellow` | `#ffdd00` | Amarelo do logo: faixas ("Por que nós", contato), destaques, foco em fundo escuro |
| `--muted` | `#5b554d` | Texto secundário (contraste ≥ 7:1 no branco) |
| `--tomato` / `--teal` | `#e05030` / `#2f8f8f` | Só nas etiquetas das marcas, tirados da ilustração |

Nunca usar amarelo como cor de texto sobre branco (contraste insuficiente).

## Tipo

- Títulos: **Nunito** 800–900, tracking −0.02 a −0.03em, hospedada em `assets/fonts/`.
- Texto: **Nunito Sans** 400–700, 17px, entrelinha 1.6.
- Escala: `--step-0` … `--step-4` (display máx. 5.25rem).

## Componentes

- Botões em pílula: `.btn-ink` (principal), `.btn-yellow` (sobre preto), `.btn-line` (secundário).
- Raio 14px em imagens e cartões; sem bordas + sombra juntas.
- Ícones: sprite SVG inline no `index.html` (traço 2px estilo Lucide; marcas sociais do Simple Icons).
- Movimento: um único momento autoral no hero (texto sobe, selo "desde 1973" carimba e gira devagar); tudo respeita `prefers-reduced-motion`.

## Imagens

- Versões otimizadas em `assets/img/web/` (WebP). Originais intocados nas pastas de origem.
- Fotos de produto: marcas d'água e molduras antigas removidas por recorte/inpainting; proporções padronizadas (catálogo 4:3, galeria 1:1, promoções e receitas 4:3) e um mesmo tratamento de cor.
- Fachada (`fachada-{800,1200,1569}.avif|webp`): servida via `<picture>`, AVIF (q65) com WebP (q82) de reserva; ~51–151 KB contra 2,4 MB do PNG original.
