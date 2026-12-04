# Writes design/index.html (pt-BR) and design/en/index.html (en).
# Uses only Contrapeso tokens, system.css components, and page.css layout.
import json
import pathlib
from html import escape as e
from scene_html import opening

root = pathlib.Path(__file__).resolve().parents[1]
REPO_URL = 'https://github.com/nandinhos/antigravity_world'

STILL_HUB = (
    '<rect x="190" y="12" width="220" height="62" rx="8"/>'
    '<path d="M300 74V150M300 112H90V150M300 112H510V150"/>'
    '<rect x="20" y="150" width="140" height="62" rx="8"/>'
    '<rect x="230" y="150" width="140" height="62" rx="8"/>'
    '<rect x="440" y="150" width="140" height="62" rx="8"/>'
)

CONTENT = {
    'pt': {
        'lang': 'pt-BR',
        'prefix': '',
        'film_base': 'film',
        'title': 'Antigravity World: governança do harness em quatro repositórios',
        'description': 'Apresentação do antigravity_world, o hub de governança que coordena Core, Enhancements e Benchmark por contrato e testes.',
        'skip': 'Ir para o conteúdo principal',
        'nav_label': 'Navegação principal',
        'menu_btn': 'Menu',
        'theme_label': 'Tema',
        'theme_light': 'Claro',
        'theme_dark': 'Escuro',
        'lang_href': 'en/',
        'lang_code': 'EN',
        'lang_aria': 'Ler em inglês',
        'lang_target': 'en',
        'ids': {
            'open': 'abertura',
            'repos': 'repositorios',
            'flow': 'fluxo',
            'hooks': 'elos',
            'evidence': 'evidencias',
            'sim': 'simular',
        },
        'nav': [
            ('repos', 'Repositórios'),
            ('flow', 'Fluxo'),
            ('hooks', 'Elos'),
            ('evidence', 'Evidências'),
            ('sim', 'Simular'),
        ],
        'film': {
            'h': 'Um hub. Três repositórios.',
            'lead': 'O Antigravity World coordena o harness por contrato e testes. Cada repositório funciona sozinho.',
            'group': 'Capítulos do filme',
            'pause': 'Pausar o filme',
            'beats': [
                ('Hub', 'O Antigravity World reúne decisões, matriz de paridade e fontes oficiais.'),
                ('Ecossistema', 'Três repositórios independentes: Core, Benchmark e Enhancements.'),
                ('Governança', 'O hub define prioridades e ADRs, alinha candidatos e audita evidências.'),
                ('Testabilidade', 'O Benchmark compara a base do Core com o candidato do Enhancements. Retrato de 01/12/2026.'),
                ('Manutenção', 'Cada evolução parte do hub, e cada repositório continua autônomo.'),
            ],
        },
        'repos': {
            'h': 'Quatro repositórios, cada um no seu peso',
            'intro': 'Instale só o Core e ele já funciona. Governança, camada opcional e laboratório se ligam a ele apenas por contrato.',
            'hub_title': 'antigravity_world, o hub de governança',
            'hub_desc': 'Fica no topo da hierarquia. Reúne os documentos 01 a 07, três ADRs, a matriz de paridade e o script drift-check.sh que confere se os repositórios continuam alinhados ao contrato.',
            'hub_cta': 'Ver hub no GitHub',
            'hub_facts': [
                ('Papel', 'Governança e contratos'),
                ('Backlog concluído', '11 de 11 (01/12/2026)'),
                ('Drift-check', '6 de 6 verificações'),
                ('Documentos', 'Docs 01 a 07 e ADRs 001 a 003'),
            ],
            'tablist_label': 'Repositórios autônomos',
            'items': [
                (
                    'core',
                    'Core',
                    'Núcleo autônomo do harness',
                    'Instale só o Core e ele já funciona. Nada acima dele é obrigatório para manter segurança e previsibilidade em projetos reais.',
                    [
                        'Aplica o CEH Safety Gate antes de qualquer comando crítico.',
                        'Publica a interface ceh_core.api v1.0 como contrato estável.',
                        'Entrega regras essenciais validadas por 76 de 76 testes em 01/12/2026.',
                    ],
                    [
                        ('Autonomia', 'Roda sozinho, sem camada 3rd-party'),
                        ('Contrato exposto', 'ceh_core.api v1.0'),
                        ('Testes em 01/12/2026', '76 de 76 aprovados'),
                        ('Evidência', ('observed', 'Observado')),
                    ],
                ),
                (
                    'enh',
                    'Enhancements',
                    'Camada 3rd-party opcional por contrato',
                    'Soma produtividade e automação sem acoplar o núcleo. Se esta camada sair do projeto, o Core continua operando normalmente.',
                    [
                        'Orquestra hooks pelo hooks_dispatcher.py e guarda de escopo.',
                        'Adiciona economia de tokens e skills carregadas sob demanda.',
                        'Registra cada experimento aprovado ou rejeitado no EXPERIENCE.md.',
                    ],
                    [
                        ('Dependência', 'Consome ceh_core.api v1.0'),
                        ('Orçamento always_on', '21,9 de 22 KB (01/12/2026)'),
                        ('Remoção', 'Retirável sem quebrar o Core'),
                        ('Evidência', ('observed', 'Observado')),
                    ],
                ),
                (
                    'bench',
                    'Benchmark',
                    'Laboratório privado de validação A/B',
                    'Onde cada candidato prova valor antes de entrar no Core. O repositório de benchmark permanece privado; apenas os resultados auditados chegam ao hub.',
                    [
                        'Executa a base H₀ e o candidato lado a lado em um HOME virtualizado.',
                        'Combina testes automatizados, micro-evals e fluxos E2E.',
                        'Bloqueia promoção quando há regressão ou excesso acima de 22 KB.',
                    ],
                    [
                        ('Visibilidade', 'Repositório privado'),
                        ('Ambiente', 'HOME virtualizado e isolado'),
                        ('Critério de promoção', 'Ganho líquido sem regressão'),
                        ('Evidência', ('observed', 'Observado')),
                    ],
                ),
            ],
            'note': 'A dependência corre sempre pelo contrato: o Core não conhece Enhancements nem Benchmark.',
        },
        'flow': {
            'h': 'Nada entra sem prova.',
            'lead': 'O círculo é um candidato, e o quadrado é a base H₀. Siga os dois pelo caminho.',
            'group': 'Etapas do fluxo',
            'pause': 'Pausar movimento',
            'beats': [
                ('Fluxo inteiro', 'Um circuito: toda hipótese é comparada com a base, e o resultado volta como aprendizado.'),
                ('Propor', 'Telemetria e release notes viram uma hipótese mensurável, com custo de contexto e plano de volta.'),
                ('Validar', 'A base H₀ e o candidato rodam lado a lado em um HOME virtualizado.'),
                ('Compor', 'Só passa quem traz ganho sem regressão e mantém always_on em até 22 KB. O que serve a todo projeto vai para o Core.'),
                ('Memória', 'Aprovado ou rejeitado, o resultado entra no EXPERIENCE.md, e um novo modelo reabre a hipótese.'),
            ],
        },
        'hooks': {
            'h': 'Cinco elos antes de tocar o ambiente',
            'intro': 'Toda chamada de ferramenta do agente atravessa uma corrente vertical. Escolha um cenário para ver onde a chamada passa, onde para ou onde ainda falta evidência.',
            'group_label': 'Cenário de chamada',
            'step_btn': 'Simular passo a passo',
            'stepping_btn': 'Simulando elos',
            'cmd_label': 'Chamada simulada:',
            'not_reached': 'Não alcançado',
            'marks': {
                'observed': 'Observado',
                'unknown': 'Desconhecido',
                'fail': 'Falhou',
                'skipped': 'Não alcançado',
            },
            'links': [
                ('Interceptação', 'hooks_dispatcher.py'),
                ('Safety Gate', 'CEH Safety Gate'),
                ('Contexto', 'Orçamento always_on <= 22 KB'),
                ('Execução', 'Runtime e guarda de escopo'),
                ('Auditoria e memória', 'Telemetria e EXPERIENCE.md'),
            ],
            'scenarios': [
                {
                    'id': 'read',
                    'label': 'Leitura válida',
                    'cmd': 'read_file design/DESIGN.md --lines 1-80',
                    'alert_kind': 'alert-success',
                    'alert_title': 'Chamada concluída pelos cinco elos',
                    'alert_body': 'Nenhum bloqueio encontrado. A leitura seguiu com custo controlado e foi registrada na auditoria.',
                    'steps': [
                        ('observed', 'O hooks_dispatcher.py intercepta o payload da chamada e identifica leitura de arquivo no workspace.'),
                        ('observed', 'O CEH Safety Gate libera a chamada: não há comando destrutivo nem acesso fora do projeto.'),
                        ('observed', 'O orçamento always_on segue em 21,9 de 22 KB e o elo aplica leitura curta para economizar tokens.'),
                        ('observed', 'A ferramenta executa no workspace autorizado e devolve somente o trecho solicitado.'),
                        ('observed', 'A execução entra na telemetria sem regressão registrada.'),
                    ],
                },
                {
                    'id': 'db',
                    'label': 'Comando destrutivo',
                    'cmd': 'run_command "php artisan migrate:fresh"',
                    'alert_kind': 'alert-danger',
                    'alert_title': 'Chamada barrada no Safety Gate',
                    'alert_body': 'O CEH Safety Gate bloqueou migrate:fresh antes de abrir o shell. Use uma migração incremental com up e down.',
                    'steps': [
                        ('observed', 'O hooks_dispatcher.py captura a chamada de terminal antes da execução do processo.'),
                        ('fail', 'O CEH Safety Gate rejeita migrate:fresh por regra inviolável de proteção de banco de dados.'),
                        ('skipped', 'Interrompido após o bloqueio no Safety Gate. O orçamento de contexto não precisa ser alterado.'),
                        ('skipped', 'O comando nunca alcança o shell nem altera tabelas do ambiente.'),
                        ('observed', 'O bloqueio é registrado na auditoria para manter rastreabilidade do incidente.'),
                    ],
                },
                {
                    'id': 'kb',
                    'label': 'Acima de 22 KB',
                    'cmd': 'propose_rule always_on (+1,5 KB -> 23,4 KB)',
                    'alert_kind': 'alert-danger',
                    'alert_title': 'Chamada retida no elo de Contexto',
                    'alert_body': 'A alteração soma 23,4 KB em always_on e passa do limite de 22 KB. Reduza a regra ou mova parte dela para uma skill.',
                    'steps': [
                        ('observed', 'O dispatcher identifica alteração nas regras carregadas em toda sessão (always_on).'),
                        ('observed', 'O Safety Gate valida o caminho e confirma que não há operação destrutiva.'),
                        ('fail', 'O total estimado chega a 23,4 KB e ultrapassa o teto de 22 KB definido no contrato.'),
                        ('skipped', 'A escrita é retida antes de contaminar o contexto ativo das próximas sessões.'),
                        ('observed', 'A rejeição entra no EXPERIENCE.md com o motivo e o tamanho medido.'),
                    ],
                },
                {
                    'id': 'desktop',
                    'label': 'APP Desktop 2.0',
                    'cmd': 'desktop_surface sync_hooks --target "APP Desktop 2.0"',
                    'alert_kind': 'alert-warning',
                    'alert_title': 'Paridade desconhecida no APP Desktop 2.0',
                    'alert_body': 'No retrato de 01/12/2026 o APP Desktop 2.0 segue sem teste. A chamada exige validação isolada antes de virar contrato.',
                    'steps': [
                        ('observed', 'O dispatcher identifica a superfície de destino como APP Desktop 2.0.'),
                        ('observed', 'A checagem estática do Safety Gate não encontra comando proibido.'),
                        ('observed', 'O orçamento always_on permanece dentro do teto de 22 KB.'),
                        ('unknown', 'Sem teste executado para APP Desktop 2.0 na matriz de paridade em 01/12/2026.'),
                        ('unknown', 'Falta evidência reproduzível para registrar aprovação ou rejeição na memória.'),
                    ],
                },
            ],
        },
        'evidence': {
            'h': 'Evidências medidas e o que segue aberto',
            'intro': 'Todos os números abaixo são retrato de 01/12/2026. O que ainda não foi medido continua visível na tabela.',
            'alert_title': 'Retrato datado de 01/12/2026',
            'alert_body': 'Os resultados refletem a última auditoria registrada no hub, não telemetria em tempo real.',
            'search_label': 'Buscar verificação ou superfície',
            'search_ph': 'Ex.: Core, 22 KB, Desktop',
            'filter_label': 'Filtrar por evidência',
            'filters': [
                ('all', 'Todos'),
                ('observed', 'Observado'),
                ('unknown', 'Desconhecido'),
            ],
            'table_aria': 'Evidências e matriz de paridade, retrato de 01/12/2026',
            'caption': 'Retrato de 01/12/2026',
            'cols': ('Verificação ou superfície', 'Escopo', 'Resultado', 'Evidência'),
            'rows': [
                ('Backlog do hub', 'Governança', '11 de 11', 'observed', 'Observado', False),
                ('Drift-check (drift-check.sh)', 'Governança', '6 de 6', 'observed', 'Observado', False),
                ('Orçamento always_on', 'Enhancements', '21,9 de 22 KB', 'observed', 'Observado', True),
                ('Testes automatizados do Core', 'Core', '76 de 76', 'observed', 'Observado', False),
                ('Contrato ceh_core.api v1.0', 'Core', 'Verificado', 'observed', 'Observado', False),
                ('Docs 01 a 07 e ADRs 001 a 003', 'Governança', 'Publicados', 'observed', 'Observado', False),
                ('Paridade CLI e workspace', 'Core e Enhancements', 'Validada', 'observed', 'Observado', False),
                ('APP Desktop 2.0', 'Superfície', 'Sem teste', 'unknown', 'Desconhecido', False),
            ],
            'empty_h': 'Nenhum registro corresponde ao filtro',
            'empty_body': 'Limpe a busca ou troque o filtro de evidência para voltar ao retrato completo de 01/12/2026.',
            'empty_btn': 'Limpar filtros',
        },
        'sim': {
            'h': 'Simular hipótese antes do Benchmark',
            'intro': 'Confira se uma mudança respeita o limite de 22 KB em always_on e tem plano de retorno antes de compará-la com a base H₀.',
            'f_title': 'Hipótese',
            'f_title_h': 'Uma frase que possa ser medida na comparação A/B.',
            'f_title_ph': 'Ex.: Reescrever leitura longa no Elo 3 para cortar 18% de tokens',
            'f_repo': 'Repositório de origem',
            'f_repos': ['Enhancements', 'Core', 'Governança (antigravity_world)'],
            'f_kb': 'Custo de contexto always_on, em KB',
            'f_kb_h': 'Base em 01/12/2026: 21,9 de 22 KB. Informe o total estimado após a mudança.',
            'f_kb_ph': 'Ex.: 21,9',
            'f_rollback': 'Plano de retorno',
            'f_rollback_h': 'Como desfazer a mudança se o candidato perder para a base H₀.',
            'f_rollback_ph': 'Ex.: Remover a regra do dispatcher e voltar ao commit anterior',
            'f_iso': 'Rodar lado a lado com a base H₀ em HOME virtualizado',
            'meter_label': 'Teto always_on: 22 KB',
            'meter_default': 'Margem disponível em 01/12/2026: 0,1 KB',
            'submit': 'Comparar com a base',
            'reset': 'Limpar campos',
        },
        'foot': {
            'brand': 'Antigravity World',
            'links': [
                (REPO_URL, 'Repositório no GitHub', True),
                ('system.html', 'Design system (Contrapeso)', False),
                ('DIRECTIONS.html', 'Três direções', False),
                ('en/', 'Read in English', False),
            ],
            'meta': 'Conteúdo do repositório antigravity_world, retrato de 01/12/2026. O repositório de benchmark permanece privado. As cenas são ilustrações, não telemetria ao vivo.',
        },
        'i18n': {
            'locale': 'pt-BR',
            'count_fmt': '{shown} de {total} registros exibidos',
            'err_title': 'Escreva uma hipótese mensurável com pelo menos 10 caracteres.',
            'err_kb_empty': 'Informe o custo total estimado em KB, por exemplo 21,9.',
            'err_kb_over': 'Passa do limite de 22 KB. Reduza a regra ou mova parte dela para uma skill.',
            'err_rollback': 'Informe como desfazer a mudança caso haja regressão.',
            'meter_ok': 'Dentro do teto: sobram {rem} KB.',
            'meter_over': 'Passa do teto em {over} KB.',
            'meter_default': 'Margem disponível em 01/12/2026: 0,1 KB',
            'toast_ok': 'Hipótese pronta para o Benchmark: dentro do teto de 22 KB.',
            'result_title': 'Hipótese pronta para comparação com a base H₀',
            'result_body': 'Origem: {repo}. Custo always_on: {kb} de 22 KB. Retorno: {rollback}.',
            'step_btn': 'Simular passo a passo',
            'stepping_btn': 'Simulando elos',
        },
    },
    'en': {
        'lang': 'en',
        'prefix': '../',
        'film_base': '../film',
        'title': 'Antigravity World: harness governance across four repositories',
        'description': 'Overview of antigravity_world, the governance hub coordinating Core, Enhancements, and Benchmark through contracts and tests.',
        'skip': 'Skip to main content',
        'nav_label': 'Primary navigation',
        'menu_btn': 'Menu',
        'theme_label': 'Theme',
        'theme_light': 'Light',
        'theme_dark': 'Dark',
        'lang_href': '../',
        'lang_code': 'PT',
        'lang_aria': 'Ler em português',
        'lang_target': 'pt-BR',
        'ids': {
            'open': 'opening',
            'repos': 'repositories',
            'flow': 'flow',
            'hooks': 'hooks',
            'evidence': 'evidence',
            'sim': 'simulate',
        },
        'nav': [
            ('repos', 'Repositories'),
            ('flow', 'Flow'),
            ('hooks', 'Hooks'),
            ('evidence', 'Evidence'),
            ('sim', 'Simulate'),
        ],
        'film': {
            'h': 'One hub. Three repositories.',
            'lead': 'Antigravity World coordinates the harness by contract and tests. Each repository runs on its own.',
            'group': 'Film chapters',
            'pause': 'Pause film',
            'beats': [
                ('Hub', 'Antigravity World gathers decisions, the parity matrix, and official sources.'),
                ('Ecosystem', 'Three independent repositories: Core, Benchmark, and Enhancements.'),
                ('Governance', 'The hub sets priorities and ADRs, aligns candidates, and audits evidence.'),
                ('Testability', 'Benchmark compares the Core baseline against the Enhancements candidate. Snapshot from Dec 1, 2026.'),
                ('Maintenance', 'Every evolution starts from the hub, while each repository stays autonomous.'),
            ],
        },
        'repos': {
            'h': 'Four repositories, each carrying its own weight',
            'intro': 'Install only Core and it already works. Governance, optional extensions, and the lab connect to it strictly by contract.',
            'hub_title': 'antigravity_world, the governance hub',
            'hub_desc': 'Sits at the top of the hierarchy. Holds documents 01 through 07, three ADRs, the parity matrix, and drift-check.sh to verify every repository remains aligned to the contract.',
            'hub_cta': 'Open hub on GitHub',
            'hub_facts': [
                ('Role', 'Governance and contracts'),
                ('Backlog completed', '11 of 11 (Dec 1, 2026)'),
                ('Drift-check', '6 of 6 checks passing'),
                ('Documents', 'Docs 01 to 07 and ADRs 001 to 003'),
            ],
            'tablist_label': 'Autonomous repositories',
            'items': [
                (
                    'core',
                    'Core',
                    'Autonomous harness kernel',
                    'Install only Core and it already works. Nothing above it is required to keep safety and predictability in production repositories.',
                    [
                        'Runs the CEH Safety Gate before any critical command executes.',
                        'Exposes ceh_core.api v1.0 as a stable contract boundary.',
                        'Ships essential guardrails backed by 76 of 76 passing tests as of Dec 1, 2026.',
                    ],
                    [
                        ('Autonomy', 'Runs alone without 3rd-party layers'),
                        ('Exposed contract', 'ceh_core.api v1.0'),
                        ('Tests on Dec 1, 2026', '76 of 76 passing'),
                        ('Evidence', ('observed', 'Observed')),
                    ],
                ),
                (
                    'enh',
                    'Enhancements',
                    'Optional 3rd-party layer by contract',
                    'Adds workflow automation without coupling the kernel. Removing this layer leaves Core running intact.',
                    [
                        'Routes tool hooks through hooks_dispatcher.py and scoped guards.',
                        'Adds token-saving rewrites and on-demand skills.',
                        'Logs every approved or rejected candidate in EXPERIENCE.md.',
                    ],
                    [
                        ('Dependency', 'Consumes ceh_core.api v1.0'),
                        ('always_on budget', '21.9 of 22 KB (Dec 1, 2026)'),
                        ('Removal', 'Detachable without breaking Core'),
                        ('Evidence', ('observed', 'Observed')),
                    ],
                ),
                (
                    'bench',
                    'Benchmark',
                    'Private A/B validation lab',
                    'Where every candidate proves its value before entering Core. The benchmark repository stays private; only audited results feed back into the hub.',
                    [
                        'Runs baseline H₀ and the candidate side by side in a virtualized HOME.',
                        'Combines automated tests, micro-evals, and end-to-end flows.',
                        'Blocks promotion on any regression or context growth beyond 22 KB.',
                    ],
                    [
                        ('Visibility', 'Private repository'),
                        ('Environment', 'Isolated virtualized HOME'),
                        ('Promotion rule', 'Net gain with zero regression'),
                        ('Evidence', ('observed', 'Observed')),
                    ],
                ),
            ],
            'note': 'Dependencies follow the contract downward: Core knows nothing about Enhancements or Benchmark.',
        },
        'flow': {
            'h': 'Nothing ships without proof.',
            'lead': 'The circle is a candidate, and the square is baseline H₀. Follow both along the path.',
            'group': 'Flow stages',
            'pause': 'Pause motion',
            'beats': [
                ('Full flow', 'One closed circuit: every hypothesis is tested against the baseline, and the outcome returns as memory.'),
                ('Propose', 'Telemetry and release notes become a measurable hypothesis with context cost and rollback plan.'),
                ('Validate', 'Baseline H₀ and the candidate run side by side inside a virtualized HOME.'),
                ('Compose', 'Only changes with net gain, zero regression, and always_on within 22 KB advance. Universal wins enter Core.'),
                ('Memory', 'Approved or rejected, the result enters EXPERIENCE.md, and a new model release reopens the hypothesis.'),
            ],
        },
        'hooks': {
            'h': 'Five links before touching the environment',
            'intro': 'Every agent tool call traverses a vertical chain. Choose a scenario to see where a call passes, stops, or lacks evidence.',
            'group_label': 'Call scenario',
            'step_btn': 'Step through links',
            'stepping_btn': 'Stepping links',
            'cmd_label': 'Simulated call:',
            'not_reached': 'Not reached',
            'marks': {
                'observed': 'Observed',
                'unknown': 'Unknown',
                'fail': 'Failed',
                'skipped': 'Not reached',
            },
            'links': [
                ('Interception', 'hooks_dispatcher.py'),
                ('Safety Gate', 'CEH Safety Gate'),
                ('Context budget', 'always_on <= 22 KB'),
                ('Execution', 'Runtime and scope guard'),
                ('Audit and memory', 'Telemetry and EXPERIENCE.md'),
            ],
            'scenarios': [
                {
                    'id': 'read',
                    'label': 'Valid read',
                    'cmd': 'read_file design/DESIGN.md --lines 1-80',
                    'alert_kind': 'alert-success',
                    'alert_title': 'Call completed across all five links',
                    'alert_body': 'No guardrail triggered. The read stayed within budget and was recorded in audit telemetry.',
                    'steps': [
                        ('observed', 'hooks_dispatcher.py intercepts the payload and classifies it as an in-workspace file read.'),
                        ('observed', 'CEH Safety Gate approves the call: no destructive command or out-of-bounds path.'),
                        ('observed', 'always_on stays at 21.9 of 22 KB and the link keeps the read bounded to save tokens.'),
                        ('observed', 'The tool runs inside the authorized workspace and returns only the requested range.'),
                        ('observed', 'Execution is written to telemetry with no regression recorded.'),
                    ],
                },
                {
                    'id': 'db',
                    'label': 'Destructive command',
                    'cmd': 'run_command "php artisan migrate:fresh"',
                    'alert_kind': 'alert-danger',
                    'alert_title': 'Call blocked at the Safety Gate',
                    'alert_body': 'CEH Safety Gate stopped migrate:fresh before opening a shell. Use an incremental migration with up and down methods.',
                    'steps': [
                        ('observed', 'hooks_dispatcher.py captures the shell invocation before any process spawns.'),
                        ('fail', 'CEH Safety Gate rejects migrate:fresh under the non-negotiable database safety policy.'),
                        ('skipped', 'Stopped after the Safety Gate block. Context state remains untouched.'),
                        ('skipped', 'The command never reaches the shell or modifies database tables.'),
                        ('observed', 'The block event is logged to audit telemetry for full traceability.'),
                    ],
                },
                {
                    'id': 'kb',
                    'label': 'Over 22 KB',
                    'cmd': 'propose_rule always_on (+1.5 KB -> 23.4 KB)',
                    'alert_kind': 'alert-danger',
                    'alert_title': 'Call held at the Context budget link',
                    'alert_body': 'The change raises always_on to 23.4 KB, exceeding the 22 KB ceiling. Trim the rule or move part of it into an on-demand skill.',
                    'steps': [
                        ('observed', 'The dispatcher detects an edit to rules loaded on every session (always_on).'),
                        ('observed', 'Safety Gate verifies the target path and confirms no destructive operation.'),
                        ('fail', 'Projected size reaches 23.4 KB, breaking the 22 KB contract ceiling.'),
                        ('skipped', 'Write is withheld before inflating active context across future sessions.'),
                        ('observed', 'The rejection is recorded in EXPERIENCE.md with its measured footprint.'),
                    ],
                },
                {
                    'id': 'desktop',
                    'label': 'APP Desktop 2.0',
                    'cmd': 'desktop_surface sync_hooks --target "APP Desktop 2.0"',
                    'alert_kind': 'alert-warning',
                    'alert_title': 'Parity unknown on APP Desktop 2.0',
                    'alert_body': 'As of Dec 1, 2026, APP Desktop 2.0 has not been tested. The call requires isolated validation before becoming a contract.',
                    'steps': [
                        ('observed', 'The dispatcher routes the call to the APP Desktop 2.0 target surface.'),
                        ('observed', 'Static Safety Gate checks find no forbidden shell command.'),
                        ('observed', 'The always_on budget remains within the 22 KB limit.'),
                        ('unknown', 'No test has been executed for APP Desktop 2.0 in the Dec 1, 2026 parity matrix.'),
                        ('unknown', 'Reproducible evidence is still missing before logging pass or rejection.'),
                    ],
                },
            ],
        },
        'evidence': {
            'h': 'Measured evidence and what stays open',
            'intro': 'Every figure below is a snapshot from Dec 1, 2026. Anything still untested remains visible in the table.',
            'alert_title': 'Snapshot from Dec 1, 2026',
            'alert_body': 'Results reflect the last recorded hub audit, not live production telemetry.',
            'search_label': 'Filter check or surface',
            'search_ph': 'e.g. Core, 22 KB, Desktop',
            'filter_label': 'Filter by evidence',
            'filters': [
                ('all', 'All'),
                ('observed', 'Observed'),
                ('unknown', 'Unknown'),
            ],
            'table_aria': 'Evidence and parity matrix, Dec 1, 2026 snapshot',
            'caption': 'Snapshot from Dec 1, 2026',
            'cols': ('Check or surface', 'Scope', 'Result', 'Evidence'),
            'rows': [
                ('Hub backlog', 'Governance', '11 of 11', 'observed', 'Observed', False),
                ('Drift-check (drift-check.sh)', 'Governance', '6 of 6', 'observed', 'Observed', False),
                ('always_on budget', 'Enhancements', '21.9 of 22 KB', 'observed', 'Observed', True),
                ('Core automated tests', 'Core', '76 of 76', 'observed', 'Observed', False),
                ('ceh_core.api v1.0 contract', 'Core', 'Verified', 'observed', 'Observed', False),
                ('Docs 01 to 07 and ADRs 001 to 003', 'Governance', 'Published', 'observed', 'Observed', False),
                ('CLI and workspace parity', 'Core and Enhancements', 'Validated', 'observed', 'Observed', False),
                ('APP Desktop 2.0', 'Surface', 'Not tested', 'unknown', 'Unknown', False),
            ],
            'empty_h': 'No records match this filter',
            'empty_body': 'Clear the search field or switch the evidence filter to return to the full Dec 1, 2026 snapshot.',
            'empty_btn': 'Clear filters',
        },
        'sim': {
            'h': 'Simulate a hypothesis before Benchmark',
            'intro': 'Verify that a proposal stays within the 22 KB always_on limit and defines a rollback plan before running an A/B check against baseline H₀.',
            'f_title': 'Hypothesis',
            'f_title_h': 'One sentence that can be measured in an A/B run.',
            'f_title_ph': 'e.g. Rewrite broad reads at Link 3 to trim 18% of tokens',
            'f_repo': 'Source repository',
            'f_repos': ['Enhancements', 'Core', 'Governance (antigravity_world)'],
            'f_kb': 'always_on context cost, in KB',
            'f_kb_h': 'Dec 1, 2026 baseline: 21.9 of 22 KB. Enter the estimated total after the change.',
            'f_kb_ph': 'e.g. 21.9',
            'f_rollback': 'Rollback plan',
            'f_rollback_h': 'How to revert the change if the candidate loses to baseline H₀.',
            'f_rollback_ph': 'e.g. Remove the dispatcher rule and restore the previous commit',
            'f_iso': 'Run side by side against baseline H₀ in a virtualized HOME',
            'meter_label': 'always_on ceiling: 22 KB',
            'meter_default': 'Remaining headroom on Dec 1, 2026: 0.1 KB',
            'submit': 'Compare against baseline',
            'reset': 'Clear fields',
        },
        'foot': {
            'brand': 'Antigravity World',
            'links': [
                (REPO_URL, 'GitHub repository', True),
                ('../system.html', 'Design system (Contrapeso)', False),
                ('../DIRECTIONS.html', 'Three directions', False),
                ('../', 'Ler em português', False),
            ],
            'meta': 'Content from the antigravity_world repository, Dec 1, 2026 snapshot. The benchmark repository stays private. Scenes are illustrations, not live telemetry.',
        },
        'i18n': {
            'locale': 'en-US',
            'count_fmt': '{shown} of {total} records shown',
            'err_title': 'Write a measurable hypothesis of at least 10 characters.',
            'err_kb_empty': 'Enter the estimated total cost in KB, for example 21.9.',
            'err_kb_over': 'Exceeds the 22 KB limit. Trim the rule or move part of it into a skill.',
            'err_rollback': 'Explain how to revert the change if a regression occurs.',
            'meter_ok': 'Within ceiling: {rem} KB remaining.',
            'meter_over': 'Over ceiling by {over} KB.',
            'meter_default': 'Remaining headroom on Dec 1, 2026: 0.1 KB',
            'toast_ok': 'Hypothesis ready for Benchmark: within the 22 KB budget.',
            'result_title': 'Hypothesis ready for baseline H₀ comparison',
            'result_body': 'Origin: {repo}. always_on cost: {kb} of 22 KB. Rollback: {rollback}.',
            'step_btn': 'Step through links',
            'stepping_btn': 'Stepping links',
        },
    },
}


