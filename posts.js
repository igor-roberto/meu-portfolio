const POSTS = [
  {
    id: "terraform-01-site-estatico-s3",
    categoria: "Terraform",
    titulo: "Terraform #01 — Subindo um site estático no Amazon S3",
    resumo: `Aprenda passo a passo a hospedar um site estático no Amazon S3 usando Terraform: providers, bucket com nome único, liberação de acesso público, bucket policy, upload automático dos arquivos HTML, outputs e cuidados no destroy.`,
    data: "Dez 2026",
    tempoLeitura: "7 min",
    conteudo: `
      <p>Neste tutorial vamos construir nosso primeiro projeto prático na AWS com Terraform: provisionar toda a infraestrutura para colocar um <strong>site estático no ar usando o Amazon S3</strong>, 100% via código (Infraestrutura como Código — IaC).</p>
      <p>Ao final deste passo a passo, você terá:</p>
      <ul>
        <li>Um bucket S3 com nome único gerado automaticamente;</li>
        <li>Acesso público liberado com uma política restrita apenas para leitura de objetos;</li>
        <li>Hospedagem de site estático configurada com página inicial (<code>index.html</code>) e página de erro (<code>error.html</code>);</li>
        <li>Upload automático dos arquivos HTML via Terraform (sem trabalho manual no console);</li>
        <li>O endpoint público do site exibido diretamente no terminal via <code>output</code>.</li>
      </ul>
      <p>📌 <strong>Pré-requisito:</strong> antes de começar, certifique-se de já ter o Terraform e a AWS CLI configurados na sua máquina. Se ainda não fez isso, confira primeiro o post <a href="#terraform-00-configurando-o-aws" data-open-post="terraform-00-configurando-o-aws">Terraform #00 — Configurando o AWS</a>.</p>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>1. Estrutura de pastas do projeto</h3>
      <p>Para manter o projeto limpo e fácil de manter, separamos as configurações por responsabilidade — <strong>providers</strong>, <strong>recursos do S3</strong> e <strong>outputs</strong> — além de uma pasta <code>build/</code> para guardar as páginas HTML:</p>
      <pre>07-s3/
├── providers.tf
├── s3.tf
├── outputs.tf
└── build/
    ├── index.html
    └── error.html</pre>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>2. Configurando os Providers (<code>providers.tf</code>)</h3>
      <p>Começamos declarando a versão do Terraform e os <em>providers</em> necessários. Além do provider oficial da <strong>AWS</strong>, vamos incluir o provider <strong>random</strong> para gerar um sufixo aleatório no nome do bucket S3.</p>
      <pre>terraform {
  required_version = "~&gt; 1.15.0"
  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~&gt;5.0"
    }

    random = {
      source  = "hashicorp/random"
      version = "~&gt; 3.0"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}</pre>
      <ul>
        <li><code>hashicorp/aws</code>: provider oficial para provisionar e gerenciar serviços na AWS.</li>
        <li><code>hashicorp/random</code>: gera identificadores aleatórios para evitar conflito de nomes globais no S3.</li>
        <li><code>region = "us-east-1"</code>: define a região onde o bucket será criado (você pode ajustar para a região que preferir).</li>
      </ul>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>3. Criando os arquivos HTML do site (<code>build/</code>)</h3>
      <p>Dentro da pasta <code>build/</code>, crie dois arquivos HTML simples: o <code>index.html</code> (página principal do site) e o <code>error.html</code> (exibido automaticamente pelo S3 quando alguém tenta acessar uma página inexistente).</p>
      <p><strong><code>build/index.html</code></strong></p>
      <pre>&lt;!doctype html&gt;
&lt;html&gt;

&lt;head&gt;
    &lt;title&gt;Our Funky HTML Page&lt;/title&gt;
    &lt;meta name="description" content="Our first page"&gt;
    &lt;meta name="keywords" content="html tutorial template"&gt;
&lt;/head&gt;

&lt;body&gt;
    Content goes here.
&lt;/body&gt;

&lt;/html&gt;</pre>
      <p><strong><code>build/error.html</code></strong></p>
      <pre>&lt;!doctype html&gt;
&lt;html&gt;

&lt;head&gt;
    &lt;title&gt;Our Funky HTML Page&lt;/title&gt;
    &lt;meta name="description" content="Our first page"&gt;
    &lt;meta name="keywords" content="html tutorial template"&gt;
&lt;/head&gt;

&lt;body&gt;
    error page
&lt;/body&gt;

&lt;/html&gt;</pre>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>4. Provisionando o Bucket S3 e configurando o site (<code>s3.tf</code>)</h3>
      <p>Agora vamos montar o arquivo <code>s3.tf</code> parte por parte, entendendo o papel de cada recurso.</p>
      <p>🔎 <strong>Dica de estudo:</strong> todos os argumentos usados nos recursos abaixo vêm diretamente da documentação oficial no <strong>Terraform Registry</strong> (na seção <em>Argument Reference</em> do provider <code>hashicorp/aws</code>). Acostumar-se a consultar o Registry facilita muito quando você precisa configurar novos serviços.</p>

      <h4>4.1 Gerando um nome único e criando o bucket</h4>
      <p>No Amazon S3, o nome de um bucket precisa ser <strong>globalmente único</strong> em toda a AWS — se outra conta já usar aquele nome, a criação falha. Para resolver isso, combinamos o recurso <code>random_id</code> (em formato hexadecimal) com o <code>aws_s3_bucket</code>:</p>
      <pre>resource "random_id" "gerar-bucket" {
  byte_length = 6
}

resource "aws_s3_bucket" "static_website" {
  bucket = "aleatorio-\${random_id.gerar-bucket.hex}"
}</pre>

      <h4>4.2 Desativando o Public Access Block</h4>
      <p>Por segurança, a AWS bloqueia qualquer acesso público em buckets recém-criados. Como queremos servir páginas HTML publicamente na internet, precisamos desativar as quatro travas usando o recurso <code>aws_s3_bucket_public_access_block</code>:</p>
      <pre>resource "aws_s3_bucket_public_access_block" "static_website" {
  bucket                  = aws_s3_bucket.static_website.id
  block_public_acls       = false
  block_public_policy     = false
  ignore_public_acls      = false
  restrict_public_buckets = false
}</pre>

      <h4>4.3 Criando a Bucket Policy de leitura pública</h4>
      <p>Apenas desativar o bloqueio público não libera os arquivos: precisamos anexar uma política (<code>aws_s3_bucket_policy</code>) permitindo que qualquer visitante (<code>Principal = "*"</code>) execute somente a ação <code>s3:GetObject</code> nos objetos do bucket. Assim, as pessoas conseguem abrir as páginas HTML, mas <strong>não</strong> conseguem listar o conteúdo do bucket nem escrever/excluir arquivos.</p>
      <p>Note também o uso da função <code>jsonencode(...)</code> — escrevemos a política em sintaxe HCL e o Terraform converte para JSON nos bastidores — e a referência direta a <code>\${aws_s3_bucket.static_website.arn}/*</code>, que é muito mais limpa do que montar o ARN manualmente:</p>
      <pre>resource "aws_s3_bucket_policy" "static_website_public_read" {
  bucket = aws_s3_bucket.static_website.id

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [
      {
        Sid       = "PublicReadGetObject"
        Effect    = "Allow"
        Principal = "*"
        Action    = "s3:GetObject"
        Resource  = "\${aws_s3_bucket.static_website.arn}/*"
      }
    ]
  })
}</pre>
      <p>⚠️ <strong>Atenção ao erro <code>AccessDenied</code> no primeiro apply:</strong> às vezes, mesmo com permissões de administrador (<code>s3:PutBucketPolicy</code> no IAM), a AWS pode retornar <code>AccessDenied</code> na primeira tentativa por uma condição de corrida (<em>race condition</em>), caso a policy seja aplicada antes de o desbloqueio público propagar. Para evitar isso, você pode adicionar uma dependência explícita <code>depends_on = [aws_s3_bucket_public_access_block.static_website]</code> no bloco da policy (ou simplesmente rodar <code>terraform apply</code> novamente).</p>

      <h4>4.4 Ativando a hospedagem de site estático</h4>
      <p>Com o recurso <code>aws_s3_bucket_website_configuration</code>, transformamos o bucket em um site estático definindo qual arquivo responde na raiz (<code>index_document</code>) e qual arquivo é devolvido em rotas inexistentes (<code>error_document</code>):</p>
      <pre>resource "aws_s3_bucket_website_configuration" "static_website" {
  bucket = aws_s3_bucket.static_website.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "error.html"
  }
}</pre>

      <h4>4.5 Fazendo upload dos arquivos HTML via Terraform</h4>
      <p>Embora seja possível subir os arquivos manualmente pelo console da AWS, isso gera trabalho repetitivo e não funciona bem em pipelines de <strong>CI/CD</strong>. Por isso, usamos o recurso <code>aws_s3_object</code> para que o próprio Terraform envie e gerencie os arquivos do site:</p>
      <pre>resource "aws_s3_object" "index_html" {
  bucket       = aws_s3_bucket.static_website.id
  key          = "index.html"
  source       = "build/index.html"
  etag         = filemd5("build/index.html")
  content_type = "text/html"
}

resource "aws_s3_object" "error_html" {
  bucket       = aws_s3_bucket.static_website.id
  key          = "error.html"
  source       = "build/error.html"
  etag         = filemd5("build/error.html")
  content_type = "text/html"
}</pre>
      <p>Dois detalhes fundamentais nesse bloco:</p>
      <ul>
        <li><code>etag = filemd5("build/index.html")</code>: gera o hash MD5 do arquivo local. Sempre que você editar o HTML e rodar <code>terraform apply</code>, o Terraform detecta a alteração e atualiza o objeto no S3 automaticamente.</li>
        <li><code>content_type = "text/html"</code>: garante que o navegador renderize a página como HTML em vez de tentar fazer download do arquivo.</li>
      </ul>
      <p><em>(Obs.: para dois arquivos, declarar dois blocos <code>aws_s3_object</code> mantém o código simples e legível; em sites maiores, o Terraform também permite fazer upload de múltiplos arquivos dinamicamente com um único recurso.)</em></p>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>5. Expondo o link do site automaticamente (<code>outputs.tf</code>)</h3>
      <p>Em vez de abrir o console da AWS, entrar em <em>Propriedades</em> do bucket e rolar até o final para achar o link do site, é uma boa prática declarar um arquivo <code>outputs.tf</code> expondo o <code>website_endpoint</code> da configuração do site:</p>
      <pre>output "static_website_endpoint" {
  value = aws_s3_bucket_website_configuration.static_website.website_endpoint
}</pre>
      <p>Isso também é muito útil em ambientes de <strong>CI/CD</strong>, pois qualquer etapa posterior consegue recuperar o endereço usando o comando <code>terraform output static_website_endpoint</code>.</p>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>6. Executando o Terraform na prática</h3>
      <p>Abra o terminal dentro da pasta do projeto e siga esta sequência de comandos:</p>
      <pre># 1. Formata e padroniza os arquivos .tf (funciona mesmo antes do init!)
terraform fmt

# 2. Inicializa o projeto e baixa os providers (aws e random)
terraform init

# 3. Confere o plano de execução antes de criar qualquer recurso
terraform plan

# 4. Provisiona tudo na AWS (digite "yes" para confirmar)
terraform apply</pre>
      <p>Ao finalizar o <code>terraform apply</code>, o Terraform exibirá a URL pronta para uso no terminal:</p>
      <pre>Outputs:

static_website_endpoint = "aleatorio-xxxxxxxxxxxx.s3-website-us-east-1.amazonaws.com"</pre>
      <p>Se quiser consultar apenas esse valor depois, basta rodar:</p>
      <pre>terraform output static_website_endpoint</pre>
      <p>Agora copie o endereço e abra no navegador (usando <code>http://</code>):</p>
      <ul>
        <li>Na raiz da URL, o S3 entrega automaticamente o seu <code>index.html</code>;</li>
        <li>Ao acessar qualquer rota inexistente (por exemplo, <code>/pagina-que-nao-existe.html</code>), o S3 devolve o seu <code>error.html</code>.</li>
      </ul>

      <h4>Limpando o ambiente com <code>terraform destroy</code></h4>
      <p>Quando terminar os testes, remova todos os recursos para evitar custos desnecessários na sua conta AWS:</p>
      <pre>terraform destroy</pre>
      <p>💡 <strong>Por que subir os arquivos via Terraform ajuda até no <code>destroy</code>?</strong> Na AWS, não é possível excluir um bucket S3 que ainda contenha objetos. Se os arquivos tivessem sido enviados manualmente pelo console, o <code>terraform destroy</code> falharia até você esvaziar o bucket na mão. Como gerenciamos tudo via <code>aws_s3_object</code>, o Terraform entende as dependências e apaga os arquivos primeiro, removendo o bucket por último automaticamente!</p>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h4><strong>Conclusão</strong></h4>
      <p>Com apenas três arquivos <code>.tf</code> e dois HTMLs conseguimos automatizar do zero a publicação de um site estático no Amazon S3 — reprodutível, versionável e pronto para evoluir para um fluxo de CI/CD.</p>
      <p>← Voltar para o passo anterior: <a href="#terraform-00-configurando-o-aws" data-open-post="terraform-00-configurando-o-aws">Terraform #00 — Configurando o AWS</a></p>
    `,
    videos: [],
    cursos: [
      { titulo: "Curso Udemy — Terraform: The Complete Guide from Beginner to Expert", url: "https://www.udemy.com/course/mastering-terraform-beginner-to-expert/" },
      { titulo: "Terraform Registry — aws_s3_bucket_website_configuration", url: "https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_website_configuration" },
      { titulo: "Terraform Registry — aws_s3_bucket_public_access_block", url: "https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_public_access_block" },
      { titulo: "Documentação AWS — Hosting a static website using Amazon S3", url: "https://docs.aws.amazon.com/AmazonS3/latest/userguide/WebsiteHosting.html" }
    ]
  },
    {
    id: "terraform-00-configurando-o-aws",
    categoria: "Terraform",
    titulo: "Terraform #00 — Configurando o AWS",
    resumo: `Neste artigo, vamos aprender a configurar o AWS para que ele converse com o Terraform.`,
    data: "Dez 2026",
    tempoLeitura: "3 min",
    conteudo: `
    
<h4> Primeiro de tudo, instale o Terraform <a href="https://developer.hashicorp.com/terraform/install" target="_blank" rel="noopener">(site oficial)</a></h4>
      <p>Realize o download do arquivo > Vá ao disco local c crie uma pasta com o nome terraform e mova o arquivo terraform.exe para essa pasta.</p>
      <img src="img/img1.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
      <p class="img-caption">Pesquise por essa opção no seu windows</p>
      <img src="img/img2.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
      <p class="img-caption">Vá em váriaveis de Ambiente</p>
      <img src="img/img3.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
      <p class="img-caption">Dê um duplo clique em PATH</p>
      <img src="img/img4.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
      <p class="img-caption">Clique em NOVO e digite o caminho da pasta que contem o arquivo terraform.exe, no meu caso coloquei no disco local C. Depois só dar um OK</p>
      <div class="post-divider">• &nbsp; • &nbsp; •</div>
      <p>Ao realizar a instalação do terraform precisamos ‘prepara o ambiente’. Precisamos utilizar o comando aws configure para fazer a ligação do terraform para o aws console, porém o sistema não vai reconhecer esse comando, para que ele reconheça precisamos instalar o aws cli <- Rode o comando no PowerShell e aguarde finalizar.</p>
      <p>Acesse o console AWS e pesquise por IAM, neste local, você irá criar um usuário para vincular ao terraform. Siga os passos abaixo para criação:</p>
      <img src="img/img5.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
      <p class="img-caption">Vá em IAM Users e depois em Create user (botão laranja)</p>
      <img src="img/img6.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
      <p class="img-caption">Escolha um nome para o seu usuário</p>
      <img src="img/img7.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
      <p class="img-caption">Defina um grupo de permissões para o seu usuario, pode definir um que você já criou, ou um que já existe na aws. Após clicar em Next você será redirecionado para uma tela de revisão, se estiver tudo correto, clique em ‘Create user’</p>
      <img src="img/img8.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
Ao finalizar, clique no usuário criado, e vá em ‘Create access key’
      <img src="img/img9.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
      <p class="img-caption">Selecione a opção CLI e lá em baixo marque a caixinha.</p>
      <img src="img/img10.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
      <p class="img-caption">Aqui é opcional seria apenas para adicionar uma descrição — Se não quiser adicionar nada, só prosseguir.</p>
      <img src="img/img11.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" />
      <p class="img-caption">Essa tela é muito importante aqui você precisa pegar o Access Key e a Secret Key, porém o Secret key você só consegue ver nesse exato momento, depois não é possível mais ver, justamente por isso que a AWS dá a opção de realizar o download dessa chave.</p>
      <div class="post-divider">• &nbsp; • &nbsp; •</div>
      <p>Abra o seu PowerShell e digite AWS CONFIGURE<br>Irá aparecer uma tela assim:<br><img src="img/img12.png" alt="Imagem do tutorial" style="max-width:100%; border-radius:8px; margin:12px 0;" /></p>
      <p class="img-caption">O primeiro campo é o Access Key e o segundo a secret Key, todos essas informações você pegou lá na AWS no passo anterior.</p>
      <p>O terceiro campo é a região padrão que você quer colocar, no meu caso se eu deixar em branco vai para a região us-east-1.</p>
      <p>No quarto campo é o formato de saida do arquivo é comum colocar json.</p>
      <div class="post-divider">• &nbsp; • &nbsp; •</div>
      <h4><strong>Conclusão</strong></h4>
Esse foi o primeiro post sobre Terraform! Fique ligado que irei postar mais conteúdos conforme for evoluindo nos meus estudos.
      <p>👉 Próximo passo: Acesse aqui o <a href="#terraform-01-site-estatico-s3" data-open-post="terraform-01-site-estatico-s3">Terraform #01 — Subindo um site estático no Amazon S3</a></p>
    `,
    videos: [],
    cursos: []
  },
//   {
//     id: "terraform-variaveis-locals",
//     categoria: "Terraform",
//     titulo: "Diferença entre variables, locals e arquivos .tfvars",
//     resumo: "Anotações sobre como organizar entradas dinâmicas, valores sensíveis e reaproveitar expressões no Terraform.",
//     data: "Dez 2026",
//     tempoLeitura: "3 min",
//     conteudo: `
//       <p>À medida que os arquivos crescem, deixar valores fixos no código dificulta a manutenção. Para isso usamos:</p>
//       <ul>
//         <li><strong>Variables (<code>variable</code>):</strong> valores recebidos de fora (ex: via <code>terraform.tfvars</code> ou <code>TF_VAR_nome</code>).</li>
//         <li><strong>Locals (<code>locals</code>):</strong> expressões e nomes reutilizados internamente no módulo.</li>
//         <li><strong>Outputs (<code>output</code>):</strong> valores exibidos ao final do apply (como IP de uma instância EC2 ou ARN).</li>
//       </ul>
//       <pre>locals {
//   prefixo = "\${var.projeto}-\${var.ambiente}"
// }</pre>
//     `,
//     videos: [
//       { titulo: "Terraform Variables e Outputs na prática", url: "https://www.youtube.com/" }
//     ],
//     cursos: [
//       { titulo: "Documentação Oficial - Variables", url: "https://developer.hashicorp.com/terraform/language/values/variables" }
//     ]
//   },
//   {
//     id: "aws-cli-linux-dicas",
//     categoria: "AWS",
//     titulo: "Configurando AWS CLI e resolvendo problemas comuns no Linux",
//     resumo: "Checklist rápido para configurar credenciais, checar IAM e testar conectividade SSH em instâncias EC2.",
//     data: "Nov 2026",
//     tempoLeitura: "3 min",
//     conteudo: `
//       <p>Antes de rodar qualquer automação na AWS, vale validar se o perfil local está configurado corretamente:</p>
//       <pre>aws configure
// aws sts get-caller-identity</pre>
//       <p>O comando <code>sts get-caller-identity</code> confirma exatamente qual usuário ou role está autenticado no terminal.</p>
//     `,
//     videos: [
//       { titulo: "AWS CLI Tutorial", url: "https://www.youtube.com/" }
//     ],
//     cursos: [
//       { titulo: "AWS Cloud Practitioner Essentials", url: "https://explore.skillbuilder.aws/" }
//     ]
//   }
];