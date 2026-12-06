# Welcome to your Expo app 👋

This is an [Expo](https://expo.dev) project created with [`create-expo-app`](https://www.npmjs.com/package/create-expo-app).

## Fitur Struk Transaksi

Struk dibuat otomatis dari data transaksi (bukan upload foto struk):

- Setelah Cash In/Cash Out disimpan, struk langsung muncul berisi nominal, dompet, metode, catatan, waktu, ID transaksi, dan saldo setelah transaksi.
- Di halaman home, ketuk transaksi pada daftar "Transaksi Hari Ini" untuk membuka struknya lagi.
- Tombol pada struk membuat PDF: di HP PDF dibagikan lewat menu berbagi, di web dialog cetak browser dipakai untuk menyimpan PDF.

## Setup Supabase (.env)

File `.env` tidak ikut ter-push ke GitHub, jadi setiap clone harus membuat `.env` sendiri di folder root project (sejajar `package.json`), mencontoh `.env.example`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project-ref.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-or-anon-key
```

URL dan publishable/anon key diambil dari Supabase Dashboard > Project Settings > API Keys (bukan SQL Editor, dan bukan secret/service_role key). Setelah `.env` dibuat/diubah, restart Expo dengan `npx expo start -c` karena `.env` hanya dibaca saat Expo start.

Tabel `transaksi` juga harus ada di Supabase. Kalau belum ada, jalankan `lib/supabase/migrations/0002_create_transaksi.sql` sekali di Supabase Dashboard > SQL Editor.

## Get started

1. Install dependencies

   ```bash
   npm install
   ```

2. Start the app

   ```bash
   npx expo start
   ```

In the output, you'll find options to open the app in a

- [development build](https://docs.expo.dev/develop/development-builds/introduction/)
- [Android emulator](https://docs.expo.dev/workflow/android-studio-emulator/)
- [iOS simulator](https://docs.expo.dev/workflow/ios-simulator/)
- [Expo Go](https://expo.dev/go), a limited sandbox for trying out app development with Expo

You can start developing by editing the files inside the **app** directory. This project uses [file-based routing](https://docs.expo.dev/router/introduction).

## Get a fresh project

When you're ready, run:

```bash
npm run reset-project
```

This command will move the starter code to the **app-example** directory and create a blank **app** directory where you can start developing.

### Other setup steps

- To set up ESLint for linting, run `npx expo lint`, or follow our guide on ["Using ESLint and Prettier"](https://docs.expo.dev/guides/using-eslint/)
- If you'd like to set up unit testing, follow our guide on ["Unit Testing with Jest"](https://docs.expo.dev/develop/unit-testing/)
- Learn more about the TypeScript setup in this template in our guide on ["Using TypeScript"](https://docs.expo.dev/guides/typescript/)

## Learn more

To learn more about developing your project with Expo, look at the following resources:

- [Expo documentation](https://docs.expo.dev/): Learn fundamentals, or go into advanced topics with our [guides](https://docs.expo.dev/guides).
- [Learn Expo tutorial](https://docs.expo.dev/tutorial/introduction/): Follow a step-by-step tutorial where you'll create a project that runs on Android, iOS, and the web.

## Join the community

Join our community of developers creating universal apps.

- [Expo on GitHub](https://github.com/expo/expo): View our open source platform and contribute.
- [Discord community](https://chat.expo.dev): Chat with Expo users and ask questions.