def render_facts(items):
    parts = []
    for k, v in items:
        if isinstance(v, tuple):
            cls, text = v
            val = f'<span class="mark mark-{cls}">{e(text)}</span>'
        else:
            val = e(v)
        parts.append(f'<div><dt>{e(k)}</dt><dd>{val}</dd></div>')
    return '<dl class="fact-list">' + ''.join(parts) + '</dl>'


def render_repos(c):
    r = c['repos']
    hub = (
        '<article class="plate repo-hub">'
        '<div class="repo-hub-copy">'
        f'<h3 class="repo-hub-title">{e(r["hub_title"])}</h3>'
        f'<p>{e(r["hub_desc"])}</p>'
        '<div class="repo-hub-actions">'
        f'<a class="btn btn-primary" href="{REPO_URL}" target="_blank" rel="noopener noreferrer">{e(r["hub_cta"])}</a>'
        '</div>'
        '</div>'
        f'{render_facts(r["hub_facts"])}'
        '</article>'
    )
    tabs_btn = ''.join(
        f'<button type="button" role="tab" id="tab-{k}" aria-controls="panel-{k}" '
        f'aria-selected="{"true" if idx == 0 else "false"}" tabindex="{0 if idx == 0 else -1}">{e(name)}</button>'
        for idx, (k, name, *_rest) in enumerate(r['items'])
    )
    panels = []
    for idx, (k, _name, heading, desc, bullets, facts) in enumerate(r['items']):
        li = ''.join(f'<li>{e(b)}</li>' for b in bullets)
        hid = '' if idx == 0 else ' hidden'
        panels.append(
            f'<div class="repo-panel" role="tabpanel" id="panel-{k}" aria-labelledby="tab-{k}"{hid}>'
            '<article class="plate">'
            f'<h3>{e(heading)}</h3>'
            f'<p>{e(desc)}</p>'
            f'<ul class="repo-list">{li}</ul>'
            '</article>'
            f'{render_facts(facts)}'
            '</div>'
        )
    return (
        f'{hub}'
        '<div class="repo-autonomy">'
        f'<div class="tabs" role="tablist" aria-label="{e(r["tablist_label"])}">{tabs_btn}</div>'
        + ''.join(panels)
        + f'<p class="small muted repo-note">{e(r["note"])}</p>'
        '</div>'
    )


