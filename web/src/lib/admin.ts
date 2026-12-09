/**
 * Menu do painel. Lista estática (sem imports) porque também é usada pelo
 * menu lateral, que roda no navegador.
 * Notícias, artesanato, cultura e juventude têm telas próprias.
 * Os demais slugs batem com lib/admin/resources.ts.
 */
export const adminSections = [
  {
    href: "/admin/noticias",
    title: "Notícias",
    description: "Publicar, editar e remover as notícias do portal.",
  },
  {
    href: "/admin/cultura",
    title: "Cultura",
    description: "Memória Viva, História, Língua, Tradições e Saberes e Calendário Cultural.",
  },
  {
    href: "/admin/juventude",
    title: "Juventude",
    description: "Publicações da juventude Terena, com imagens, fonte e data.",
  },
  {
    href: "/admin/mensagens",
    title: "Mensagens",
    description: "Ler e organizar as mensagens enviadas pelos formulários de contato.",
  },
  {
    href: "/admin/aldeias",
    title: "Aldeias",
    description: "Nome, município, ponto no mapa, descrição, audiodescrição e foto de cada aldeia.",
  },
  {
    href: "/admin/contatos-aldeia",
    title: "Contatos das aldeias",
    description: "Telefone, e-mail, endereço e horário de atendimento.",
  },
  {
    href: "/admin/eventos",
    title: "Eventos",
    description: "Feiras, oficinas e celebrações exibidos no portal.",
  },
  {
    href: "/admin/projetos",
    title: "Projetos",
    description: "Iniciativas da comunidade e sua situação.",
  },
  {
    href: "/admin/artesanato",
    title: "Artesanato",
    description: "Peças de artesanato Terena, com categoria, fotos e fonte.",
  },
  {
    href: "/admin/tipos-conteudo",
    title: "Tipos de conteúdo",
    description: "Classificação dos conteúdos e subcategorias (ex.: as categorias da Cultura).",
  },
  {
    href: "/admin/configuracoes",
    title: "Configurações",
    description: "E-mail, telefone, endereço e redes sociais do rodapé e da página de contato.",
  },
  {
    href: "/admin/logs",
    title: "Logs e auditoria",
    description: "Quem incluiu, alterou ou excluiu cada registro, erros e acessos ao painel.",
  },
] as const;
