# Instagram Giveaway Master

Um aplicativo Android para gerenciar sorteios no Instagram com inserção automática de comentários simulando comportamento humano.

## Funcionalidades

✅ **Login com Instagram**: Autentique-se com suas credenciais do Instagram  
✅ **Múltiplos Perfis**: Gerencie vários perfis do Instagram  
✅ **Comentários Pré-configurados**: Crie um banco de comentários para usar  
✅ **Delays Configuráveis**: Defina intervalos de tempo entre comentários  
✅ **Simulação de Comportamento Humano**: Delays aleatórios e variações para parecer natural  
✅ **Histórico Completo**: Acompanhe todos os comentários postados  
✅ **Banco de Dados Local**: Todos os dados são armazenados localmente com segurança  

## Instalação

### Pré-requisitos

- Node.js 18+ e npm
- Expo CLI: `npm install -g expo-cli`
- Android Studio (para emulador) ou dispositivo Android

### Setup

```bash
# Instalar dependências
npm install

# Iniciar o app em desenvolvimento
npm start

# Para Android
npm run android
```

## Como Usar

### 1. Fazer Login
- Abra o app e clique em "Fazer Login"
- Digite seu usuário e senha do Instagram
- O app salvará suas credenciais de forma segura

### 2. Configurar Comentários
- Vá para "Meus Perfis" e selecione um perfil
- Na aba "Comentários", clique em "Gerenciar Comentários"
- Adicione os comentários que deseja usar nos sorteios

### 3. Configurar Delays
- Na aba "Delays", defina o intervalo de tempo entre comentários
- Exemplo: 1000ms (mínimo) a 5000ms (máximo)
- Isso faz o app parecer um usuário real

### 4. Postar Comentários
- Na aba "Histórico", clique em "Iniciar Postagem"
- Cole a URL da postagem do Instagram
- Clique em "Iniciar Postagem"
- O app postará seus comentários com delays aleatórios

## ⚠️ Aviso Legal

Este aplicativo é fornecido "como está" para fins educacionais. O usuário é responsável por:

- Respeitar os Termos de Serviço do Instagram
- Usar o app de forma responsável e ética
- Não violar as políticas do Instagram
- Aceitar qualquer consequência de uso indevido

**O Instagram pode bloquear sua conta se detectar comportamento de bot.** Use com moderação!

## Estrutura do Projeto

```
instagram-giveaway-master/
├── app/                    # Telas do aplicativo
│   ├── _layout.tsx        # Layout raiz
│   ├── index.tsx          # Splash screen
│   ├── login.tsx          # Tela de login
│   ├── home.tsx           # Tela de perfis
│   ├── dashboard.tsx      # Dashboard do perfil
│   ├── comments.tsx       # Gerenciamento de comentários
│   ├── delays.tsx         # Configuração de delays
│   └── posting.tsx        # Postagem de comentários
├── src/
│   ├── database/          # Banco de dados SQLite
│   ├── services/          # Serviços (Instagram, etc)
│   ├── types/             # Tipos TypeScript
│   └── utils/             # Utilitários
├── assets/                # Ícones e imagens
└── package.json
```

## Build para Android

### Opção 1: Usando Expo (Recomendado)

```bash
# Build APK
eas build --platform android --local

# Ou usando EAS Cloud
eas build --platform android
```

### Opção 2: Usando Android Studio

```bash
# Gerar APK local
npx expo run:android
```

## Troubleshooting

### "Cannot find module" error
```bash
npm install
```

### Erro de autenticação Instagram
- Verifique se suas credenciais estão corretas
- O Instagram pode exigir verificação de dois fatores
- Tente fazer login no Instagram web primeiro

### App congela ao postar comentários
- Verifique sua conexão de internet
- Reduza a quantidade de comentários
- Aumente os delays

## Desenvolvimento

### Adicionar novas telas

1. Crie um arquivo em `app/nova-tela.tsx`
2. Adicione a rota em `app/_layout.tsx`
3. Use `useRouter()` para navegar

### Adicionar funcionalidades

1. Crie serviços em `src/services/`
2. Use o banco de dados em `src/database/db.ts`
3. Defina tipos em `src/types/index.ts`

## Licença

MIT

## Suporte

Para problemas ou sugestões, abra uma issue no repositório.

---

**Desenvolvido com ❤️ usando React Native e Expo**