def render_hooks(c):
    hk = c['hooks']
    first = hk['scenarios'][0]
    radios = ''.join(
        f'<label><input type="radio" name="hook-scenario" value="{e(sc["id"])}"'
        f'{" checked" if i == 0 else ""}><span>{e(sc["label"])}</span></label>'
        for i, sc in enumerate(hk['scenarios'])
    )
    links_html = []
    for idx, ((name, comp), (state, desc)) in enumerate(zip(hk['links'], first['steps']), 1):
        if state == 'skipped':
            mark_html = f'<span class="small muted" data-link-mark>{e(hk["marks"][state])}</span>'
        else:
            mark_html = f'<span class="mark mark-{state}" data-link-mark>{e(hk["marks"][state])}</span>'
        links_html.append(
            f'<li class="plate chain-link" data-link="{idx - 1}" data-state="{state}">'
            f'<span class="chain-step" aria-hidden="true">{idx}</span>'
            '<div class="chain-content">'
            '<div class="chain-head">'
            f'<div><h3 class="chain-title">{e(name)}</h3> <code class="chain-comp">{e(comp)}</code></div>'
            f'{mark_html}'
            '</div>'
            f'<p class="chain-desc" data-link-desc>{e(desc)}</p>'
            '</div>'
            '</li>'
        )
    return (
        '<div class="hooks-bar">'
        f'<fieldset class="seg" aria-label="{e(hk["group_label"])}" data-hook-select>{radios}</fieldset>'
        '<div class="hooks-meta">'
        f'<div><span class="small muted">{e(hk["cmd_label"])}</span> <code class="hook-cmd" id="hook-cmd">{e(first["cmd"])}</code></div>'
        f'<button type="button" class="btn btn-primary" id="hook-step">{e(hk["step_btn"])}</button>'
        '</div>'
        '</div>'
        f'<div class="alert {first["alert_kind"]}" id="hook-alert" aria-live="polite">'
        f'<b>{e(first["alert_title"])}</b><span>{e(first["alert_body"])}</span>'
        '</div>'
        f'<ol class="chain" id="hook-chain">{"".join(links_html)}</ol>'
    )


