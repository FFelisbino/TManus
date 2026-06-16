# Assinatura de APK - Instagram Giveaway Master

## O que é Assinatura?

A assinatura digital é obrigatória para instalar APKs em Android. Ela garante autenticidade e integridade do app.

## Opção 1: Deixar EAS Assinar (Recomendado)

O EAS (Expo Application Services) assina automaticamente:

```bash
# Build com assinatura automática
eas build --platform android
```

## Opção 2: Assinatura Manual

### Passo 1: Gerar Chave de Assinatura

```bash
# Crie um diretório para as chaves
mkdir -p ~/.android

# Gere a chave (válida por 10000 dias)
keytool -genkey -v -keystore ~/.android/instagram-giveaway.keystore \
  -keyalg RSA -keysize 2048 -validity 10000 \
  -alias instagram-giveaway-key
```

### Passo 2: Configurar EAS para Usar a Chave

Crie arquivo `eas.json`:

```json
{
  "build": {
    "production": {
      "android": {
        "buildType": "apk",
        "keystore": {
          "keystorePath": "~/.android/instagram-giveaway.keystore",
          "keystorePassword": "SUA_SENHA",
          "keyAlias": "instagram-giveaway-key",
          "keyPassword": "SUA_SENHA"
        }
      }
    }
  }
}
```

### Passo 3: Build com Assinatura

```bash
eas build --platform android --profile production
```

## Opção 3: Assinatura Local com Gradle

### Passo 1: Preparar Projeto Android

```bash
# Gere o projeto Android
npx expo prebuild --clean
```

### Passo 2: Configurar Gradle

Edite `android/app/build.gradle`:

```gradle
android {
  ...
  signingConfigs {
    release {
      keyAlias 'instagram-giveaway-key'
      keyPassword 'SUA_SENHA'
      storeFile file('~/.android/instagram-giveaway.keystore')
      storePassword 'SUA_SENHA'
    }
  }
  buildTypes {
    release {
      signingConfig signingConfigs.release
    }
  }
}
```

### Passo 3: Build

```bash
cd android
./gradlew assembleRelease
```

## Segurança da Chave

⚠️ **IMPORTANTE**: Proteja sua chave de assinatura!

```bash
# Defina permissões
chmod 600 ~/.android/instagram-giveaway.keystore

# Nunca compartilhe a chave
# Nunca commit no git
# Faça backup seguro
```

## Verificar Assinatura

```bash
# Verifique se o APK está assinado
jarsigner -verify -verbose instagram-giveaway.apk

# Veja os detalhes da assinatura
keytool -printcert -jarfile instagram-giveaway.apk
```

## Troubleshooting

### Erro: "Keystore not found"
- Verifique o caminho do keystore
- Verifique permissões do arquivo

### Erro: "Invalid password"
- Verifique a senha do keystore
- Verifique a senha da chave

### Erro: "Alias not found"
- Verifique o nome do alias
- Liste aliases: `keytool -list -keystore ~/.android/instagram-giveaway.keystore`

## Recuperar Informações da Chave

```bash
# Liste todas as chaves
keytool -list -v -keystore ~/.android/instagram-giveaway.keystore

# Veja fingerprint (útil para OAuth)
keytool -list -v -keystore ~/.android/instagram-giveaway.keystore | grep -A 3 "SHA1:"
```

## Próximos Passos

1. Gere a chave de assinatura
2. Configure EAS ou Gradle
3. Build o APK
4. Teste em dispositivo real
5. Publique na Play Store (opcional)
