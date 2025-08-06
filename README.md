# 📱 Android Development Setup for Building the Application

## ✅ Prerequisites

### 1. Install Android Studio
🔗 [Download here](https://developer.android.com/studio)

- Install **SDK** and **Platform Tools** during setup.

---

### 2. Install Java Development Kit (JDK)
🔗 [Temurin JDK (Recommended)](https://adoptium.net/en-GB/temurin/releases/)

- Suggested version: `JDK 17`

---

### 3. Set Up Environment Variables

#### a. Add `ANDROID_HOME`
- Create a new **System Variable**:
  - **Name:** `ANDROID_HOME`
  - **Value:**  
    Example:  
    ```
    C:\Users\Admin\AppData\Local\Android\Sdk
    ```

#### b. Add `JAVA_HOME`
- Create a new **System Variable**:
  - **Name:** `JAVA_HOME`
  - **Value:**  
    Example:  
    ```
    C:\Program Files\Eclipse Adoptium\jdk-17.x.x
    ```

#### c. Update `Path` Variable
Add the following **to your system `Path`**:

```
%ANDROID_HOME%\platform-tools
%ANDROID_HOME%\emulator
%ANDROID_HOME%\tools
%ANDROID_HOME%\tools\bin
%JAVA_HOME%\bin
```

---

## 🧪 Validate Setup

Open a new terminal and run:

```bash
java -version
javac -version
adb devices
```

- You should see versions of Java and your connected Android device listed (if plugged in + USB debugging enabled).

---

## 🚀 Run Your App

Use this to run your Expo or React Native app on a real Android device:

```bash
npx expo run:android
```

> Make sure your phone is plugged in, with **Developer Mode** and **USB Debugging** enabled.

---

## 🛠️ Troubleshooting

- If `adb devices` returns nothing, make sure:
  - USB debugging is enabled on your phone
  - You've allowed the PC when prompted on the device
  - Your USB cable supports data transfer
- Restart terminal after setting environment variables.

---