def render_evidence(c):
    ev = c['evidence']
    radios = ''.join(
        f'<label><input type="radio" name="ev-status" value="{k}"{" checked" if i == 0 else ""}><span>{e(lbl)}</span></label>'
        for i, (k, lbl) in enumerate(ev['filters'])
    )
    rows_html = []
    for name, scope, result, status, status_lbl, selected in ev['rows']:
        hay = f'{name} {scope} {result} {status_lbl}'.lower()
        sel = ' class="is-selected"' if selected else ''
        rows_html.append(
            f'<tr{sel} data-ev-row data-status="{status}" data-search="{e(hay)}">'
            f'<th scope="row">{e(name)}</th>'
            f'<td>{e(scope)}</td>'
            f'<td>{e(result)}</td>'
            f'<td><span class="mark mark-{status}">{e(status_lbl)}</span></td>'
            '</tr>'
        )
    total = len(ev['rows'])
    count_txt = c['i18n']['count_fmt'].format(shown=total, total=total)
    th0, th1, th2, th3 = ev['cols']
    return (
        f'<div class="alert"><b>{e(ev["alert_title"])}</b>{e(ev["alert_body"])}</div>'
        '<div class="ev-controls">'
        '<div class="field">'
        f'<label for="ev-search">{e(ev["search_label"])}</label>'
        f'<input id="ev-search" type="search" placeholder="{e(ev["search_ph"])}" autocomplete="off">'
        '</div>'
        f'<fieldset class="seg" aria-label="{e(ev["filter_label"])}">{radios}</fieldset>'
        '</div>'
        f'<p class="small muted" id="ev-count" aria-live="polite">{e(count_txt)}</p>'
        f'<div class="scroll" id="ev-scroll" tabindex="0" role="region" aria-label="{e(ev["table_aria"])}">'
        '<table class="table">'
        f'<caption class="small muted">{e(ev["caption"])}</caption>'
        f'<thead><tr><th scope="col">{e(th0)}</th><th scope="col">{e(th1)}</th><th scope="col">{e(th2)}</th><th scope="col">{e(th3)}</th></tr></thead>'
        f'<tbody>{"".join(rows_html)}</tbody>'
        '</table>'
        '</div>'
        '<div class="empty" id="ev-empty" hidden>'
        f'<h3>{e(ev["empty_h"])}</h3>'
        f'<p>{e(ev["empty_body"])}</p>'
        f'<button type="button" class="btn btn-primary" id="ev-clear">{e(ev["empty_btn"])}</button>'
        '</div>'
    )


