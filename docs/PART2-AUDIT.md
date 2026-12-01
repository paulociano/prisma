# Auditoria de jogabilidade — PRISMA II

Escopo: 20 fases integradas (mundos 8–12). Mundos 13–14 ainda não integrados. Preservar Parte I e saves. Prioridade: concluir sem aprisionar o jogador; qualidade acima de quantidade.

## Achados da revisão de código
- P0: plataformas finas e móveis colidiam em quatro direções, inclusive teto/laterais; não integravam o comando de descida da Parte I. Aplicada colisão unidirecional compartilhada, com baixo+pulo.
- P0: retorno de caverna condicionado ao cristal superior após entrada; risco de softlock. Retorno inferior sempre disponível; reentrada após ativação de entrada. Cristais continuam obrigatórios.
- P0: R reiniciava fase inteira. Agora recupera checkpoint nas fases regulares; preserva objetivos e itens obtidos na sessão. Pausa também permite retorno. Chefes reiniciam.
- P1: arte dos tiles ignorava pivô de superfície calculado pelo pipeline; preencher apenas interior e posicionar arte pela linha de apoio. Paredes altas não recebem faixa de piso esticada. Decoração exige apoio de toda largura e espaço livre; evita objetivos e usa menor densidade. Sem arte duplicada na caverna.
- P1: Opala exigia restaurar toda criatura mesmo em rotas longas. Reduzida exigência para 60% (arredondada para cima) por galeria e fase; todos os cristais mantidos. HUD indica mínimo. Inimigos adicionais opcionais. Outros mundos mantêm metas anteriores.
- P1: disparos e ataques atravessavam paredes nos outros mundos; agora bloqueados em sólidos ativos, não plataformas de mão única. Inimigos distantes não atualizam IA/disparam; aviso antigo removido. Correção de estado da queda no respawn.
- P2: auditoria geométrica de 20 fases registra âncoras, patrulhas, inimigos aéreos, cristais e dimensões; testes de apoio, pivô, plataformas, portais. Warnings são diagnóstico e não prova de acessibilidade.

## Ainda exigem validação
- Jogar cada fase ponta a ponta, nos dois sentidos, incluindo queda e retorno, todos os cristais e portais. Verificar telas reais, não somente alfa e geometria. Corrigir posicionamento de cada atlas com base nas capturas.
- Medir tempo de fase, taxa de morte e FPS em dispositivos reais. Sem métricas inventadas.
- Jade: confirmar 4 frames finais; props de Opala: 6/9. Verificar mapas de outros mundos e atlas de todos os assets. Não liberar novos mundos antes de validar os atuais.

## Auditoria geométrica executada
Reconstituídos os 20 layouts a partir dos módulos da main a6eff55d e executadas as verificações de apoio, interseção e âncoras. Sete alertas: duas criaturas aéreas da fase 8-2 sobrepostas a terreno (x2246, y870/1710), cinco patrulhas da 8-3 com apoio ou folga insuficiente (x1500 em cada andar). Os outros 17 layouts regulares/chefes e 8-1/8-4 não apresentaram os alertas verificáveis por esse teste. Ajustadas posições/ranges e teste passa a exigir zero alertas. Limite final de restaurações de Opala é soma das cotas de cada galeria + quatro encontros livres na superfície/cavernas; não obriga a revisitar galerias já concluídas. Pausa de animações distantes. A checagem estática não comprova percurso completo nem desempenho real.

Auditoria de alfa ampliada para todos os mundos 8–14, com faltas explícitas separadas de assets presentes com divergências. Teste de navegador anterior 141484904429 parou na seleção de capítulos: o texto do botão fica dentro de um container. A nova versão usa teclado e inspeção recursiva, registra cada etapa no log em caso de falha e inclui cenário controlado de subida/descida por plataforma. A execução ainda não foi comprovada.

## Segunda rodada
Publicação b7b5249b e Quality aprovados: 20 fases, zero alertas estáticos. Auditoria alfa: w8_props 6/9, w11_boss_end 2/4; 30 assets não processados/ausentes de 13–14. Smoke 141487540195 navegou título, mapa e 8-1, movimentou e saltou; falhou na aterrissagem do fixture de plataforma. Revisado fixture para nascer no piso real, manter salto até ápice e isolar combate; adicionados atalhos bidirecionais opcionais entre galerias somente após abertura do portão correspondente, sem substituir objetivos, e teste de ida/volta. Reinicialização de estado de pulo/mergulho no respawn. Ainda não homologado em navegador.

A auditoria geométrica também verifica apoio e folga de cada entrada/saída dos atalhos, âncoras das cavernas e reversibilidade após abertura do portão. Os testes de navegador permanecem separados.

## Redesenho de coesão de Opala
Rotas ativas substituídas por três percursos autorais com três atos cada. O desenho anterior fica no código apenas como referência de regressão, sem acesso na navegação. Uma única sequência determina cristais disponíveis, abertura de passagens e portal final. Cristais acendem por proximidade ou bastão; inimigos são opcionais, sem grind. Checkpoints por chegada a setor; rotas com desníveis, travessias, vento, plataformas móveis e fundos existentes. Redução de densidade de plataformas repetidas e indicadores retangulares. Mantém quatro fases, santuário e save. Sem novos assets ou homologação visual nesta entrega. Testes de sequência e âncoras cadastrados. Browser smoke precisa ser atualizado para a nova arquitetura.

Smoke reescrito para as rotas ativas: save II vazio, navegação real, rejeição de cristal futuro, ativação por proximidade com posicionamento controlado nas prateleiras, remoção de cada portão, portal final e progresso persistido, retorno ao mapa e entrada da próxima fase até o santuário. Não declara travessia integral; captura cada ato. Profundidade visual varia com a altura sem blocos de fundo retangulares novos. A execução ainda precisa ser confirmada.

Consequências ambientais: pontes restauradas após cristais (1 em 8-1, 2 em 8-3), hazards de gelo cessam no setor restaurado, vento cai para 35% da força no setor concluído. Renderização mineral com contornos inferiores orgânicos e sombreamento suave, usando a textura aprovada e preservando o contato físico, com fallback. Não é uma nova arte de cenário nem teste visual aprovado.


## 01/12 — bloqueio de integração no Nexus
O smoke da main 10acef3b chegou a 14-1 com seis memórias e 54 cristais registrados; expirou em activateRouteRelay, lit vazio. O primeiro relay exige permanência por 1 s dentro de 82 px e está numa rajada. Implementado abrigo local com transição de força entre 100 e 180 px, apenas para o relay de permanência ativo; o vento de travessia continua intacto. Acrescentado teste de contrato e log de posição/velocidade/holdTime em caso de falha. Causa provável por inspeção, correção ainda depende de novo smoke; não declarar publicação ou percurso integral aprovados.


## 01/12 — motion dos chefões (etapas 22/27)
Separada a apresentação em BossMotion, com clock de fase, transformação contínua amortecida, frames sem troca redundante e energia em perspectiva com ordenação de profundidade no Nexus. Sem substituir sprites/arte ou introduzir segundo renderer. A simulação permanece autoritativa; testes verificam limites de pose, frames e redução de movimento. A validação visual e jogável ainda está pendente.
