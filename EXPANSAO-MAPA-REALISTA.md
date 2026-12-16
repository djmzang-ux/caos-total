# Expansão realista — CAOS TOTAL

## Objetivo
Criar uma expansão visual e de exploração sem substituir a versão publicada antes dos testes.

## Decisões aprovadas
- Visual mais realista e detalhado nos quatro biomas.
- Área jogável alvo: cerca de 40% maior na primeira etapa.
- Partidas um pouco mais longas, com exploração e objetivos distribuídos pelo mapa.
- Preservar joystick, ataques, escudo, portais, chefões, eventos, ranking, perfil e painel administrativo.
- Prioridade para desempenho em Safari/iPhone e Android.

## Diagnóstico técnico
A versão atual desenha o mundo diretamente em um canvas de 800 × 540 pixels. As posições do jogador, núcleo, saída, rio, ponte, monstros, obstáculos e efeitos usam esse mesmo espaço. Portanto, aumentar apenas as dimensões do mundo faria elementos saírem da tela e poderia quebrar colisões, eventos e HUD.

## Ordem obrigatória de implementação
1. Separar dimensões do mundo e da janela visível.
2. Implementar câmera que acompanha o jogador, com limites nas bordas do mapa.
3. Converter corretamente coordenadas de desenho, efeitos, eventos e HUD; manter controles de toque independentes da câmera.
4. Expandir o mundo em cerca de 40%, reposicionando núcleo, saída, rio, ponte, portais, monstros e chefões.
5. Criar sub-regiões, rotas alternativas, ruínas/cavernas e pontos de recompensa sem bloquear o caminho obrigatório.
6. Melhorar materiais, sombras, vegetação, água, rochas e iluminação dentro do estilo 2D atual. Não apresentar isso como conversão para 3D.
7. Ajustar o ritmo: distâncias e distribuição de objetivos, com eventos espaçados para a nova duração; não tornar inimigos artificialmente resistentes.
8. Validar sintaxe e revisar reinício, colisões, limites, eventos, pontuação e integração Supabase antes de publicar.

## Critérios de aceitação
- O jogador nunca fica preso fora dos limites.
- Núcleo e saída continuam alcançáveis em todos os layouts.
- Ponte continua sendo a travessia válida do rio.
- A câmera não desloca HUD, joystick ou botões.
- Reiniciar gera mapa novo e restaura todos os estados.
- Não há alteração em dados de perfil, ranking ou painel administrativo.
- A versão principal só recebe a expansão depois da validação na branch.

## Estado
Branch de trabalho: `expansao-mapa-realista`.
A versão publicada em `main` permanece intacta enquanto a expansão é desenvolvida e revisada.
