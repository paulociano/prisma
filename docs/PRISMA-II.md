# PRISMA II · Além do Espectro

Primeira entrega: mapa e rota piloto de Opala. O final original permanece canônico, sem w7_reward. Depois de terminar a Parte I (save.finished), a tela título e o mapa original oferecem PRISMA II. Retornar ao mapa I é possível. O progresso novo fica em prisma-part2-v1; o save original e os 28 níveis não mudam. Novo jogo limpa ambos após a confirmação existente.

Sete regiões (8–14), coleção Memórias do Espectro com as artes aprovadas, insígnias bloqueadas até a restauração real dos respectivos mundos. A rota de teste 8 é uma área independente, com duas criaturas de Opala, plataforma provisória de gelo, vento, checkpoint, combate restaurativo e saída que exige restaurar todas as criaturas. Todas as habilidades começam disponíveis; o uniforme part2 é compartilhado. A rota é explicitamente experimental e não concede insígnia nem representa a conclusão de 8-4. Os mundos 9–14 estão em desenvolvimento.

Pipeline: world_map_part2, part2_insignia_8..14, part2_iris_* e w8..14_bg_far/enemy/enemy_alt. Os assets compartilhados carregam junto de Opala, não no boot da Parte I. O mapa só libera a rota se o pack de sprites de Íris e as duas criaturas estiverem disponíveis. A presença de um atlas não prova a identidade, a continuidade do bastão ou a ordem visual dos quadros. A música map_part2 e w8, efeitos staff_* (ataque, extensão/retração, disparo, dash, planar, impacto), restauração, portal, victory_part2 e ambiente w8 foram ligados à rota; hurt é compartilhado. Trilhas de chefão por mundo registradas na seleção para integração futura. Os demais sons estão no manifest, ainda sem seus eventos finais.

Pendente: validar build/atlas e playtest real; completar inimigos restantes e arte dos cenários, terrenos, props, guardiões e chefões; implementar níveis completos, mecânicas próprias de cada mundo, cutscenes e entrega real das insígnias. A física experimental usa Player e Controls existentes, mas não substitui GameScene nem os saves da Parte I.

### Critérios de verificação
- No mapa original, o botão II não existe antes de `finished`.
- A rota só abre se todos os IDs de quadros esperados estiverem no atlas de cada animação e inimigo (não basta arquivo presente).
- Ao restaurar os quatro inimigos e alcançar a saída, `pilotCleared` persiste sem conceder medalha; voltar ao mapa I não altera o save original.
- Ao sair/reiniciar, os loops de ambiente e planar param. O HUD mantém o enquadramento fixo e os controles de toque.

## Segunda entrega: prévia de Opala
- 8-1 Trilhas da Geada: inércia em superfícies geladas, carapaças resistentes e restauração.
- 8-2 Grutas de Opala: paredes para wall jump, plataformas frágeis rompidas com pound.
- 8-3 Ponte das Rajadas: vento em sentidos alternados, dash e planar.
- 8-4 Santuário Congelado: protótipo da Coroa da Geada com aviso de rajada, ataque e janela de núcleo exposto; seis acertos válidos restauram a entidade. Forma geométrica temporária, não é a arte final.
- Cada fase de prévia concluída abre a próxima e salva em `opalPreviewCleared`. A conclusão antiga do piloto é preservada, mas não pula uma fase nova. Mesmo restaurando a Coroa no protótipo, a coleção não recebe insígnia: o encerramento definitivo com guardião e arte oficial ainda não existe.
- O pipeline aceita bg_mid/bg_near, ground_texture, tiles_kit, props, world_map e boss_arena dos mundos 8–14, sem exigir arquivos ausentes. Opala usa as camadas de fundo, textura do chão, mapa e arena quando disponíveis; tiles/props ainda não são posicionados no gameplay.
- Todos os controles e os saves da Parte I permanecem independentes. A aderência é um parâmetro por instância do Player, padrão 1.

## Produção de Opala · Niva e Coroa da Geada
Inventário confirmado em f0294e6f: os 14 inimigos da Parte II estão presentes; Opala contém bg_far, enemy, enemy_alt, insignia e guardian_ref. Ainda não constam na main bg_mid, bg_near, tiles_kit, ground_texture, props, world_map e boss_arena de Opala. A publicação do protótipo de quatro fases (e2301214) passou em Quality e Deploy.

O pipeline registra guardian_ref (8 frames, mesmo layout dos guardiões anteriores), boss_idle (4, 2x2), boss_attack (6, 3x2), boss_end (4, 2x2) e boss_projectiles (6, 3x2) para os sete novos mundos. Ausência não bloqueia o protótipo. Niva está registrada como speaker de DialogueScene; as falas e a substituição do proxy da Coroa serão ligadas ao fluxo definitivo depois de conferir as artes.

