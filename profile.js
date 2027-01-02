const PERFIL = {
  nome: "Igor Roberto Lima",
  cargo: "Microsoft Server | Entra ID e Intune | 1x AWS Certified | GCP",
  localizacao: "São Paulo, Brasil",
  bio: `💡 Profissional de Suporte Técnico com 5 anos de experiência em ambientes corporativos, apaixonado por tecnologia, automação e melhoria contínua.

Atuo no Service Desk envolvendo suporte presencial e remoto, administração de Windows 10/11, Microsoft 365, Active Directory, redes (IP, DNS, DHCP) e ferramentas de ITSM. Ao longo da minha trajetória, desenvolvi um forte olhar analítico, sempre buscando entregar um atendimento de qualidade e garantir a estabilidade dos ambientes de TI.

Tenho como diferencial a criação de scripts em PowerShell e BAT, utilizados para automatizar abertura de chamados, padronizar máquinas recém-formatadas e acelerar processos operacionais, como upgrades do Windows 10 para o 11. Essas iniciativas me permitiram reduzir tempo de suporte e aumentar a eficiência das equipes com as quais trabalhei.

Sou certificado em AWS (CLF‑C02) e sigo evoluindo em áreas de Infraestrutura e DevOps, unindo minha experiência prática em suporte com automação e boas práticas de tecnologia.
Acredito que tecnologia é um ciclo de aprendizado contínuo, e por isso compartilho aqui no LinkedIn meus avanços, estudos e projetos.

Se você também valoriza inovação, melhoria de processos e colaboração, vamos trocar ideias! 🚀`,
  links: [
    { label: "LinkedIn", url: "https://www.linkedin.com/in/igorroberto-tech" },
    // { label: "GitHub", url: "https://github.com/" }
  ],
  curriculo: "curriculo.pdf", // <-- nome do seu arquivo PDF na mesma pasta do site

  // EXPERIENCE
  experiencias: [
    {
      empresa: "Tech2Work",
      sigla: "T2W",
      tipo: "Full-time",
      local: "São Paulo, Brazil • On-site",
      cargos: [
        {
          titulo: "Junior Analyst Help Desk",
          periodo: "May 2025 - Present • 1 yr 8 mos",
          bullets: [
            "Suporte técnico presencial e remoto aos usuários de 22 filiais.",
            "Criação e gerenciamento de usuários no Active Directory.",
            "Atendimento via FreshService: abertura, registro, análise e encerramento de chamados seguindo SLA.",
            "Suporte a aplicativos corporativos e ao sistema TOTVS/WinThor.",
            "Diagnóstico e manutenção de impressoras, desktops, notebooks e rede Wi-Fi.",
            "Atualização e configuração de sistemas Windows 10/11 e Microsoft 365.",
            "Controle e atualização de inventário de ativos de TI.",
            "Configuração de Access Point."
          ],
          subtitulo: "Automação e Melhoria de Processos:",
          subBullets: [
            "Criação de scripts BAT para automatizar abertura de chamados, reduzindo tempo de atendimento inicial.",
            "Desenvolvimento de BAT para atualização automática do Windows 10 para Windows 11.",
            "Padronização de máquinas recém-formatadas por meio de scripts PowerShell (instalações, permissões, configurações de sistema)."
          ]
        }
      ]
    },
    {
      empresa: "FT Consult",
      sigla: "FT",
      tipo: "2 yrs 5 mos",
      local: "São Paulo, São Paulo, Brazil • On-site",
      cargos: [
        {
          titulo: "Junior Analyst Help Desk",
          periodo: "Full-time • Nov 2023 - Apr 2025 • 1 yr 6 mos",
          bullets: []
        },
        {
          titulo: "Help Desk Intern",
          periodo: "Internship • Dec 2022 - Nov 2023 • 1 yr",
          bullets: [
            "Suporte de TI para uma carteira de 44 empresas.",
            "Instalação, configuração e atualização de Windows, softwares corporativos e educacionais.",
            "Diagnóstico e solução de problemas de rede (IP, DNS, DHCP, VPN, Wi-Fi).",
            "Manutenção preventiva e corretiva de computadores e impressoras.",
            "Controle e inventário de ativos de TI.",
            "Atendimento multicanal (Desk Manager, e-mail, telefone) com foco em cumprimento de SLA.",
            "Instalação e gerenciamento de certificados digitais."
          ],
          skills: "Microsoft Office, Computer Networking e +14 skills"
        }
      ]
    },
    {
      empresa: "Builders Educação Bilíngue",
      sigla: "BEB",
      tipo: "Internship",
      local: "São Paulo, São Paulo, Brazil • On-site",
      cargos: [
        {
          titulo: "Help Desk Intern",
          periodo: "Jul 2021 - Nov 2022 • 1 yr 5 mos",
          resumo: "Responsável por suporte a professores e alunos, manutenção de hardware e G-Suite.",
          subtitulo: "Principais Realizações:",
          bullets: [
            "Prestar suporte técnico diário a professores, alunos e equipe administrativa para problemas de hardware e software (computadores, notebooks, tablets, impressoras, projetores, lousas digitais).",
            "Diagnosticar e solucionar problemas de conectividade de rede e Wi-Fi.",
            "Realizar manutenção preventiva e corretiva em todos os equipamentos de TI da escola.",
            "Instalar, configurar e atualizar sistemas operacionais e softwares educacionais (como o pacote Google Workspace for Education).",
            "Gerenciar contas de usuário e permissões em plataformas de aprendizado (Google Classroom, Microsoft Teams ou softwares específicos da escola).",
            "Controlar o inventário de todos os ativos de TI, registrando equipamentos, licenças de software e histórico de manutenção.",
            "Apoiar eventos escolares que exigem tecnologia, como apresentações, reuniões de pais ou aulas online ao vivo."
          ],
          skills: "Microsoft Excel, Google Workspace e +3 skills"
        }
      ]
    }
  ],

  // EDUCATION
  educacao: [
    {
      instituicao: "Estácio",
      sigla: "EST",
      curso: "Bachelor's degree, Computer Software Engineering",
      periodo: "Jan 2025 – Dec 2027",
      detalhes: []
    },
    {
      instituicao: "FIAP",
      sigla: "FIAP",
      curso: "Mastering Python",
      periodo: "Nov 2024 – Apr 2025",
      detalhes: [
        "Módulo 1 – Python Fundamentals",
        "Módulo 2 – Database Integration",
        "Módulo 3 – Responsive Web Development",
        "Módulo 4 – Full Stack Development",
        "Módulo 5 – DevOps and Cloud Computing"
      ]
    },
    {
      instituicao: "Estácio",
      sigla: "EST",
      curso: "Tecnólogo, Ciência de Dados",
      periodo: "Jun 2022 – Dec 2024",
      detalhes: []
    },
    {
      instituicao: "CNA Idiomas",
      sigla: "CNA",
      curso: "English Language and Literature, General",
      periodo: "Jan 2015 – Dec 2020",
      detalhes: [
        "Grade: Advanced",
        "Studying for FCE (Cambridge examination)"
      ]
    }
  ],

  // LICENSES & CERTIFICATIONS (coloque seus links reais no campo "link")
  certificacoes: [
    {
      nome: "Big Data and Analytics",
      emissor: "FIAP",
      sigla: "FIAP",
      logo: "img/icons/fiap.png",
      data: "Issued Sep 2025",
      credencialId: "",
      skills: "",
      link: "#" // <-- cole o link do certificado aqui
    },
    {
      nome: "AWS Certified Cloud Practitioner",
      emissor: "Amazon Web Services (AWS)",
      sigla: "AWS",
      logo: "img/icons/aws.jpg",
      data: "Issued Feb 2025 • Expires Feb 2028",
      credencialId: "",
      skills: "",
      link: "#" // <-- cole o link do Credly / certificado aqui
    },
    {
      nome: "Mastering Python",
      emissor: "FIAP",
      sigla: "FIAP",
      logo: "img/icons/fiap.png",
      data: "Issued Nov 2024",
      credencialId: "EF189549-FBD8-47D4-97EA-85CA5FB31A13",
      skills: "",
      link: "#" // <-- cole o link do certificado aqui
    },
    {
      nome: "[NEW] Ultimate AWS Certified Cloud Practitioner CLF-C02",
      emissor: "Udemy",
      sigla: "UD",
      logo: "img/icons/udemy.png",
      data: "Issued May 2024",
      credencialId: "UC-8573c111-87c1-48a3-ba6a-91c90208f15d",
      skills: "",
      link: "#" // <-- cole o link do certificado aqui
    },
    {
      nome: "Lei Geral de Proteção de Dados (LGPD)",
      emissor: "Fundação Bradesco",
      sigla: "FB",
      logo: "img/icons/bradesco.jpg",
      data: "Issued Feb 2024",
      credencialId: "519AFB82-5377-48E2-9B83-3BF5C2AE5D66",
      skills: "General Data Protection Regulation (GDPR)",
      link: "#" // <-- cole o link do certificado aqui
    },
    {
      nome: "ISO 27001: Curso completo para certificação EXIN ISFS!",
      emissor: "Udemy",
      sigla: "UD",
      logo: "img/icons/udemy.png",
      data: "Issued Jan 2024",
      credencialId: "UC-4fc75988-3060-4a50-9719-e8598939ac1c",
      skills: "ISO 27001, Information Security",
      link: "#" // <-- cole o link do certificado aqui
    }
  ]
};