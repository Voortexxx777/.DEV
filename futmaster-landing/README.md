# FutMaster — Landing page cinematográfica com rolagem 3D

Landing page única e original para o FutMaster (análise estatística de futebol):
o vídeo de uma esfera conceitual — metade bola de couro, metade constelação de
dados — é convertido em sequência de 121 quadros e "tocado" pela rolagem em um
`<canvas>` fixado, com GSAP + ScrollTrigger + Lenis.

## Como rodar

```bash
cd futmaster-landing
python3 -m http.server 8123
# abra http://localhost:8123
```

Qualquer servidor estático serve — não há build nem dependências de rede
(GSAP, ScrollTrigger, Lenis e as fontes estão vendorizados).

## Estrutura

```
index.html            # todas as 8 seções, texto 100% em HTML real
css/style.css         # preto/grafite, destaque verde/âmbar, tipografia editorial
js/main.js            # Lenis + canvas scrubber + ScrollTrigger (pin, parallax, zoom, galeria)
assets/hero-orb.mp4   # vídeo-fonte gerado (Cinema Studio v2, 5s, 16:9, sem áudio)
assets/frames/        # 121 quadros webp (1280×720) para o scrubbing
assets/img/           # hero 4K + recortes conceituais usados nas seções
assets/fonts/         # Fraunces + Inter (variáveis, latin)
assets/vendor/        # gsap, ScrollTrigger, lenis
```

## Proveniência dos visuais (Higgsfield)

- Imagem hero: Cinema Studio Image 2.5, 4K, job `11410834-e265-4cc0-880b-0ebeb0368bc3`
- Vídeo único: Cinema Studio Video v2, 5s/720p/16:9/sem áudio, job `2555a301-0048-41b4-afba-3a4b26c06754`
  (Cinema Studio 3.0 em 4K custaria 192 créditos; a conta tinha 6 no plano free)
- Imagens de seção: recortes do hero 4K e quadros-chave do próprio vídeo
- Mockups de dashboard/bet slip: HTML/CSS real (sem imagem), para nitidez e responsividade

## Pendências antes de publicar

- [ ] Confirmar preços reais dos planos Plus e PRO (`index.html`, seção `#planos` — valores atuais são exemplo)
- [ ] Apontar os CTAs "Criar conta grátis" para a URL real de cadastro
- [ ] Se quiser o vídeo em 4K/Cinema Studio 3.0: adicionar créditos Higgsfield, regenerar
  e re-extrair os quadros (`ffmpeg -i hero-orb.mp4 -vf scale=1280:720 -c:v libwebp -quality 68 assets/frames/f_%03d.webp`)

## Conformidade

- Seção obrigatória de jogo responsável com advertências (18+, dependência,
  "apostar não é fonte de renda"), links de autoexclusão/apoio — Portaria SPA/MF
  nº 1.964/2026 e Portaria Interministerial nº 73/2026
- Sem promessa de lucro, sem contagem regressiva, sem pessoas reais
- Nota discreta de que os visuais conceituais foram gerados por IA