### Núcleo narrativo proposto
Niva congelou o santuário na tentativa de preservar tudo que amava. A Coroa da Geada é uma criatura cervídea de cristal opalino que materializa esse excesso de proteção, não um povo ou identidade. Seu núcleo fica protegido até liberar a rajada. Íris restaura a criatura sem destruí-la. A insígnia da Transformação é um troféu independente, não equipamento.

Antes: Niva: “Eu quis proteger tudo que amo. Mas, quando o medo tomou conta, até os caminhos deixaram de mudar.” Íris: “Cuidar também é deixar que a vida encontre novos caminhos.”
Depois: Niva: “Aprendi que mudar não significa perder quem somos.” Íris: “Podemos levar nossas memórias conosco, sem deixar que elas nos aprisionem.”
Legenda da insígnia: “Niva entregou a Íris a Memória da Transformação. O gelo finalmente cedeu, e a vida encontrou um novo caminho.”

## Terceira entrega: artes de Opala e encerramento
16 arquivos recebidos em 65b424e9. Renomeado boss_ending.png para boss_end.png sem modificar o blob. O pipeline anterior publicou 12 tiles, 8 frames de Niva e 6 props (esperados 9); a decoração usa somente IDs existentes. A física mantém as mesmas superfícies. Camadas de cenário, textura, tiles e props são consumidos pelo piloto; Coroa usa os atlas oficiais de idle/ataque/final quando válidos, e os efeitos usam frames 0–1 de boss_projectiles. Niva fala antes/depois do combate e a animação final precede o diálogo. O progresso e a primeira insígnia só são concedidos mediante restauração real do chefe, rotas concluídas e os atlas/ilustrações obrigatórios do encerramento presentes; prévias antigas não concedem medalha automaticamente. O encerramento usa cs_w8_outro, cs_w8_reward, cs_w8_transition, com legendas em src/story/opalStory.ts. Mundo 9 ainda em desenvolvimento. Não houve validação visual nem playtest completo nesta edição.

## Mundo 9 · Forjas de Âmbar
Recebidos 11/12 assets do lote inicial em 9c2c5a2f. Falta bg_mid.png. O deploy de Opala com as três cutscenes (f01c8039) concluiu com sucesso e o log publicou as três imagens. O atlas da Coroa também tem os frames esperados; não equivale a uma validação visual ou playtest.

Auri, guardião do Equilíbrio, é artífice que associa valor pessoal à produtividade. O Coração da Fornalha é uma salamandra de basalto, cobre e âmbar que acumula calor, anuncia a descarga, libera vapor e expõe o núcleo durante o resfriamento. A restauração é não violenta. A Memória do Equilíbrio permanece item colecionável.

Em src/levels/amber.ts foram definidos os layouts de Caminho das Brasas, Engrenagens de Âmbar, Coração das Forjas e Fornalha Infinita, ciclos temporais das erupções, deslocamento das plataformas e máquina de estados do chefe (8 acertos, 1 por janela de exposição). Testes incluídos em test:part2 verificam geometria básica, ciclos, transições e defesa do núcleo. Esta entrega é o núcleo de simulação/dados, ainda não conectado a uma cena Phaser nem desbloqueado no mapa. Faltam integração de colisões móveis, telegráficos, inimigos, animações, diálogos, cutscenes e playtest.

### Encerramento de Âmbar
Em fbf4b921 foram confirmados todos os 12 arquivos de cenário/guardião/inimigos/insígnia; ainda não havia os quatro atlas do chefão. Auri está registrado como speaker de DialogueScene, as falas e legendas em src/story/amberStory.ts, e o pipeline aceita w9_outro, w9_reward e w9_transition. O save da Parte II passa a normalizar amberPreviewCleared, sem invalidar o progresso de Opala. O desbloqueio exige a insígnia do mundo 8, as fases são sequenciais, e o prêmio do mundo 9 exige restauração real e encerramento disponível. Os testes cobrem a migração e a ordem de conquistas. A cena jogável e o mapa ainda não chamam essas funções: a integração de gameplay de Âmbar continua pendente. Não há concessão automática de prêmio.

### Integração jogável de Âmbar
Inventário em e8976ce2: 19/19 arquivos de Âmbar. A cena compartilhada aceita world 8 ou 9, usa o pack correto, seleciona o layout das quatro fases, ativa erupções e plataformas móveis, usa o estado térmico da Fornalha e os diálogos de Auri. O mapa carrega Âmbar após a insígnia de Opala; salva fases sequenciais e concede Equilíbrio somente com chefe restaurado e finale disponível. O inimigo de Âmbar tem janela periódica de resfriamento com indicação de cor. Os padrões de inimigos ainda são simplificados e não incluem projéteis próprios do Fagulheiro. A colisão/transporte nas plataformas móveis e a jogabilidade completa exigem teste em navegador; não foram validados nesta edição.

