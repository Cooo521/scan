plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "io.github.cooo521.kotobaradio"
    compileSdk = 35

    defaultConfig {
        applicationId = "io.github.cooo521.kotobaradio"
        minSdk = 26
        targetSdk = 35
        versionCode = 3
        versionName = "1.2"
    }

    // 署名の鍵：毎回同じ鍵を使う（組み立ての場所が KOTOBA_KEYSTORE に鍵を用意する）
    // 同じ鍵なら、新しい版を前の版の上からそのまま入れられる
    signingConfigs {
        getByName("debug") {
            System.getenv("KOTOBA_KEYSTORE")?.let {
                storeFile = file(it)
                storePassword = "android"
                keyAlias = "androiddebugkey"
                keyPassword = "android"
            }
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

// 部品は使わない（Android に最初から入っている機能だけで作る）
dependencies {
}
