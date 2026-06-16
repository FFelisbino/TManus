# Guia de Desenvolvimento - Instagram Giveaway Master

## Estrutura do Projeto

```
instagram-giveaway-master/
├── app/                    # Telas do aplicativo (Expo Router)
│   ├── _layout.tsx        # Layout raiz com navegação
│   ├── index.tsx          # Splash screen
│   ├── login.tsx          # Tela de login
│   ├── home.tsx           # Lista de perfis
│   ├── profiles.tsx       # Gerenciar perfis salvos
│   ├── dashboard.tsx      # Dashboard do perfil
│   ├── comments.tsx       # Gerenciar comentários
│   ├── delays.tsx         # Configurar delays
│   └── posting.tsx        # Postar comentários
├── src/
│   ├── contexts/          # React Context (Auth, etc)
│   ├── database/          # SQLite database operations
│   ├── services/          # Business logic (Instagram API, etc)
│   ├── types/             # TypeScript interfaces
│   └── utils/             # Utility functions
├── assets/                # Ícones, imagens, splash
├── app.json               # Configuração Expo
├── eas.json               # Configuração EAS Build
├── package.json           # Dependências
└── README.md              # Documentação
```

## Stack Tecnológico

- **Framework**: React Native + Expo
- **Linguagem**: TypeScript
- **Banco de Dados**: SQLite (expo-sqlite)
- **Armazenamento Seguro**: Expo Secure Store
- **Navegação**: Expo Router
- **HTTP Client**: Axios
- **UI**: React Native StyleSheet

## Instalação de Desenvolvimento

```bash
# 1. Clone o repositório
cd /home/ubuntu/instagram-giveaway-master

# 2. Instale dependências
npm install

# 3. Inicie o servidor de desenvolvimento
npm start

# 4. Teste no emulador ou dispositivo
npm run android
```

## Padrões de Código

### Componentes

- Use functional components com hooks
- Sempre adicione `StyleSheet` para estilo
- Implemente tratamento de erro com `Alert`
- Use `useFocusEffect` para recarregar dados

### Banco de Dados

- Sempre use try/catch
- Valide dados antes de inserir
- Use prepared statements (?)
- Adicione índices para queries frequentes

### Serviços

- Encapsule lógica de negócio
- Trate erros adequadamente
- Use tipos TypeScript
- Documente métodos públicos

## Debugging

### Logs

```typescript
console.log('Mensagem de debug');
console.error('Erro:', error);
```

### Expo DevTools

```bash
# Abra o menu de desenvolvimento
npm start

# Pressione 'j' para abrir Debugger
# Pressione 'd' para abrir DevTools
```

## Segurança

### Boas Práticas

1. **Credenciais**: Armazene com `expo-secure-store`
2. **Validação**: Valide entrada do usuário
3. **HTTPS**: Use apenas conexões seguras
4. **Permissões**: Solicite permissões necessárias

### Dados Sensíveis

```typescript
import * as SecureStore from 'expo-secure-store';

// Armazenar
await SecureStore.setItemAsync('chave', 'valor');

// Recuperar
const valor = await SecureStore.getItemAsync('chave');

// Remover
await SecureStore.deleteItemAsync('chave');
```

## Deployment

### Preparação

1. Atualize `versionCode` em `app.json`
2. Atualize `version` em `package.json`
3. Teste em dispositivo real
4. Revise código e segurança

### Build

```bash
# Build local
npm run android

# Build na nuvem (EAS)
eas build --platform android
```

## Troubleshooting

### Problema: App não inicia
```bash
# Limpe cache
npm start -- --clear

# Reinstale dependências
rm -rf node_modules
npm install
```

### Problema: Banco de dados corrompido
```bash
# Delete o banco de dados local
# O app recriará na próxima inicialização
```

### Problema: Conexão Instagram falha
- Verifique credenciais
- Verifique conexão de internet
- Verifique se Instagram não bloqueou a conta

## Recursos Úteis

- [Expo Documentation](https://docs.expo.dev)
- [React Native Docs](https://reactnative.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs)
- [SQLite Documentation](https://www.sqlite.org/docs.html)
