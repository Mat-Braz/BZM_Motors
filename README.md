# 🚗 BZM Motors

Aplicativo mobile desenvolvido com **React Native** e **Expo** para gerenciamento de veículos. Permite que usuários cadastrem, visualizem e editem seus veículos de forma simples e intuitiva.

---

## 📱 Telas

| Tela | Descrição |
|------|-----------|
| `InicialPage` | Tela de boas-vindas / splash screen |
| `LoginScreen` | Autenticação do usuário |
| `RegisterUser` | Cadastro de novo usuário |
| `HomeScreens` | Tela principal após login |
| `MyVehicles` | Lista de veículos do usuário |
| `RegisterVehicle` | Cadastro de novo veículo |
| `EditVehicle` | Edição de veículo existente |
| `UserScreen` | Perfil e dados do usuário |

---

## 🛠️ Tecnologias

- [React Native](https://reactnative.dev/)
- [Expo](https://expo.dev/)
- [TypeScript](https://www.typescriptlang.org/)

---

## 📁 Estrutura do Projeto

```
BZM_MOTORS/
├── app/                  # Configurações gerais do app
├── assets/               # Imagens, fontes e recursos estáticos
├── components/           # Componentes reutilizáveis
├── constants/            # Constantes e configurações globais
├── hooks/                # Custom hooks
├── scripts/              # Scripts utilitários
├── services/             # Chamadas de API e serviços externos
├── src/
│   ├── models/           # Interfaces e tipos de dados
│   ├── screens/          # Telas da aplicação
│   └── utils/            # Funções utilitárias
├── app.json
├── package.json
└── tsconfig.json
```

---

## 🚀 Como rodar o projeto

### Pré-requisitos

- [Node.js](https://nodejs.org/) instalado
- [Expo CLI](https://docs.expo.dev/get-started/installation/) instalado
- Aplicativo **Expo Go** no celular (opcional)

### Instalação

1. Clone o repositório:

```bash
git clone https://github.com/seu-usuario/bzm-motors.git
cd bzm-motors
```

2. Instale as dependências:

```bash
npm install
```

3. Inicie o projeto:

```bash
npx expo start
```

### Executando o app

Após iniciar, você pode rodar em:

- 📱 **Dispositivo físico** — escaneie o QR Code com o [Expo Go](https://expo.dev/go)
- 🤖 **Android** — pressione `a` no terminal para abrir no emulador Android
- 🍎 **iOS** — pressione `i` no terminal para abrir no simulador iOS

---

## 👨‍🎓 Autor

Desenvolvido como projeto acadêmico na **FATEC JALES**.