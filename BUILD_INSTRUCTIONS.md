# Instruções de Build - Instagram Giveaway Master

## Pré-requisitos

1. **Node.js 18+** - https://nodejs.org
2. **Expo CLI** - `npm install -g expo-cli`
3. **Android Studio** (opcional, para emulador)
4. **Conta Expo** (opcional, para build na nuvem)

## Opção 1: Build Local com Expo

### Passo 1: Instalar Dependências
```bash
cd /home/ubuntu/instagram-giveaway-master
npm install
```

### Passo 2: Gerar APK
```bash
# Usando Expo CLI (requer Android SDK)
npx expo run:android

# Ou usando EAS Build (na nuvem)
npm install -g eas-cli
eas build --platform android
```

### Passo 3: Instalar no Dispositivo
```bash
# Se gerou APK localmente
adb install -r app-release.apk

# Ou use o APK gerado pelo EAS
```

## Opção 2: Build com EAS (Recomendado)

### Passo 1: Criar Conta Expo
- Acesse https://expo.dev
- Crie uma conta gratuita

### Passo 2: Login no EAS
```bash
npm install -g eas-cli
eas login
```

### Passo 3: Inicializar Projeto
```bash
eas build:configure
```

### Passo 4: Build
```bash
# Build APK
eas build --platform android --local

# Ou build na nuvem
eas build --platform android
```

### Passo 5: Baixar APK
- Acesse https://expo.dev/builds
- Clique no build concluído
- Baixe o APK

## Instalação no Dispositivo

### Via ADB (Android Debug Bridge)
```bash
adb install -r instagram-giveaway-master.apk
```

### Via Arquivo
1. Copie o APK para seu dispositivo Android
2. Abra o gerenciador de arquivos
3. Navegue até o APK
4. Toque para instalar

## Troubleshooting

### Erro: "Android SDK not found"
- Instale Android Studio
- Configure `ANDROID_SDK_ROOT` environment variable

### Erro: "Cannot find module"
```bash
npm install
```

### App congela ao iniciar
- Limpe cache: `npm run start -- --clear`
- Reinstale dependências: `rm -rf node_modules && npm install`

## Desenvolvimento

### Iniciar em Modo Dev
```bash
npm start
```

### Testar no Emulador
```bash
npm run android
```

### Testar no Dispositivo Real
1. Instale Expo Go no seu dispositivo
2. Execute `npm start`
3. Escaneie o QR code com seu dispositivo

## Notas Importantes

- O app requer **permissão de internet**
- Dados são armazenados **localmente** no dispositivo
- **Não compartilhe** o APK com credenciais do Instagram
- Use com **responsabilidade** e respeite os ToS do Instagram

## Suporte

Para problemas:
1. Verifique os logs: `npm start`
2. Limpe cache: `npm run start -- --clear`
3. Reinstale: `rm -rf node_modules && npm install`
