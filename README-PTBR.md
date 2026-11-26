# JE TECH — Catálogo Digital

## O que está incluído
- Catálogo público com busca e categorias.
- Preço, descrição e foto dos produtos.
- Botão para iniciar pedido no WhatsApp comercial.
- Login administrativo via Supabase Auth.
- Cadastro, edição, exclusão e ativação/desativação de produtos.
- Upload de imagens no Supabase Storage.
- Políticas RLS para proteger operações administrativas.

## 1. Criar o banco e armazenamento no Supabase
1. Entre no projeto Supabase.
2. Abra **SQL Editor** > **New query**.
3. Copie e execute todo o conteúdo de `supabase/setup.sql`.
4. Em **Authentication** > **Users**, crie o usuário administrador com seu e-mail e senha.
5. Copie o UUID desse usuário.
6. No SQL Editor, execute (substituindo pelo UUID real):
   `insert into public.profiles (id, is_admin) values ('SEU-UUID-AQUI', true);`

Não compartilhe senha, chave secreta (service_role) ou códigos de autenticação.

## 2. Configurar o projeto local
1. Instale Node.js LTS.
2. Descompacte o projeto.
3. Na pasta do projeto, execute `npm install`.
4. Crie um arquivo `.env` copiando `.env.example`.
5. No Supabase, abra **Project Settings** > **API** e copie:
   - Project URL para `VITE_SUPABASE_URL`
   - Publishable key (ou anon public key) para `VITE_SUPABASE_ANON_KEY`
6. Execute `npm run dev` para testar e `npm run build` para gerar a versão de produção.

Use somente a chave pública/anon no frontend. Nunca coloque `service_role` no site.

## 3. Publicar gratuitamente na Vercel
1. Crie um repositório GitHub e envie os arquivos do projeto (não envie `.env`).
2. Na Vercel, escolha **Add New > Project** e importe o repositório.
3. Em **Environment Variables**, cadastre `VITE_SUPABASE_URL` e `VITE_SUPABASE_ANON_KEY`.
4. Clique em Deploy. A Vercel fornecerá um endereço `*.vercel.app`.

## 4. Personalização
- WhatsApp está configurado no início de `src/App.jsx`, na constante `WHATSAPP`.
- O número atualmente usado é 55 94 98423-0450.
- A logo está em `public/logo.jpg`.
- O projeto começa sem produtos: cadastre os itens pelo painel após configurar o usuário administrador.

## Observações
- O plano gratuito da Vercel/Supabase está sujeito aos limites e termos vigentes de cada plataforma.
- O link só ficará público depois de concluir a configuração e publicar.
- Este projeto não cria pedidos no banco: o botão abre uma conversa do WhatsApp com uma mensagem preenchida.
