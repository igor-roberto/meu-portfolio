const POSTS = [
  {
    id: "terraform-01-site-estatico-s3",
    categoria: "Terraform",
    titulo: "Terraform — Subindo um site estático no Amazon S3",
    resumo: `Aprenda de forma direta como subir o seu site estático no Amazon S3 da AWS usando Terraform, do bucket até o upload automático dos arquivos.`,
    data: "Dez 2026",
    tempoLeitura: "4 min",
    conteudo: `
      <p>Neste post, vamos aprender como subir o seu site estático para o <strong>Amazon S3</strong> da AWS usando Terraform.</p>
      <p>Antes de ir para o código, veja o checklist em ordem de tudo o que vamos fazer:</p>

      <div class="post-checklist">
        <div class="checklist-group">
          <div class="checklist-group-title">Infraestrutura S3</div>
          <ul class="checklist-list">
            <li class="checklist-item">
              <label class="checklist-label">
                <input type="checkbox" class="checklist-checkbox" data-check-id="s3-1" />
                <span class="checklist-icon" aria-hidden="true">✓</span>
                <span class="checklist-text">
                  <span class="checklist-title">1. Criar o bucket S3</span>
                  <span class="checklist-sub">aws_s3_bucket</span>
                </span>
              </label>
            </li>
            <li class="checklist-item">
              <label class="checklist-label">
                <input type="checkbox" class="checklist-checkbox" data-check-id="s3-2" />
                <span class="checklist-icon" aria-hidden="true">✓</span>
                <span class="checklist-text">
                  <span class="checklist-title">2. Desbloquear o acesso público</span>
                  <span class="checklist-sub">aws_s3_bucket_public_access_block</span>
                </span>
              </label>
            </li>
            <li class="checklist-item">
              <label class="checklist-label">
                <input type="checkbox" class="checklist-checkbox" data-check-id="s3-3" />
                <span class="checklist-icon" aria-hidden="true">✓</span>
                <span class="checklist-text">
                  <span class="checklist-title">3. Ativar a configuração de hospedagem de site estático</span>
                  <span class="checklist-sub">aws_s3_bucket_website_configuration (index.html e error.html)</span>
                </span>
              </label>
            </li>
            <li class="checklist-item">
              <label class="checklist-label">
                <input type="checkbox" class="checklist-checkbox" data-check-id="s3-4" />
                <span class="checklist-icon" aria-hidden="true">✓</span>
                <span class="checklist-text">
                  <span class="checklist-title">4. Criar a política do bucket permitindo leitura pública</span>
                  <span class="checklist-sub">aws_s3_bucket_policy</span>
                </span>
              </label>
            </li>
            <li class="checklist-item">
              <label class="checklist-label">
                <input type="checkbox" class="checklist-checkbox" data-check-id="s3-5" />
                <span class="checklist-icon" aria-hidden="true">✓</span>
                <span class="checklist-text">
                  <span class="checklist-title">5. Definir o output com o endpoint do site</span>
                  <span class="checklist-sub">website_endpoint</span>
                </span>
              </label>
            </li>
          </ul>
        </div>

        <div class="checklist-group">
          <div class="checklist-group-title">Conteúdo e Validação</div>
          <ul class="checklist-list">
            <li class="checklist-item">
              <label class="checklist-label">
                <input type="checkbox" class="checklist-checkbox" data-check-id="s3-6" />
                <span class="checklist-icon" aria-hidden="true">✓</span>
                <span class="checklist-text">
                  <span class="checklist-title">6. Fazer o upload dos arquivos do site (HTML, CSS, JS)</span>
                  <span class="checklist-sub">aws_s3_object (lembrando do content_type)</span>
                </span>
              </label>
            </li>
          </ul>
        </div>
      </div>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>1º — Criando o arquivo <code>providers.tf</code></h3>
      <p>Primeiro, vamos criar o arquivo <code>providers.tf</code>, onde definimos o provedor e a região que vamos utilizar:</p>
      <pre>terraform {
  required_providers {
    aws = {
      version = "~&gt; 6.0"
      source  = "hashicorp/aws"
    }
  }
}

provider "aws" {
  region = "us-east-1"
}</pre>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>2º — Criando o arquivo <code>s3.tf</code> (bucket e acesso público)</h3>
      <p>Agora vamos criar o arquivo <code>s3.tf</code> seguindo o nosso checklist. Começamos criando o bucket (<a href="https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket" target="_blank" rel="noopener">documentação aws_s3_bucket</a>):</p>
      <pre>resource "random_id" "gerador" {
  byte_length = 4
}

resource "aws_s3_bucket" "site-igor" {
  bucket = "site-igor-\${random_id.gerador.hex}"
}</pre>

      <p>Em seguida, precisamos desbloquear o acesso público, pois por padrão o S3 vem bloqueado e ninguém conseguiria visualizar o site (<a href="https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_public_access_block" target="_blank" rel="noopener">documentação aws_s3_bucket_public_access_block</a>):</p>
      <pre>resource "aws_s3_bucket_public_access_block" "site-igor" {
  bucket = aws_s3_bucket.site-igor.id

  block_public_acls       = true
  ignore_public_acls      = true
  block_public_policy     = false
  restrict_public_buckets = false
}</pre>
      <ul>
        <li><strong><code>block_public_acls = true</code></strong>: bloqueia que sejam publicadas ACLs nos arquivos do bucket. <em>(<strong>ACL</strong> — Access Control List — é um sistema antigo da AWS para definir permissões, como leitura e gravação. Hoje não é comum usar porque dá muito trabalho configurar arquivo por arquivo; atualmente usamos <strong>policies</strong>, e a AWS só mantém ACL por compatibilidade com sistemas antigos.)</em></li>
        <li><strong><code>ignore_public_acls = true</code></strong>: faz a AWS ignorar qualquer ACL antiga que exista nos arquivos e validar apenas o que vem das <em>policies</em>.</li>
        <li><strong><code>block_public_policy = false</code></strong>: permite configurar uma política de acesso público no bucket.</li>
        <li><strong><code>restrict_public_buckets = false</code></strong>: mesmo liberando o acesso público na opção acima, se isso ficar como <code>true</code> a AWS barra quem tentar entrar sem estar usando uma conta AWS. Deixando como <code>false</code>, qualquer pessoa consegue acessar o site.</li>
      </ul>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>3º — Ativando a configuração de site estático</h3>
      <p>Ainda no <code>s3.tf</code>, ativamos a hospedagem de site estático (<a href="https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_website_configuration" target="_blank" rel="noopener">documentação aws_s3_bucket_website_configuration</a>):</p>
      <pre>resource "aws_s3_bucket_website_configuration" "site-igor" {
  bucket = aws_s3_bucket.site-igor.id

  index_document {
    suffix = "index.html"
  }

  error_document {
    key = "error.html"
  }
}</pre>
      <ul>
        <li><strong><code>index.html</code></strong>: é o nome da página inicial do site (pode ser outro nome, mas esse é o mais comum).</li>
        <li><strong><code>error.html</code></strong>: é a página de erro/manutenção exibida quando alguma rota não existe ou o site está passando por atualização.</li>
      </ul>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>4º — Definindo a política de leitura</h3>
      <p>Agora definimos a política que libera a leitura pública dos arquivos do site. Esse bloco em JSON pode ser pego diretamente na documentação da AWS:</p>
      <pre>resource "aws_s3_bucket_policy" "site-igor" {
  bucket     = aws_s3_bucket.site-igor.id
  depends_on = [aws_s3_bucket_public_access_block.site-igor]

  policy = jsonencode({
    Version = "2012-10-17"
    Statement = [{
      Effect    = "Allow"
      Principal = "*"
      Action    = "s3:GetObject"
      Resource  = "\${aws_s3_bucket.site-igor.arn}/*"
    }]
  })
}</pre>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>5º — Adicionando o <code>output</code> com a URL do site</h3>
      <p>Colocamos um <code>output</code> para o Terraform exibir direto no terminal o link URL do nosso site:</p>
      <pre>output "website_url" {
  description = "URL para acessar o site estatico no S3"
  value       = aws_s3_bucket_website_configuration.site-igor.website_endpoint
}</pre>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>6º — Aplicando a infraestrutura</h3>
      <p>Agora execute a sequência abaixo no terminal:</p>
      <pre>terraform init
terraform plan
terraform apply</pre>
      <p>Após esse processo, o seu bucket já foi criado. Agora vamos subir os arquivos do site para a AWS!</p>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h3>7º — Subindo o site para o AWS S3 (<code>locals.tf</code>)</h3>
      <p>Crie um arquivo chamado <code>locals.tf</code> para mapear a pasta do seu site e enviar todos os arquivos automaticamente:</p>
      <pre>locals {
  # Caminho para a pasta do site no seu computador
  site_dir = "C:/caminho/do/seu-site"

  mime_types = {
    "html" = "text/html"
    "css"  = "text/css"
    "js"   = "application/javascript"
    "png"  = "image/png"
    "jpg"  = "image/jpeg"
    "svg"  = "image/svg+xml"
  }
}

resource "aws_s3_object" "site_files" {
  # Busca todos os arquivos dentro da pasta do site (incluindo subpastas)
  for_each = fileset(local.site_dir, "**/*")

  bucket       = aws_s3_bucket.site-igor.id
  key          = each.value
  source       = "\${local.site_dir}/\${each.value}"
  etag         = filemd5("\${local.site_dir}/\${each.value}")
  content_type = lookup(local.mime_types, reverse(split(".", each.value))[0], "application/octet-stream")
}</pre>
      <ul>
        <li><strong><code>site_dir</code></strong>: caminho da pasta onde está o seu site na sua máquina.</li>
        <li><strong><code>mime_types</code></strong>: define o tipo (MIME type) de cada extensão de arquivo.</li>
        <li><strong><code>fileset</code></strong>: lista automaticamente todos os arquivos dentro de <code>local.site_dir</code>, sem precisar criar um bloco <code>aws_s3_object</code> para cada HTML/CSS/JS.</li>
        <li><strong><code>etag = filemd5(...)</code></strong>: faz o Terraform detectar quando você editar algum arquivo do site e reenviar automaticamente no próximo <code>terraform apply</code>.</li>
        <li><strong><code>content_type</code></strong>: sem isso, o S3 costuma subir os arquivos como <code>binary/octet-stream</code>, fazendo o navegador baixar o <code>index.html</code> em vez de exibir o site.</li>
      </ul>
      <p>Depois de rodar <code>terraform apply</code> novamente, o seu site já estará no ar na AWS!</p>

      <div class="post-divider">• &nbsp; • &nbsp; •</div>

      <h4><strong>Próximo passo</strong></h4>
      <p>Na próxima aula, vou ensinar como automatizar a atualização do site na AWS — atualmente, sempre que você alterar algo no site, precisa rodar <code>terraform apply</code> novamente para atualizar lá na AWS, mas existe um método que automatiza tudo isso.</p>
      <p>← Voltar para o passo anterior: <a href="#terraform-00-configurando-o-aws" data-open-post="terraform-00-configurando-o-aws">Terraform #00 — Configurando o AWS</a></p>
    `,
    videos: [],
    cursos: [
      { titulo: "Terraform Registry — aws_s3_bucket", url: "https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket" },
      { titulo: "Terraform Registry — aws_s3_bucket_public_access_block", url: "https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_public_access_block" },
      { titulo: "Terraform Registry — aws_s3_bucket_website_configuration", url: "https://registry.terraform.io/providers/hashicorp/aws/latest/docs/resources/s3_bucket_website_configuration" }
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