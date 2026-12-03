<div align="center">

# Kaique Lopes — Portfólio

**Desenvolvedor front-end e designer de interfaces · Lopes Tecnologia**

Interfaces modernas, responsivas e bem construídas, em HTML, CSS e JavaScript puro.

[**Ver ao vivo →**](https://okaiquelopes.vercel.app)

![HTML5](https://img.shields.io/badge/HTML5-111?style=flat&logo=html5&logoColor=E34F26)
![CSS3](https://img.shields.io/badge/CSS3-111?style=flat&logo=css3&logoColor=1572B6)
![JavaScript](https://img.shields.io/badge/JavaScript-111?style=flat&logo=javascript&logoColor=F7DF1E)
![Vercel](https://img.shields.io/badge/Deploy-Vercel-111?style=flat&logo=vercel&logoColor=white)

</div>

<!-- Troque pelo print real do site: salve em /assets/preview.png -->
![Preview do portfólio](./assets/preview.png)

---

## Sobre

Portfólio de **Kaique Lopes**, desenvolvedor e designer de interfaces de São Miguel Arcanjo, SP, e da **Lopes Tecnologia**, minha marca de serviços. O site apresenta quem eu sou, os projetos que já entreguei e como eu trabalho, e deixa o cliente pedir um orçamento direto pelo WhatsApp.

Sem framework, sem build step: tudo feito na mão, com foco em performance, acessibilidade e mobile-first.

## Seções

- **Hero e retrato**: apresentação em texto sobre preto; ao rolar, a foto sobe até ocupar a tela e a frase se acende palavra por palavra
- **Sobre**: quem eu sou e no que atuo (Knob Tecnologia e Casa OPOCA)
- **Projetos**: mosaico com 6 trabalhos recentes; cada cartão abre um modal com detalhes e link para o site no ar
- **Processo**: as 6 etapas, do briefing ao suporte, com a etapa ativa destacada conforme a rolagem
- **Casa OPOCA** ("Um pouco além do código"): trajetória, trabalho coletivo e cultura, em cartões que se empilham ao rolar
- **Depoimentos**
- **FAQ**
- **Orçamento**: formulário em 4 passos que monta a mensagem e abre o WhatsApp
- **Contato**: e-mail, WhatsApp, LinkedIn, GitHub, Instagram e currículo

## Detalhes de interface

- **Paleta de comandos** (`Ctrl/⌘ + K`): busca por seções, projetos e ações (ver e baixar currículo, copiar e-mail, abrir redes)
- **Visualizador de currículo** em modal, com zoom e download. O pdf.js só é carregado quando o currículo é aberto
- **Navegação em "dock" flutuante** com indicador que desliza até a seção atual
- **Movimento guiado pela rolagem**, desligado automaticamente com `prefers-reduced-motion`
- **Acessibilidade**: link "Pular para o conteúdo", foco visível, `<dialog>` nativo nos modais, `aria-live` nos avisos e no passo do formulário

## Stack

| Camada | Tecnologia |
| --- | --- |
| Marcação | HTML5 semântico |
| Estilo | CSS3 (variáveis, Grid, Flexbox, media queries) |
| Lógica | JavaScript vanilla (ES6+) |
| Tipografia | Inter (Google Fonts) |
| Currículo | pdf.js, carregado sob demanda |
| Hospedagem | Vercel |

## Identidade visual

Preto e branco, uma única família tipográfica e seções que alternam entre fundo escuro, cinza-claro e branco.

| Cor | Hex |
| --- | --- |
| Preto | `#000000` |
| Cinza-claro (fundo) | `#F5F5F7` |
| Grafite (texto e cartões) | `#1D1D1F` |
| Cinza (texto secundário) | `#6E6E73` |
| Branco | `#FFFFFF` |

## Rodando localmente

```bash
git clone https://github.com/oKaiquelopes/<nome-do-repositorio>.git
cd <nome-do-repositorio>

# Opção 1: abrir o index.html direto no navegador
# Opção 2: servidor local (recomendado)
npx serve .
```

> O visualizador de currículo usa `import()` e precisa de servidor local. Abrindo o `index.html` direto (`file://`), ele cai no fallback e abre o PDF em nova aba.

## Estrutura

```
.
├── index.html
├── script.js
├── css/
│   ├── style.css
│   └── imgs/            # fotos, prints dos projetos e logo
└── docs/
    └── Kaique-Lopes-CV.pdf
```

## Personalizando

- **Projetos**: o cartão fica no `index.html` (seção `#projetos`) e o texto do modal no objeto `PROJECTS`, no `script.js`. O `data-project` do cartão precisa bater com a chave do objeto
- **WhatsApp e e-mail**: números e endereços aparecem no `index.html` e no `script.js` (paleta de comandos e formulário de orçamento)
- **Currículo**: substitua `docs/Kaique-Lopes-CV.pdf` mantendo o nome do arquivo

---

<div align="center">

Feito por [Kaique Lopes](https://github.com/oKaiquelopes) · [Instagram](https://www.instagram.com/kaique.exe/) · [LinkedIn](https://www.linkedin.com/in/kaique-lopes-779450263/)

</div>