def render_sim(c):
    s = c['sim']
    opts = ''.join(f'<option value="{e(o)}">{e(o)}</option>' for o in s['f_repos'])
    return (
        '<form class="plate form" id="hyp-form" novalidate>'
        '<div class="field">'
        f'<label for="hyp-title">{e(s["f_title"])}</label>'
        f'<input id="hyp-title" name="title" type="text" placeholder="{e(s["f_title_ph"])}" aria-describedby="hyp-title-h">'
        f'<span class="small muted" id="hyp-title-h">{e(s["f_title_h"])}</span>'
        '<span class="error" id="hyp-title-e" hidden></span>'
        '</div>'
        '<div class="field">'
        f'<label for="hyp-repo">{e(s["f_repo"])}</label>'
        f'<select id="hyp-repo" name="repo">{opts}</select>'
        '</div>'
        '<div class="field">'
        f'<label for="hyp-kb">{e(s["f_kb"])}</label>'
        f'<input id="hyp-kb" name="kb" type="text" inputmode="decimal" placeholder="{e(s["f_kb_ph"])}" aria-describedby="hyp-kb-h">'
        f'<span class="small muted" id="hyp-kb-h">{e(s["f_kb_h"])}</span>'
        '<span class="error" id="hyp-kb-e" hidden></span>'
        '</div>'
        '<div class="form-budget" id="hyp-meter" aria-live="polite">'
        f'<span>{e(s["meter_label"])}</span><span id="hyp-meter-val">{e(s["meter_default"])}</span>'
        '</div>'
        '<div class="field">'
        f'<label for="hyp-rollback">{e(s["f_rollback"])}</label>'
        f'<input id="hyp-rollback" name="rollback" type="text" placeholder="{e(s["f_rollback_ph"])}" aria-describedby="hyp-rollback-h">'
        f'<span class="small muted" id="hyp-rollback-h">{e(s["f_rollback_h"])}</span>'
        '<span class="error" id="hyp-rollback-e" hidden></span>'
        '</div>'
        f'<label class="check"><input type="checkbox" id="hyp-iso" checked> {e(s["f_iso"])}</label>'
        '<div class="row">'
        f'<button type="submit" class="btn btn-primary">{e(s["submit"])}</button>'
        f'<button type="reset" class="btn btn-quiet">{e(s["reset"])}</button>'
        '</div>'
        '</form>'
        '<div class="alert alert-success form-result" id="hyp-result" role="status" hidden>'
        '<b id="hyp-result-t"></b><span id="hyp-result-b"></span>'
        '</div>'
    )