## Mundo 10 · Bosque de Ametista
Inventário 0cf1802d: 12/19 arquivos, incluindo os oito novos cenários e guardião. Quality e Deploy de 02c6c04d (integração de Âmbar) concluíram com sucesso. Em src/levels/grove.ts, quatro layouts: Trilha dos Vagalumes, Raízes do Despertar, Clareira das Luzes e Santuário do Desabrochar. Plataformas alternam luminosidade com aviso, raízes usam deslocamento contínuo, a terceira fase exige três relés luminosos, e a Flor do Silêncio usa dois relés para abrir as pétalas por quatro segundos; seis pulsos restaurativos, um por abertura. Quando fechada, anuncia e emite pulsos. A lógica pura e os testes ainda não estão ligados à cena, mapa, colisões ou diálogos. Lúmen representa autenticidade; a Memória da Autenticidade é um troféu independente do figurino. Sem validação visual ou playtest nesta edição.

### Encerramento de Ametista
Inventário a67ae83c: os 16 arquivos de Ametista estão presentes, inclusive os quatro sprites da Flor do Silêncio; faltam as três cutscenes. O commit bc965b54 passou em Quality, Validate Organic Terrain e Deploy. Lúmen registrado em DialogueScene, diálogos e legendas em src/story/groveStory.ts, e pipeline preparado para cs_w10_outro, cs_w10_reward, cs_w10_transition. Save inclui grovePreviewCleared, preserva os mundos anteriores e exige a restauração de Âmbar. A Memória da Autenticidade requer as três rotas anteriores, restauração do chefe e finale disponível. A cena de gameplay e o mapa ainda não chamam essa lógica. Não houve validação visual dos novos sprites ou playtest nesta edição.

### Integração de Ametista
Inventário 4cd830ac: 19/19 arquivos. A cena aceita world 10, carrega seus assets, ativa plataformas de luminosidade variável, raízes móveis, cristais acionáveis por ataque/disparo, e exige os três cristais da fase 10-3. Flor do Silêncio exige dois cristais para expor o núcleo; cada acerto reinicia a abertura. Vagalume alterna visibilidade parcial, e a criatura terrestre resiste a ataques comuns. Progressão exige Âmbar restaurado, usa os diálogos de Lúmen e as cutscenes cadastradas; a medalha exige boss restaurado e finale válido. Os cristais usam representação geométrica provisória e as plataformas preservam apoio de quem já está sobre elas. Sem playtest/inspeção visual nesta edição; compilação pendente.

## Mundo 11 · Arquipélago de Jade
Inventário 06cca31b: 12/19 assets de Jade; w10/boss_end.png substituído (novo blob 20f26f5b), extração dos quatro frames ainda a confirmar. Os workflows da integração de Ametista falharam por conflito de Part2PilotScene.lights com Phaser.Scene.lights; corrigido renomeando apenas o campo privado e suas referências para lightPlatforms. Os layouts de Jade, marés periódicas, correntes subaquáticas, trajetos de plataformas e máquina de estados do Leviatã foram definidos em src/levels/jade.ts e incluídos em test:part2. Ainda não conectados à cena: colisão aquática, natação, ondas, inimigos e integração narrativa exigem trabalho e validação. Nácar representa liberdade emocional. O Leviatã alterna defesa, aviso, onda e exposição por 2,4 segundos; oito acertos válidos, um por janela. Insígnia independente do traje.

### Encerramento de Jade
Inventário 4bbaba9a: 16/19 assets de Jade, incluindo as quatro folhas do Leviatã. Quality, Validate Organic Terrain e Deploy do commit 31d3a1d5 passaram; o log confirma w10_boss_end com 4 frames e w11_tiles/props/guardian com 12/9/8 frames. Nácar registrado em DialogueScene e diálogos/legendas em src/story/jadeStory.ts; pipeline recebe cs_w11_outro/reward/transition. O save mantém jadePreviewCleared separado, requer Ametista restaurado e concede a Memória da Liberdade somente após as três rotas, restauração real e finale disponível. Os testes cobrem migração e ordem de progressão. Gameplay de Jade ainda não chama essas regras; marés, correntes, ondas, natação e mapa precisam de integração. Novo processamento dos quatro atlas do Leviatã pendente. Nenhum playtest ou validação visual efetuado nesta edição.

### Integração de Jade e revisão dos mundos 8–11
Inventário 3eeaf01a: quatro mundos com 19/19 arquivos. A cena compartilhada aceita world 11, carrega atlas/cutscenes e diálogos de Nácar, ativa marés, corrente, natação, fundo de água e plataformas sobre água; Leviatã tem onda horizontal alternada com aviso e exposição. O atlas w11_boss_end anteriormente foi extraído com 2/4 frames: a arte de idle/ataque continua visível, sem medalha definitiva até atlas completo. Ametista usa agora enemy para Vagalume aéreo e enemy_alt para Raiz terrestre, preserva opacidade na restauração. Todos os quatro mundos ganham indicação de requisitos de saída, checkpoint visível e botão Próxima fase após salvar a rota. O Player usa ataque visível na água apenas com uniforme part2. Geometria e lógica unitárias previamente testadas, mas física aquática, plataformas móveis e combate ainda exigem playtest real. Sem alteração de figurino ou save da Parte I.