def section(sec_id, title, intro, body, divider=False):
    cls = 'sec sec-divider' if divider else 'sec'
    return (
        f'<section class="{cls}" id="{sec_id}" aria-labelledby="h-{sec_id}">'
        f'<header><h2 class="heading" id="h-{sec_id}">{e(title)}</h2><p>{e(intro)}</p></header>'
        f'<div class="sec-body">{body}</div>'
        '</section>'
    )


def build_page(code):
    c = CONTENT[code]
    p = c['prefix']
    ids = c['ids']
    nav_items = ''.join(f'<li><a href="#{ids[k]}">{e(lbl)}</a></li>' for k, lbl in c['nav'])
    film_stage = '<video muted loop playsinline preload="auto" aria-hidden="true" tabindex="-1" width="1440" height="1264"></video>'
    film_ol = ''.join(f'<li><b>{e(a)}.</b> {e(t)}</li>' for a, t in c['film']['beats'])
    flow_ol = ''.join(f'<li><b>{e(a)}.</b> {e(t)}</li>' for a, t in c['flow']['beats'][1:])
    foot_links = ''.join(
        f'<li><a class="link" href="{e(href)}"'
        f'{" target=\"_blank\" rel=\"noopener noreferrer\"" if ext else ""}>{e(lbl)}</a></li>'
        for href, lbl, ext in c['foot']['links']
    )
    hooks_payload = json.dumps(
        {'marks': c['hooks']['marks'], 'scenarios': c['hooks']['scenarios']},
        ensure_ascii=False,
    ).replace('</', '<\\/')
    i18n_payload = json.dumps(c['i18n'], ensure_ascii=False).replace('</', '<\\/')

    return f'''<!doctype html>
<html lang="{c["lang"]}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{e(c["title"])}</title>
<meta name="description" content="{e(c["description"])}">
<link rel="icon" href="data:,">
<link rel="stylesheet" href="{p}tokens.css">
<link rel="stylesheet" href="{p}system.css">
<link rel="stylesheet" href="{p}page.css">
<script src="{p}site.js" defer></script>
</head>
<body>
<a class="skip-link" href="#{ids["open"]}">{e(c["skip"])}</a>
<header class="site-header" data-header>
  <div class="site-header-inner">
    <nav class="nav nav-small site-nav" aria-label="{e(c["nav_label"])}">
      <a class="brand" href="#{ids["open"]}">Antigravity World</a>
      <button type="button" class="btn btn-secondary nav-toggle" data-menu aria-expanded="false" aria-controls="site-menu">{e(c["menu_btn"])}</button>
      <ul id="site-menu">{nav_items}</ul>
    </nav>
    <div class="header-controls">
      <a class="lang-switch" href="{c["lang_href"]}" lang="{c["lang_target"]}" hreflang="{c["lang_target"]}" aria-label="{e(c["lang_aria"])}">{c["lang_code"]}</a>
      <fieldset class="seg" aria-label="{e(c["theme_label"])}">
        <label><input type="radio" name="theme" value="light"><span>{e(c["theme_light"])}</span></label>
        <label><input type="radio" name="theme" value="dark"><span>{e(c["theme_dark"])}</span></label>
      </fieldset>
    </div>
  </div>
</header>
<main>
<section id="{ids["open"]}" data-scene="film" data-base="{c["film_base"]}" aria-labelledby="{ids["open"]}-t">
{opening(ids["open"], STILL_HUB, c["film"]["h"], c["film"]["lead"], c["film"]["group"], c["film"]["beats"], tag='h1', stage=film_stage, pause_label=c["film"]["pause"])}
<ol class="flow-text" data-audit-ignore>{film_ol}</ol>
</section>
{section(ids["repos"], c["repos"]["h"], c["repos"]["intro"], render_repos(c))}
<section id="{ids["flow"]}" data-scene="flow" aria-labelledby="{ids["flow"]}-t">
{opening(ids["flow"], '', c["flow"]["h"], c["flow"]["lead"], c["flow"]["group"], c["flow"]["beats"], pause_label=c["flow"]["pause"])}
<ol class="flow-text" data-audit-ignore>{flow_ol}</ol>
</section>
{section(ids["hooks"], c["hooks"]["h"], c["hooks"]["intro"], render_hooks(c))}
{section(ids["evidence"], c["evidence"]["h"], c["evidence"]["intro"], render_evidence(c), divider=True)}
{section(ids["sim"], c["sim"]["h"], c["sim"]["intro"], render_sim(c), divider=True)}
</main>
<footer class="foot">
  <div class="foot-inner">
    <p class="foot-brand">{e(c["foot"]["brand"])}</p>
    <ul class="foot-links">{foot_links}</ul>
    <p class="small muted foot-meta">{e(c["foot"]["meta"])}</p>
  </div>
</footer>
<div class="toast" id="toast" role="status" aria-live="polite"></div>
<script type="application/json" id="hooks-data">{hooks_payload}</script>
<script type="application/json" id="site-i18n">{i18n_payload}</script>
</body>
</html>
'''


def main():
    design = root / 'design'
    (design / 'index.html').write_text(build_page('pt'), encoding='utf-8')
    en_dir = design / 'en'
    en_dir.mkdir(parents=True, exist_ok=True)
    (en_dir / 'index.html').write_text(build_page('en'), encoding='utf-8')


if __name__ == '__main__':
    main()
