#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>
#include <Adafruit_ADXL345_U.h>
#include <DHT.h>
#include <WiFi.h>
#include <WebServer.h>
#include <Preferences.h>
#include <Firebase_ESP_Client.h>
#include <vector>
#include <algorithm>

#define ENABLE_HISTORY 1   // 0 = history off (test), 1 = history on
// =====================================================
// WI-FI + FIREBASE
// =====================================================
// Wi-Fi name and password are NOT hardcoded.
// They are entered from the ESP32 setup web page.

#define FIREBASE_API_KEY     "AIzaSyA2idM_KJxjjxXuHYNDHAZDyAvIkWRg2t4"  // Paste your Firebase Web API key here
#define FIREBASE_DATABASE_URL "https://mining-smart-monitor-default-rtdb.asia-southeast1.firebasedatabase.app"
#define FIREBASE_USER_EMAIL    "esp32@miningsmartmonitor.com"
#define FIREBASE_USER_PASSWORD "MiningESP32@2026!"  // Paste the password for this Firebase Auth user here

FirebaseData fbdo;
FirebaseData fbCommand;
FirebaseData fbHistory;
FirebaseAuth auth;
FirebaseConfig config;

bool firebaseStarted = false;
bool firebaseServerOnline = false;

unsigned long lastFirebaseUpload = 0;
unsigned long lastFirebaseSuccess = 0;
unsigned long dotOnUntil = 0;   // status dot is ON until this time (data-update flash)

const unsigned long FIREBASE_UPLOAD_INTERVAL = 5000;
const unsigned long FIREBASE_RETRY_INTERVAL  = 2000;

// Firebase history FIFO: keep the newest 60 readings.
const size_t HISTORY_MAX_RECORDS = 60;
const unsigned long HISTORY_FIRST_CLEANUP_DELAY = 300000UL;
bool historySessionActive = false;
bool historyFirstCleanupDone = false;
unsigned long historySessionStartMillis = 0;
size_t historyRecordCount = 0;

int firebaseFailCount = 0;
const int FIREBASE_OFFLINE_AFTER = 3;
// =====================================================
// FIREBASE REMOTE COMMAND
// =====================================================

int firebaseCommand = 0;

unsigned long lastFirebaseCommandCheck = 0;

const unsigned long FIREBASE_COMMAND_INTERVAL = 5000;
// =====================================================
// WI-FI SETUP WEB PAGE
// =====================================================

WebServer webServer(80);
Preferences wifiPrefs;

bool wifiConfigured = false;
bool setupAPMode = false;

unsigned long wifiConnectStart = 0;
unsigned long lastWiFiRetry = 0;

const unsigned long WIFI_CONNECT_TIMEOUT = 20000;
const unsigned long WIFI_RETRY_INTERVAL = 10000;

const char *SETUP_AP_NAME = "MiningMonitor-Setup";
const char *SETUP_AP_PASSWORD = "12345678";



// =====================================================
// PINS
// =====================================================

#define DHT_PIN       4
#define MQ6_PIN       34
#define LED_PIN       2
#define NORMAL_PIN    5   // ON normally, OFF while any warning is active

#define OK_BUTTON     18
#define CHANGE_BUTTON 19

#define SDA_PIN       21
#define SCL_PIN       22

// =====================================================
// CHANGE BUTTON INTERRUPT
// =====================================================

volatile bool changeButtonPressed = false;

// =====================================================
// DHT11
// =====================================================

#define DHTTYPE DHT11
DHT dht(DHT_PIN, DHTTYPE);

// =====================================================
// OLED
// =====================================================

#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_ADDRESS 0x3C

Adafruit_SSD1306 display(
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  &Wire,
  -1
);

// =====================================================
// ADXL345
// =====================================================

Adafruit_ADXL345_Unified adxl =
  Adafruit_ADXL345_Unified(12345);

bool adxlOK = false;

// =====================================================
// SENSOR VALUES
// =====================================================

float temperature = 0;
float humidity = 0;

int gasValue = 0;

// MQ6 warning threshold
int GAS_WARNING = 800;   // changes with the mode

// Current ADXL values
float accelX = 0;
float accelY = 0;
float accelZ = 0;

// Stored normal ADXL values
float baseX = 0;
float baseY = 0;
float baseZ = 0;

// ADXL warning percentage
const float ADXL_CHANGE_PERCENT = 0.10;
// Landslide false-alarm protection
unsigned long adxlIgnoreUntil = 0;
const unsigned long ADXL_IGNORE_AFTER_BUTTON = 4000;  // ignore movement while a button is pressed + 4 s after
int adxlChangeCount = 0;
const int ADXL_CONFIRM_READINGS = 2;                  // movement must last 2 readings (about 2 s)
bool longPressHandled = false;
// =====================================================
// OPERATING MODE
// =====================================================

#define MODE_PROTOTYPE 1
#define MODE_PRODUCT   2

int currentMode = MODE_PROTOTYPE;
Preferences modePrefs;

// Firebase /sensors/command codes
const int CMD_STOP_WARNING    = 2;
const int CMD_MODE_PROTOTYPE  = 786;
const int CMD_MODE_PRODUCT    = 404;
const int CMD_PRODUCT_WARNING = 196;   // written by the ESP32 while a warning is active in product mode

// Prototype mode = the original settings
const int   GAS_WARNING_PROTOTYPE = 800;
const float ADXL_LIMIT_PROTOTYPE  = 0.15f;

// Product mode = very sensitive (tune these two numbers)
const int   GAS_WARNING_PRODUCT   = 200;
const float ADXL_LIMIT_PRODUCT    = 0.07f;
const float ADXL_LIMIT_PRODUCT_GAS = 0.12f;   // used while a gas warning is active (product mode)
const unsigned long GAS_WARMUP_PRODUCT = 60000;   // ignore gas for 60 s after power-on (MQ6 heats up)

float adxlLimit = ADXL_LIMIT_PROTOTYPE;  
// Product mode: command 196 is written only if the GAS returns below the
// safe limit within 1 minute of the warning starting
const unsigned long GAS_RETURN_WINDOW = 60000;
unsigned long gasWarningStart = 0;
bool gasWindowOpen = false;        // still waiting to see if gas returns in time
bool gasReturnedInTime = false;    // true = gas returned in time -> 196 allowed         // the limit currently in use

// =====================================================
// STATUS
// =====================================================

bool adxlBaseSet = false;

bool gasWarning = false;
bool accelWarning = false;

// MQ6 must first go below 800 before
// the warning can be triggered again.
bool gasSafe = true;
// Temperature / humidity warnings
bool tempWarning = false;
bool humWarning  = false;
bool tempSafe = true;     // value was below the limit -> a new warning may start
bool humSafe  = true;

// Limits in use (they change with the mode)
float TEMP_WARNING = 40.0;   // C
float HUM_WARNING  = 90.0;   // %

const float TEMP_WARNING_PROTOTYPE = 40.0;
const float HUM_WARNING_PROTOTYPE  = 90.0;
const float TEMP_WARNING_PRODUCT   = 35.0;   // product mode = more sensitive
const float HUM_WARNING_PRODUCT    = 80.0;

// The value must fall this far below the limit before a NEW warning can start
const float TEMP_HYST = 1.0;
const float HUM_HYST  = 3.0;

// =====================================================
// SCREEN
// =====================================================

int currentScreen = 0;

unsigned long lastScreenChange = 0;

const unsigned long SCREEN_RETURN_TIME = 60000;

// =====================================================
// SENSOR TIMING
// =====================================================

unsigned long lastSensorRead = 0;

const unsigned long SENSOR_INTERVAL = 1000;

// =====================================================
// LED
// =====================================================

bool ledState = false;
unsigned long lastBlink = 0;

const unsigned long WARNING_BLINK_TIME = 250;

// =====================================================
// OK BUTTON
// =====================================================

unsigned long okPressStart = 0;
bool okWasPressed = false;

const unsigned long LONG_PRESS = 2000;

// =====================================================
// SET MESSAGE
// =====================================================

bool setMessage = false;
unsigned long setMessageStart = 0;

const unsigned long SET_MESSAGE_TIME = 1000;
// =====================================================
// ADXL AUTO SET
// =====================================================

bool adxlRecalibrating = true;

float stableX = 0;
float stableY = 0;
float stableZ = 0;

unsigned long stableStartTime = 0;

const unsigned long ADXL_STABLE_TIME = 2000;
const float ADXL_STABLE_PERCENT = 0.10;
const float ADXL_MIN_CHANGE = 0.05;


// =====================================================
// TOTAL ACCELERATION
// =====================================================

float getTotalAcceleration() {

  return sqrt(
    accelX * accelX +
    accelY * accelY +
    accelZ * accelZ
  );
}


// =====================================================
// CHECK 10% ADXL CHANGE
// =====================================================
// Landslide limit in use right now.
// PRODUCT mode is less sensitive while a gas warning is active, because the
// blinking LED and handling the board can look like a small landslide.
float currentAdxlLimit()
{
  if (currentMode == MODE_PRODUCT && gasWarning) return ADXL_LIMIT_PRODUCT_GAS;
  return adxlLimit;
}

bool adxlChanged10Percent()
{
  if (!adxlBaseSet || adxlRecalibrating) {
    return false;
  }

  float xChange = abs(accelX - baseX);
  float yChange = abs(accelY - baseY);
  float zChange = abs(accelZ - baseZ);

  float limit = currentAdxlLimit();
  float xLimit = limit;
  float yLimit = limit;
  float zLimit = limit;

  // Warning if ANY axis changes more than the limit
  if (xChange > xLimit ||
      yChange > yLimit ||
      zChange > zLimit) {

    return true;
  }

  return false;
}

// =====================================================
// CHECK ADXL STABILITY
// =====================================================

bool adxlValuesStable()
{
  float xLimit = max(ADXL_MIN_CHANGE,
                     abs(stableX) * ADXL_STABLE_PERCENT);

  float yLimit = max(ADXL_MIN_CHANGE,
                     abs(stableY) * ADXL_STABLE_PERCENT);

  float zLimit = max(ADXL_MIN_CHANGE,
                     abs(stableZ) * ADXL_STABLE_PERCENT);

  bool xStable = abs(accelX - stableX) <= xLimit;
  bool yStable = abs(accelY - stableY) <= yLimit;
  bool zStable = abs(accelZ - stableZ) <= zLimit;

  return xStable && yStable && zStable;
}


// =====================================================
// AUTOMATIC ADXL SET
// =====================================================

void checkAutomaticADXLSet()
{
  if (!adxlOK)
    return;

  if (adxlBaseSet && !adxlRecalibrating)
    return;

  // First value
  if (stableStartTime == 0)
  {
    stableX = accelX;
    stableY = accelY;
    stableZ = accelZ;

    stableStartTime = millis();

    Serial.println("ADXL: Waiting for stable values...");
    return;
  }

  // Movement detected
  if (!adxlValuesStable())
  {
    stableX = accelX;
    stableY = accelY;
    stableZ = accelZ;

    stableStartTime = millis();

    Serial.println("ADXL: Movement detected");
    return;
  }

  // Stable for 2 seconds
  if (millis() - stableStartTime >= ADXL_STABLE_TIME)
  {
    baseX = accelX;
    baseY = accelY;
    baseZ = accelZ;

    adxlBaseSet = true;
    adxlRecalibrating = false;

    stableStartTime = 0;

    Serial.println("ADXL BASE AUTO SET");
  }
}

// =====================================================
// WI-FI SETUP WEB PAGE
// =====================================================

String htmlPage()
{
  String page = R"rawliteral(
<!DOCTYPE html>
<html>
<head>
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>Mining Smart Monitor - Wi-Fi Setup</title>
  <style>
    body{font-family:Arial,sans-serif;background:#eef2f3;margin:0;padding:20px}
    .box{max-width:420px;margin:30px auto;background:white;padding:25px;
         border-radius:15px;box-shadow:0 4px 15px rgba(0,0,0,.15)}
    h2{text-align:center;margin-top:0;color:#123}
    label{display:block;margin-top:15px;font-weight:bold}
    input{width:100%;box-sizing:border-box;padding:12px;margin-top:6px;
          border:1px solid #aaa;border-radius:8px;font-size:16px}
    button{width:100%;padding:13px;margin-top:20px;border:0;border-radius:8px;
           background:#1769aa;color:white;font-size:17px}
    .info{background:#f0f7ff;padding:12px;border-radius:8px;line-height:1.5}
    .small{text-align:center;color:#666;font-size:13px;margin-top:15px}
  </style>
</head>
<body>
  <div class="box">
    <h2>Mining Smart Monitor</h2>
    <div class="info">
      <b>Wi-Fi Setup</b><br>
      Enter the Wi-Fi name (SSID) and password that the ESP32 should use.
    </div>

    <form action="/save" method="POST">
      <label>Wi-Fi Name (SSID)</label>
      <input name="ssid" type="text" maxlength="63" required>

            <label>Wi-Fi Password</label>
      <input name="password" type="text" maxlength="63" autocapitalize="none" autocorrect="off" spellcheck="false">

      <button type="submit">Save & Connect</button>
    </form>

    <div class="small">
      Setup network: MiningMonitor-Setup<br>
      ESP32 setup Powered by MOIZ
    </div>
  </div>
</body>
</html>
)rawliteral";

  return page;
}

void handleWiFiRoot()
{
  webServer.send(200, "text/html", htmlPage());
}

void handleWiFiSave()
{
  if (!webServer.hasArg("ssid")) {
    webServer.send(400, "text/plain", "Wi-Fi name is required.");
    return;
  }

  String ssid = webServer.arg("ssid");
  String password = webServer.arg("password");

  ssid.trim();

  if (ssid.length() == 0) {
    webServer.send(400, "text/plain", "Wi-Fi name cannot be empty.");
    return;
  }

  // Save credentials in ESP32 non-volatile memory.
  wifiPrefs.begin("wifi", false);
  wifiPrefs.putString("ssid", ssid);
  wifiPrefs.putString("password", password);
  wifiPrefs.end();

  wifiConfigured = true;

  String response = R"rawliteral(
<!DOCTYPE html>
<html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Connecting</title></head>
<body style="font-family:Arial;text-align:center;padding:40px">
<h2>Wi-Fi credentials saved</h2>
<p>The ESP32 is now trying to connect to:</p>
<p><b>)rawliteral";
  response += ssid;
  response += R"rawliteral(</b></p>
<p>You can close this page.</p>
</body></html>
)rawliteral";

  webServer.send(200, "text/html", response);

  Serial.println("Wi-Fi credentials saved from web page.");

  // Stop setup AP and start normal Wi-Fi connection.
  delay(200);
  webServer.stop();
  WiFi.softAPdisconnect(true);
  setupAPMode = false;

  WiFi.mode(WIFI_STA);
  WiFi.setSleep(false);
  WiFi.begin(ssid.c_str(), password.c_str());

  wifiConnectStart = millis();
  lastWiFiRetry = millis();

  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("CONNECTING WIFI");
  display.setCursor(0, 22);
  display.println("Please wait...");
  display.display();
}

void startWiFiSetupAP()
{
  setupAPMode = true;
firebaseStarted = false;
firebaseServerOnline = false;

  WiFi.disconnect(true, true);
  delay(100);

  WiFi.mode(WIFI_AP);
  WiFi.softAP(SETUP_AP_NAME, SETUP_AP_PASSWORD);

  IPAddress apIP = WiFi.softAPIP();

  Serial.println();
  Serial.println("==============================");
  Serial.println("WI-FI SETUP MODE");
  Serial.print("Network: ");
  Serial.println(SETUP_AP_NAME);
  Serial.print("Password: ");
  Serial.println(SETUP_AP_PASSWORD);
  Serial.print("Open: http://");
  Serial.println(apIP);
  Serial.println("==============================");

  webServer.on("/", HTTP_GET, handleWiFiRoot);
  webServer.on("/save", HTTP_POST, handleWiFiSave);

  webServer.onNotFound([]() {
    webServer.send(404, "text/plain", "Open http://192.168.4.1"); 
  }); 
 
  webServer.begin(); 
 
  display.clearDisplay(); 
  display.setTextColor(SSD1306_WHITE); 
  display.setTextSize(1); 
  display.setCursor(0, 0); 
  display.println("CONNECT WIFI"); 
  display.setCursor(0, 17); 
  display.println("SSID: MiningsmartMonitor"); 
  display.setCursor(0, 34); 
  display.println("IP: 192.168.4.1"); 
  display.setCursor(0, 51); 
  display.println("Long OK = CHANGE"); 
  display.display(); 
} 
 
void loadWiFiCredentials() 
{ 
  wifiPrefs.begin("wifi", true); 
  String ssid = wifiPrefs.getString("ssid", ""); 
  String password = wifiPrefs.getString("password", ""); 
  wifiPrefs.end(); 
 
  wifiConfigured = (ssid.length() > 0); 
 
  if (!wifiConfigured) { 
    Serial.println("No Wi-Fi credentials saved."); 
    startWiFiSetupAP(); 
    return; 
  } 
 
  Serial.print("Saved Wi-Fi found: "); 
  Serial.println(ssid); 
 
  WiFi.mode(WIFI_STA); 
  WiFi.setSleep(false);
  WiFi.begin(ssid.c_str(), password.c_str()); 
 
  wifiConnectStart = millis(); 
  lastWiFiRetry = millis(); 
 
  Serial.println("Trying saved Wi-Fi in background..."); 
} 
 
void maintainWiFi() 
{ 
  if (setupAPMode) { 
    webServer.handleClient(); 
    return; 
  } 
 
  if (WiFi.status() == WL_CONNECTED) { 
  return; 
} 
firebaseServerOnline = false;
  historySessionActive = false;
  historyFirstCleanupDone = false;
  historyRecordCount = 0;
 
  // Retry the saved Wi-Fi without blocking the sensor/buttons. 
  if (millis() - lastWiFiRetry >= WIFI_RETRY_INTERVAL) { 
    lastWiFiRetry = millis(); 
 
    wifiPrefs.begin("wifi", true); 
    String ssid = wifiPrefs.getString("ssid", ""); 
    String password = wifiPrefs.getString("password", ""); 
    wifiPrefs.end(); 
 
    if (ssid.length() > 0) { 
      Serial.println("Retrying Wi-Fi..."); 
      WiFi.disconnect(); 
      WiFi.begin(ssid.c_str(), password.c_str()); 
      wifiConnectStart = millis(); 
    } 
  }  
} 
 
void resetWiFiSettings() 
{ 
  Serial.println("Wi-Fi reset requested from OLED."); 
 
  wifiPrefs.begin("wifi", false); 
  wifiPrefs.clear(); 
  wifiPrefs.end(); 
 
  wifiConfigured = false; 
  firebaseStarted = false;
  historySessionActive = false;
  historyFirstCleanupDone = false;
  historyRecordCount = 0; 
 
  WiFi.disconnect(true, true); 
  delay(100); 
 
  startWiFiSetupAP(); 
} 
 
// ===================================================== 
// START FIREBASE 
// ===================================================== 
 
void startFirebase()
{
  if (WiFi.status() != WL_CONNECTED) return;

  Serial.println("Starting Firebase...");

  config.api_key = FIREBASE_API_KEY;
  config.database_url = FIREBASE_DATABASE_URL;
  auth.user.email = FIREBASE_USER_EMAIL;
  auth.user.password = FIREBASE_USER_PASSWORD;

  config.timeout.socketConnection = 10 * 1000;
  config.timeout.serverResponse   = 10 * 1000;

  fbdo.setBSSLBufferSize(4096, 1024);
  fbCommand.setBSSLBufferSize(4096, 1024);
  fbHistory.setBSSLBufferSize(8192, 2048);

  fbdo.setResponseSize(2048);
  fbCommand.setResponseSize(2048);
  fbHistory.setResponseSize(32768);

  Firebase.reconnectWiFi(true);
  Firebase.begin(&config, &auth);

  firebaseFailCount = 0;
  firebaseStarted = true;
} 
 
void maintainFirebase()
{
  if (WiFi.status() != WL_CONNECTED)
  {
    firebaseServerOnline = false;
    return;
  }

  if (!firebaseStarted) startFirebase();
} 
 
// ===================================================== 
// UPLOAD SENSOR DATA TO FIREBASE 
// ===================================================== 
 
bool saveHistoryRecord(uint64_t timestamp)
{
  FirebaseJson historyJson;
  historyJson.set("timestamp", (double)timestamp);
  historyJson.set("temperature", temperature);
  historyJson.set("humidity", humidity);
  historyJson.set("gas", gasValue);
  historyJson.set("accelX", accelX);
  historyJson.set("accelY", accelY);
  historyJson.set("accelZ", accelZ);
  historyJson.set("gasWarning", gasWarning);
  historyJson.set("accelWarning", accelWarning);
  historyJson.set("tempWarning", tempWarning);
  historyJson.set("humWarning", humWarning);

  char timestampText[24];
  snprintf(timestampText, sizeof(timestampText), "%llu", (unsigned long long)timestamp);
  String historyPath = "/history/";
  historyPath += timestampText;

  if (Firebase.RTDB.setJSON(&fbHistory, historyPath.c_str(), &historyJson))
  {
    Serial.print("History record saved: ");
    Serial.println(timestampText);
    return true;
  }
  Serial.print("History save failed: ");
  Serial.println(fbHistory.errorReason());
  return false;
}
void markFirebaseFailure(const String &reason)
{
  firebaseFailCount++;

  Serial.print("Firebase failure #");
  Serial.print(firebaseFailCount);
  Serial.print(": ");
  Serial.println(reason);
  Serial.print("Free heap: ");
  Serial.println(ESP.getFreeHeap());

      if (firebaseFailCount == 3)
  {
    Serial.print("RSSI: ");
    Serial.println(WiFi.RSSI());
    Serial.print("IP: ");
    Serial.println(WiFi.localIP());
    Serial.print("Gateway: ");
    Serial.println(WiFi.gatewayIP());

    IPAddress dbIP;
    int dnsOK = WiFi.hostByName(
      "mining-smart-monitor-default-rtdb.asia-southeast1.firebasedatabase.app", dbIP);
    Serial.print("DNS: ");
    Serial.println(dnsOK == 1 ? dbIP.toString() : String("FAILED"));

    if (dnsOK == 1)
    {
      WiFiClient testClient;

      Serial.print("TCP test Firebase:443 -> ");
      Serial.println(testClient.connect(dbIP, 443, 5000) ? "OK" : "FAILED");
      testClient.stop();

      Serial.print("TCP test 8.8.8.8:53 -> ");
      Serial.println(testClient.connect(IPAddress(8, 8, 8, 8), 53, 5000) ? "OK" : "FAILED");
      testClient.stop();
    }
  }

  historySessionActive = false;
  historyFirstCleanupDone = false;
  historyRecordCount = 0;

  if (firebaseFailCount >= FIREBASE_OFFLINE_AFTER)
    firebaseServerOnline = false;

  // Every 3rd failure, drop the SSL sessions so the next try is a fresh connection
  if (firebaseFailCount % 3 == 0)
  {
    fbdo.clear();
    fbCommand.clear();
    fbHistory.clear();
  }
}

void uploadToFirebase()
{
  if (WiFi.status() != WL_CONNECTED || !firebaseStarted) return;

  if (!Firebase.ready())
  {
    markFirebaseFailure("not ready (token/connection)");
    return;
  }

  FirebaseJson json;
  json.set("temperature", temperature);
  json.set("humidity", humidity);
  json.set("gas", gasValue);
  json.set("accelX", accelX);
  json.set("accelY", accelY);
  json.set("accelZ", accelZ);
  json.set("gasWarning", gasWarning);
  json.set("accelWarning", accelWarning);
  json.set("tempWarning", tempWarning);
  json.set("humWarning", humWarning);
  json.set("mode", currentMode);
  json.set("lastUpdate/.sv", "timestamp");

  if (Firebase.RTDB.updateNode(&fbdo, "/sensors", &json))
  {
    Serial.println("Firebase: sensor data uploaded");
    firebaseServerOnline = true;
    firebaseFailCount = 0;
    lastFirebaseSuccess = millis();
    dotOnUntil = millis() + 400;   // flash the status dot for 0.4 s

    #if ENABLE_HISTORY
        if (Firebase.RTDB.getDouble(&fbHistory, "/sensors/lastUpdate"))
    {
      uint64_t serverTimestamp = (uint64_t)fbHistory.doubleData();
      if (serverTimestamp > 0)
        saveHistoryRecord(serverTimestamp);
    }
    else
    {
      Serial.print("Could not read Firebase timestamp: ");
      Serial.println(fbHistory.errorReason());
    }
    #endif
  }
  else
  {
    markFirebaseFailure(fbdo.errorReason());
  }
} 
 
// ===================================================== 
// CHECK FIREBASE REMOTE COMMAND 
// ===================================================== 
 
// =====================================================
// APPLY MODE
// =====================================================

// Take a new ADXL baseline (waits for 2 s of stable readings)
void restartADXLCalibration()
{
  adxlBaseSet = false;
  adxlRecalibrating = true;
  stableStartTime = 0;
  adxlChangeCount = 0;
}
void applyMode(int mode, bool saveToFlash)
{
  if (mode == MODE_PRODUCT)
  {
    currentMode = MODE_PRODUCT;
    GAS_WARNING = GAS_WARNING_PRODUCT;
    TEMP_WARNING = TEMP_WARNING_PRODUCT;
    HUM_WARNING  = HUM_WARNING_PRODUCT;
    adxlLimit   = ADXL_LIMIT_PRODUCT;
  }
  else
  {
    currentMode = MODE_PROTOTYPE;
    GAS_WARNING = GAS_WARNING_PROTOTYPE;
    TEMP_WARNING = TEMP_WARNING_PROTOTYPE;
    HUM_WARNING  = HUM_WARNING_PROTOTYPE;
    adxlLimit   = ADXL_LIMIT_PROTOTYPE;
  }

  adxlChangeCount = 0;

    gasWindowOpen = false;
  gasReturnedInTime = false;

  if (saveToFlash)
  {
    modePrefs.begin("mode", false);
    modePrefs.putInt("m", currentMode);
    modePrefs.end();

    // show the first page so the new mode name is visible
    currentScreen = 0;
    lastScreenChange = millis();
  }

  Serial.print("MODE = ");
  Serial.println(currentMode == MODE_PRODUCT ? "PRODUCT" : "PROTOTYPE");
}

// =====================================================
// WRITE COMMAND
// =====================================================

void writeCommand(int value)
{
  if (Firebase.RTDB.setInt(&fbCommand, "/sensors/command", value))
  {
    firebaseCommand = value;
    Serial.print("Firebase command set to ");
    Serial.println(value);
  }
  else
  {
    Serial.print("Command write failed: ");
    Serial.println(fbCommand.errorReason());
  }
}

// =====================================================
// CHECK FIREBASE REMOTE COMMAND
// =====================================================

void checkFirebaseCommand()
{
  if (WiFi.status() != WL_CONNECTED) return;
  if (!firebaseStarted) return;
  if (!Firebase.ready()) return;

  lastFirebaseCommandCheck = millis();

  if (!Firebase.RTDB.getInt(&fbCommand, "/sensors/command"))
  {
    Serial.print("Firebase command read failed: ");
    Serial.println(fbCommand.errorReason());
    return;
  }

  firebaseCommand = fbCommand.intData();

  // ---------------------------------------------
  // MODE SWITCH: 786 = prototype, 404 = product
  // ---------------------------------------------
  if (firebaseCommand == CMD_MODE_PROTOTYPE ||
      firebaseCommand == CMD_MODE_PRODUCT)
  {
    int newMode = (firebaseCommand == CMD_MODE_PRODUCT) ? MODE_PRODUCT : MODE_PROTOTYPE;

    Serial.print("Firebase mode command: ");
    Serial.println(firebaseCommand);

    if (newMode != currentMode) applyMode(newMode, true);

    writeCommand(0);
    return;
  }

  // ---------------------------------------------
  // STOP WARNING (from website / app)
  // ---------------------------------------------
  if (firebaseCommand == CMD_STOP_WARNING)
  {
    Serial.println("Firebase command 2 received");

            if (gasWarning)
    {
      if (currentMode == MODE_PRODUCT)
      {
        // PRODUCT: same as before - stops only when gas is below the limit
        if (gasValue < GAS_WARNING)
        {
          gasWarning = false;
          gasSafe = true;

          // take a new ADXL baseline so the board's new position is not a landslide
          if (!accelWarning) restartADXLCalibration();

          Serial.println("MQ6 WARNING STOPPED BY FIREBASE");
        }
        else
        {
          Serial.println("MQ6 GAS STILL HIGH - WARNING ACTIVE");
        }
      }
      else
      {
        // PROTOTYPE: stops whenever the command arrives
        gasWarning = false;
        gasSafe = (gasValue < GAS_WARNING);
        Serial.println("MQ6 WARNING STOPPED BY FIREBASE");
      }
    }

    if (accelWarning)
    {
      accelWarning = false;

      adxlBaseSet = false;
      adxlRecalibrating = true;
      stableStartTime = 0;

      Serial.println("LANDSLIDE WARNING STOPPED BY FIREBASE");
      Serial.println("ADXL WAITING FOR STABLE VALUE");
    }
        if (tempWarning || humWarning)
    {
      tempWarning = false;
      humWarning  = false;

      tempSafe = (temperature < TEMP_WARNING - TEMP_HYST);
      humSafe  = (humidity < HUM_WARNING - HUM_HYST);

      Serial.println("TEMP/HUMIDITY WARNING STOPPED BY FIREBASE");
    }

    writeCommand(0);
    return;
  }

  // ---------------------------------------------
  // PRODUCT MODE: 196 only for a gas warning that
  // returned below the safe limit within 1 minute
  // ---------------------------------------------
  if (gas196Allowed())
  {
    if (firebaseCommand == 0) writeCommand(CMD_PRODUCT_WARNING);
  }
  else if (firebaseCommand == CMD_PRODUCT_WARNING)
  {
    writeCommand(0);   // not allowed (or warning off) -> back to 0
  }
} 
 
// ===================================================== 
// READ SENSORS 
// ===================================================== 
 
void readSensors() { 
 
  // =================================================== 
  // DHT11 
  // =================================================== 
 
  float t = dht.readTemperature(); 
  float h = dht.readHumidity(); 
 
  if (!isnan(t)) { 
    temperature = t; 
  } 
 
  if (!isnan(h)) { 
    humidity = h; 
  } 
    // ===================================================
  // TEMPERATURE / HUMIDITY WARNINGS
  // ===================================================

  // Temperature
  if (temperature < TEMP_WARNING - TEMP_HYST)
  {
    tempSafe = true;                       // allows a NEW warning later
  }
  else if (temperature >= TEMP_WARNING && tempSafe)
  {
    tempWarning = true;
    tempSafe = false;
    Serial.println("!!! TEMPERATURE WARNING !!!");
  }

  // Humidity
  if (humidity < HUM_WARNING - HUM_HYST)
  {
    humSafe = true;
  }
  else if (humidity >= HUM_WARNING && humSafe)
  {
    humWarning = true;
    humSafe = false;
    Serial.println("!!! HUMIDITY WARNING !!!");
  }
 
 
  // =================================================== 
  // MQ6 
  // =================================================== 
 
  gasValue = analogRead(MQ6_PIN); 
 
 
  // =================================================== 
  // ADXL345 
  // =================================================== 
 
  if (adxlOK) { 
 
    sensors_event_t event; 
 
    adxl.getEvent(&event); 
 
    accelX = 
      event.acceleration.x / 9.80665; 
 
    accelY = 
      event.acceleration.y / 9.80665; 
 
    accelZ = 
      event.acceleration.z / 9.80665; 
 
 
   // =================================================== 
// ADXL345 LANDSLIDE WARNING 
// =================================================== 
 
if (adxlBaseSet &&
    !adxlRecalibrating &&
    millis() >= adxlIgnoreUntil &&
    adxlChanged10Percent())
{
  adxlChangeCount++;

  if (adxlChangeCount >= ADXL_CONFIRM_READINGS && !accelWarning)
  {
    accelWarning = true;

    Serial.println();
    Serial.println("!!! LANDSLIDE WARNING !!!");
    Serial.print("LIMIT: ");
    Serial.print(currentAdxlLimit(), 2);
    Serial.print(" | gasWarning: ");
    Serial.println(gasWarning);
    Serial.print("BASE X/Y/Z: ");
    Serial.print(baseX, 2); Serial.print(" ");
    Serial.print(baseY, 2); Serial.print(" ");
    Serial.println(baseZ, 2);
    Serial.print("NOW  X/Y/Z: ");
    Serial.print(accelX, 2); Serial.print(" ");
    Serial.print(accelY, 2); Serial.print(" ");
    Serial.println(accelZ, 2);
  }
}
else
{
  adxlChangeCount = 0;
} 
  } 
 
 
  // =================================================== 
// MQ6 WARNING 
// =================================================== 
 
// Gas has returned to safe level 
     if (currentMode == MODE_PRODUCT)
  {
    // Very sensitive. Ignore gas for the first minute while the MQ6 heats up.
    // The warning stays ON until it is switched off (OK button or command 2).
    if (millis() >= GAS_WARMUP_PRODUCT && gasValue >= GAS_WARNING)
    {
      if (!gasWarning)
      {
        gasWarning = true;
        gasSafe = false;

        // start the 1-minute window
        gasWarningStart = millis();
        gasWindowOpen = true;
        gasReturnedInTime = false;

        Serial.println("!!! MQ6 GAS WARNING (PRODUCT) !!!");
      }
    }

    if (gasWarning)
    {
      if (gasWindowOpen)
      {
        if (gasValue < GAS_WARNING)
        {
          // back below the safe limit within 1 minute -> 196 is allowed
          gasReturnedInTime = true;
          gasWindowOpen = false;
          Serial.println("GAS RETURNED TO SAFE WITHIN 1 MINUTE");
        }
        else if (millis() - gasWarningStart >= GAS_RETURN_WINDOW)
        {
          // did not return in time -> command stays 0
          gasWindowOpen = false;
          Serial.println("GAS DID NOT RETURN WITHIN 1 MINUTE - COMMAND STAYS 0");
        }
      }
    }
    else
    {
      // no gas warning -> reset
      gasWindowOpen = false;
      gasReturnedInTime = false;
    }
  }
    else
  {
    // PROTOTYPE: the warning stays ON until OK button or command 2
    if (gasValue < GAS_WARNING)
    {
      gasSafe = true;     // allows a NEW warning later, but does NOT clear the current one
    }
    else if (gasSafe)
    {
      if (!gasWarning) Serial.println("!!! MQ6 GAS WARNING !!!");

      gasWarning = true;
      gasSafe = false;
    }
  }
} 
 
 
// ===================================================== 
// ANY WARNING 
// ===================================================== 
 
bool anyWarning() { 
 
    return gasWarning || accelWarning || tempWarning || humWarning; 
} 
// 196 is allowed only for a GAS warning (product mode) that returned below
// the safe limit within 1 minute. Landslide never uses 196.
bool gas196Allowed()
{
  return currentMode == MODE_PRODUCT && gasWarning && gasReturnedInTime;
}
 
 
// ===================================================== 
// SIH SCREEN 
// ===================================================== 
 
// Status dot on screen 0:
//   server offline / connecting -> blinks continually
//   data just uploaded          -> short ON flash
//   otherwise                   -> OFF
bool statusDotOn()
{
  // Wi-Fi is online but the server is offline -> trying to reconnect: blink continually
  if (!setupAPMode &&
      WiFi.status() == WL_CONNECTED &&
      !firebaseServerOnline)
  {
    return (millis() / 500) % 2 == 0;
  }

  // Data was just uploaded -> one short blink
  if (millis() < dotOnUntil) return true;

  // Wi-Fi offline, Wi-Fi not set, or nothing happening -> off
  return false;
}

void showSIH()
{
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);

  display.setTextSize(2);
  display.setCursor(25, 4);
  display.println("MINING");

  display.setTextSize(1);
  display.setCursor(18, 28);
  display.println("SMART MONITOR");

  // Mode name below the title
  const char *modeName = (currentMode == MODE_PRODUCT) ? "PRODUCT MODE" : "PROTOTYPE MODE";
  int textWidth = strlen(modeName) * 6;

  display.drawLine(0, 44, 127, 44, SSD1306_WHITE);
  display.setCursor((SCREEN_WIDTH - textWidth) / 2, 52);
  display.println(modeName);

  // Status dot, top right corner
  if (statusDotOn()) display.fillCircle(123, 4, 2, SSD1306_WHITE);

  display.display();
}
 
 
// ===================================================== 
// DHT SCREEN 
// ===================================================== 
 
void showDHT() { 
 
  display.clearDisplay(); 
 
  display.setTextColor( 
    SSD1306_WHITE 
  ); 
 
  display.setTextSize(1); 
 
  display.setCursor(0, 0); 
 
  display.println("DHT11"); 
 
  display.drawLine( 
    0, 10, 
    127, 10, 
    SSD1306_WHITE 
  ); 
 
  display.setTextSize(2); 
 
  display.setCursor(0, 20); 
 
  display.print("T:"); 
 
  display.print( 
    temperature, 
    1 
  ); 
 
  display.print("C"); 
 
  display.setCursor(0, 45); 
 
  display.print("H:"); 
 
  display.print( 
    humidity, 
    1 
  ); 
 
  display.print("%"); 
 
  display.display(); 
} 
 
 
// ===================================================== 
// MQ6 SCREEN 
// ===================================================== 
 
void showMQ() { 
 
  display.clearDisplay(); 
 
  display.setTextColor( 
    SSD1306_WHITE 
  ); 
 
  display.setTextSize(1); 
 
  display.setCursor(0, 0); 
 
  display.println( 
    "MQ6 GAS SENSOR" 
  ); 
 
  display.drawLine( 
    0, 10, 
    127, 10, 
    SSD1306_WHITE 
  ); 
 
  display.setTextSize(2); 
 
  display.setCursor(0, 20); 
 
  display.print("GAS:"); 
 
  display.setCursor(65, 20); 
 
  display.print( 
    gasValue 
  ); 
 
  display.setTextSize(1); 
 
  display.setCursor(0, 50); 
 
  if (gasValue >= GAS_WARNING) { 
 
    display.print( 
      "WARNING" 
    ); 
 
  } else { 
 
    display.print( 
      "STATUS: OK" 
    ); 
  } 
 
  display.display(); 
} 
 
 
// ===================================================== 
// ADXL345 SCREEN 
// ===================================================== 
 
void showADXL() { 
 
  display.clearDisplay(); 
 
  display.setTextColor( 
    SSD1306_WHITE 
  ); 
 
  display.setTextSize(1); 
 
  display.setCursor(0, 0); 
 
  display.println( 
    "ADXL345" 
  ); 
 
  display.drawLine( 
    0, 10, 
    127, 10, 
    SSD1306_WHITE 
  ); 
 
 
  // Show SET message 
  if (setMessage) { 
 
    display.setTextSize(2); 
 
    display.setCursor(35, 25); 
 
    display.println( 
      "SET" 
    ); 
 
    display.setTextSize(1); 
 
    display.setCursor(22, 48); 
 
    display.println( 
      "VALUE SAVED" 
    ); 
 
    display.display(); 
 
    return; 
  } 
 
 
  // No baseline yet 
  if (!adxlBaseSet) { 
 
    display.setTextSize(1); 
 
    display.setCursor(0, 25); 
 
    display.println( 
      "VALUE NOT SET" 
    ); 
 
    display.setCursor(0, 42); 
 
    display.println( 
      "Long press OK" 
    ); 
 
    display.display(); 
 
    return; 
  } 
 
 
  // Normal ADXL values 
 
  display.setTextSize(1); 
 
  display.setCursor(0, 18); 
 
  display.print("X: "); 
 
  display.print( 
    accelX, 
    2 
  ); 
 
  display.println(" g"); 
 
 
  display.setCursor(0, 32); 
 
  display.print("Y: "); 
 
  display.print( 
    accelY, 
    2 
  ); 
 
  display.println(" g"); 
 
 
  display.setCursor(0, 46); 
 
  display.print("Z: "); 
 
  display.print( 
    accelZ, 
    2 
  ); 
 
  display.println(" g"); 
 
 
  display.display(); 
} 
 
 
// ===================================================== 
// MQ6 WARNING SCREEN 
// ===================================================== 
 
void showMQWarning() { 
 
  display.clearDisplay(); 
 
  display.setTextColor( 
    SSD1306_WHITE 
  ); 
 
  display.setTextSize(2); 
 
  display.setCursor(10, 0); 
 
  display.println( 
    "WARNING!" 
  ); 
 
  display.setTextSize(1); 
 
  display.setCursor(0, 25); 
 
  display.println( 
    "HARMFUL GAS" 
  ); 
 
  display.setCursor(0, 38); 
 
  display.println( 
    "DETECTED!" 
  ); 
 
  display.setTextSize(2); 
 
  display.setCursor(45, 48); 
 
  display.print( 
    gasValue 
  ); 
 
  display.display(); 
} 
 
 
// ===================================================== 
// LANDSLIDE WARNING SCREEN 
// ===================================================== 
 
void showADXLWarning() 
{ 
  display.clearDisplay(); 
 
  display.setTextColor(SSD1306_WHITE); 
 
  // WARNING! 
  display.setTextSize(2); 
  display.setCursor(15, 0); 
  display.println("WARNING!"); 
 
  // Separator 
  display.drawLine( 
    0, 18, 
    127, 18, 
    SSD1306_WHITE 
  ); 
 
  // LANDSLIDE 
  display.setTextSize(1); 
  display.setCursor(15, 24); 
  display.println("LANDSLIDE"); 
 
  display.setCursor(35, 36); 
  display.println("DETECTED!"); 
 
  // Current acceleration 
  display.setCursor(0, 52); 
  display.print("X:"); 
  display.print(accelX, 1); 
 
  display.print(" Y:"); 
  display.print(accelY, 1); 
 
  display.print(" Z:"); 
  display.print(accelZ, 1); 
 
  display.display(); 
} 
 
 
// ===================================================== 
// WARNING SCREEN 
// ===================================================== 
 
void showTempWarning()
{
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);

  display.setTextSize(2);
  display.setCursor(10, 0);
  display.println("WARNING!");

  display.setTextSize(1);
  display.setCursor(0, 25);
  display.println("HIGH TEMPERATURE");

  display.setTextSize(2);
  display.setCursor(20, 42);
  display.print(temperature, 1);
  display.print(" C");

  display.display();
}

void showHumWarning()
{
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);

  display.setTextSize(2);
  display.setCursor(10, 0);
  display.println("WARNING!");

  display.setTextSize(1);
  display.setCursor(0, 25);
  display.println("HIGH HUMIDITY");

  display.setTextSize(2);
  display.setCursor(20, 42);
  display.print(humidity, 1);
  display.print(" %");

  display.display();
}

void showWarningScreen()
{
  // If several warnings are active, show them one by one (2 s each)
  int active[4];
  int n = 0;

  if (gasWarning)   active[n++] = 0;
  if (accelWarning) active[n++] = 1;
  if (tempWarning)  active[n++] = 2;
  if (humWarning)   active[n++] = 3;

  if (n == 0) return;

  int which = active[(millis() / 2000) % n];

  if (which == 0)      showMQWarning();
  else if (which == 1) showADXLWarning();
  else if (which == 2) showTempWarning();
  else                 showHumWarning();
} 
 
 
// =====================================================
// WI-FI + FIREBASE STATUS SCREEN
// =====================================================

void showWiFiStatus()
{
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);

  // ===================================================
  // SETUP AP MODE
  // ===================================================

  if (setupAPMode)
  {
    display.setTextSize(1);

    display.setCursor(0, 0);
    display.println("CONNECT WIFI");

    display.setCursor(0, 16);
    display.println("Open in Browser:");

    display.setCursor(0, 29);
    display.println("192.168.4.1");

    display.setCursor(0, 51);
    display.println("Long OK: CHANGE WIFI");

    display.display();
    return;
  }

  // ===================================================
  // NORMAL WI-FI STATUS
  // ===================================================

  display.setTextSize(1);

  display.setCursor(0, 0);
  display.println("DEVICE STATUS");

  display.drawLine(
    0, 11,
    127, 11,
    SSD1306_WHITE
  );

  // ---------------------------------------------------
  // SYSTEM / WI-FI
  // ---------------------------------------------------

  display.setCursor(0, 20);
  display.print("system:");

  if (WiFi.status() == WL_CONNECTED)
  {
    display.println("online");
  }
  else
  {
    display.println("offline");
  }

  // ---------------------------------------------------
  // FIREBASE SERVER
  // ---------------------------------------------------

  display.setCursor(0, 38);
  display.print("server:");

  if (firebaseServerOnline)
  {
    display.println("online");
  }
  else
  {
    display.println("offline");
  }

  display.display();
} 
 
 
// ===================================================== 
// NORMAL SCREEN 
// ===================================================== 
 
void showCurrentScreen() { 
 
  switch (currentScreen) { 
 
    case 0: 
      showSIH(); 
      break; 
 
    case 1: 
      showDHT(); 
      break; 
 
    case 2: 
      showMQ(); 
      break; 
 
    case 3: 
      showADXL(); 
      break; 
 
    case 4: 
      showWiFiStatus(); 
      break; 
  } 
} 
 
 
// ===================================================== 
// WARNING LED 
// ===================================================== 
 
void warningOutput() { 
 
  if (anyWarning()) { 
 
    if ( 
      millis() - lastBlink >= 
      WARNING_BLINK_TIME 
    ) { 
 
      lastBlink = millis(); 
 
      ledState = !ledState; 
 
      digitalWrite( 
        LED_PIN, 
        ledState 
      ); 
    } 
 
  } 
  else { 
 
    digitalWrite( 
      LED_PIN, 
      LOW 
    ); 
 
    ledState = false; 
  } 
} 
 
 
// ===================================================== 
// SAVE ADXL CURRENT VALUE 
// ===================================================== 
 
void setADXLBase() 
{ 
  if (!adxlOK) 
  { 
    adxlBaseSet = false; 
    return; 
  } 
 
  baseX = accelX; 
  baseY = accelY; 
  baseZ = accelZ; 
 
  adxlBaseSet = true; 
  adxlRecalibrating = false; 
 
  stableStartTime = 0; 
 
  Serial.println("ADXL VALUE SET"); 
 
  // Show SET on OLED 
  setMessage = true; 
  setMessageStart = millis(); 
 
  // GPIO2 ON for 1 second 
  digitalWrite(LED_PIN, HIGH); 
 
  delay(1000); 
 
  digitalWrite(LED_PIN, LOW); 
} 
 
 
// ===================================================== 
// OK BUTTON 
// ===================================================== 
 
void checkOKButton() 
{ 
    bool pressed = digitalRead(OK_BUTTON) == LOW;

  if (pressed) adxlIgnoreUntil = millis() + ADXL_IGNORE_AFTER_BUTTON; 
  
 
  // Button just pressed 
  if (pressed && !okWasPressed) 
  { 
    okPressStart = millis(); 
    okWasPressed = true; 
  } 
 
  // Button is being held 
    if (pressed && okWasPressed && !longPressHandled) 
  { 
    if (millis() - okPressStart >= LONG_PRESS) 
    { 
      // Prevent the action from repeating while button remains held 
            longPressHandled = true; 
 
      // ------------------------------- 
      // STOP MQ6 WARNING 
      // ------------------------------- 
            if (gasWarning)
      {
        if (currentMode == MODE_PRODUCT)
        {
          // PRODUCT: same as before - OK works only when gas is below the limit
          if (gasValue < GAS_WARNING)
          {
            gasWarning = false;
            gasSafe = true;

            // the button press may have moved the board: take a new ADXL baseline
            if (!accelWarning) restartADXLCalibration();

            Serial.println("MQ6 WARNING STOPPED - GAS SAFE");
          }
          else
          {
            Serial.println("MQ6 GAS STILL HIGH - WARNING ACTIVE");
          }
        }
        else
        {
          // PROTOTYPE: OK always stops the warning
          gasWarning = false;
          gasSafe = (gasValue < GAS_WARNING);

          Serial.println("MQ6 WARNING STOPPED BY OK BUTTON");
        }
      } 
 
      // ------------------------------- 
      // STOP ADXL WARNING 
      // ------------------------------- 
      else if (accelWarning) 
      { 
        accelWarning = false; 
 
        // Start automatic recalibration 
        adxlBaseSet = false; 
        adxlRecalibrating = true; 
 
        stableStartTime = 0; 
 
        Serial.println("LANDSLIDE WARNING STOPPED"); 
        Serial.println("ADXL WAITING FOR STABLE VALUE"); 
      } 

            // -------------------------------
      // STOP TEMPERATURE / HUMIDITY WARNING
      // -------------------------------
      else if (tempWarning || humWarning)
      {
        tempWarning = false;
        humWarning  = false;

        tempSafe = (temperature < TEMP_WARNING - TEMP_HYST);
        humSafe  = (humidity < HUM_WARNING - HUM_HYST);

        Serial.println("TEMP/HUMIDITY WARNING STOPPED");
      }
 
      // ------------------------------- 
      // CHANGE WI-FI FROM WI-FI SCREEN 
      // ------------------------------- 
      else if (currentScreen == 4) 
      { 
        resetWiFiSettings(); 
      } 
 
      // ------------------------------- 
      // MANUAL ADXL SET 
      // ------------------------------- 
      else if (currentScreen == 3) 
      { 
        setADXLBase(); 
      } 
    } 
  } 
 
  // Button released 
  if (!pressed) 
  { 
    okWasPressed = false;
    longPressHandled = false; 
  } 
} 
 
// ===================================================== 
// CHANGE BUTTON INTERRUPT 
// ===================================================== 
 
void IRAM_ATTR changeButtonISR() 
{ 
  changeButtonPressed = true; 
} 
 
// ===================================================== 
// CHANGE BUTTON 
// ===================================================== 
 
void checkChangeButton() 
{ 
  static unsigned long lastPressTime = 0; 
 
  // No button press detected 
  if (!changeButtonPressed) 
  { 
    return; 
  } 
 
  // Clear the interrupt flag 
  changeButtonPressed = false; 
 
  // Debounce 
  if (millis() - lastPressTime < 250) 
  { 
    return; 
  } 
 
  lastPressTime = millis(); 
  adxlIgnoreUntil = millis() + ADXL_IGNORE_AFTER_BUTTON;
 
  Serial.println("CHANGE BUTTON PRESSED"); 
 
  // ----------------------------------------- 
  // BLOCK SCREEN CHANGE DURING WARNING 
  // ----------------------------------------- 
 
  if (anyWarning()) 
  { 
    Serial.println("WARNING ACTIVE - SCREEN CHANGE BLOCKED"); 
    return; 
  } 
 
  // ----------------------------------------- 
  // CHANGE SCREEN 
  // ----------------------------------------- 
 
  currentScreen++; 
 
  if (currentScreen > 4) 
  { 
    currentScreen = 0; 
  } 
 
  // Reset 1-minute timer 
  lastScreenChange = millis(); 
 
  Serial.print("SCREEN = "); 
  Serial.println(currentScreen); 
 
  // Immediately show selected screen 
  showCurrentScreen(); 
} 

// =====================================================
// CONNECTION WATCHDOG (restart like power-ON)
// =====================================================

const unsigned long RESTART_IF_SERVER_DOWN = 30000;   // Wi-Fi OK, no upload for 60 s
const unsigned long RESTART_IF_WIFI_DOWN   = 600000;  // Wi-Fi down for 10 min

void connectionWatchdog()
{
  static bool wasConnected = false;
  static unsigned long connectedSince = 0;
  static unsigned long disconnectedSince = 0;

  // Not during Wi-Fi setup page
  if (setupAPMode || !wifiConfigured) return;

  unsigned long now = millis();
  bool connected = (WiFi.status() == WL_CONNECTED);

  if (connected && !wasConnected)  connectedSince = now;
  if (!connected && wasConnected)  disconnectedSince = now;
  wasConnected = connected;

  // Never reboot while a gas / landslide warning is active
  if (anyWarning()) return;

  bool mustRestart = false;

  if (connected)
  {
    // Time since the last good upload (or since Wi-Fi came back)
    unsigned long reference =
      (lastFirebaseSuccess > connectedSince) ? lastFirebaseSuccess : connectedSince;

    if (now - reference >= RESTART_IF_SERVER_DOWN) mustRestart = true;
  }
  else
  {
    if (now - disconnectedSince >= RESTART_IF_WIFI_DOWN) mustRestart = true;
  }

  if (mustRestart)
  {
    Serial.println("WATCHDOG: connection lost, restarting ESP32");
    Serial.print("Free heap: ");
    Serial.println(ESP.getFreeHeap());
    delay(300);
    ESP.restart();
  }
}
 
// ===================================================== 
// SETUP 
// ===================================================== 
 
void setup() { 
 
  Serial.begin(115200); 
 
 
  // =================================================== 
  // GPIO 
  // =================================================== 
 
  pinMode( 
    MQ6_PIN, 
    INPUT 
  ); 
 
  pinMode( 
    LED_PIN, 
    OUTPUT 
  ); 
 
  pinMode( 
    OK_BUTTON, 
    INPUT_PULLUP 
  ); 
 
  pinMode( 
    CHANGE_BUTTON, 
    INPUT_PULLUP 
  ); 
  // CHANGE button interrupt 
attachInterrupt( 
  digitalPinToInterrupt(CHANGE_BUTTON), 
  changeButtonISR, 
  FALLING 
); 
 
 
  digitalWrite( 
    LED_PIN, 
    LOW 
  ); 
 
 
  // =================================================== 
  // ADC 
  // =================================================== 
 
   // GPIO5: ON = normal
  pinMode(NORMAL_PIN, OUTPUT);
  digitalWrite(NORMAL_PIN, HIGH);

  analogReadResolution(12); 
  
 
 
  // =================================================== 
  // I2C 
  // =================================================== 
 
  Wire.begin( 
    SDA_PIN, 
    SCL_PIN 
  ); 
 
 
  // =================================================== 
  // OLED 
  // =================================================== 
 
  if ( 
    !display.begin( 
      SSD1306_SWITCHCAPVCC, 
      OLED_ADDRESS 
    ) 
  ) { 
 
    Serial.println( 
      "OLED ERROR" 
    ); 
 
    while (1); 
  } 
 
 
  // =================================================== 
  // START SCREEN REMOVED 
  // =================================================== 
  // Device starts directly with sensor/system operation. 
  // The SIH screen is shown at the end of setup. 
 
  // =================================================== 
  // DHT 
  // =================================================== 
 
  dht.begin(); 
 
 
  // =================================================== 
  // ADXL345 
  // =================================================== 
 
  if (adxl.begin()) { 
 
    adxlOK = true; 
 
    adxl.setRange( 
      ADXL345_RANGE_2_G 
    ); 
 
    Serial.println( 
      "ADXL345 OK" 
    ); 
 
  } 
  else { 
 
    adxlOK = false; 
 
    Serial.println( 
      "ADXL345 NOT FOUND" 
    ); 
  } 
 
 
  // =================================================== 
  // WI-FI 
  // =================================================== 
  // If no Wi-Fi is saved, ESP32 creates a setup network 
  // and hosts a configuration page at 192.168.4.1. 
  // If Wi-Fi is already saved, connection starts in 
  // the background without blocking the device. 
 
   // Load the saved mode (default: prototype)
  modePrefs.begin("mode", true);
  int savedMode = modePrefs.getInt("m", MODE_PROTOTYPE);
  modePrefs.end();
  applyMode(savedMode, false);

  loadWiFiCredentials(); 
 
  // =================================================== 
  // INITIAL SENSOR READ 
  // =================================================== 
 
  readSensors(); 
 
// Start automatic ADXL baseline detection 
adxlBaseSet = false; 
adxlRecalibrating = true; 
 
stableStartTime = 0; 
 
Serial.println("ADXL AUTO SET STARTED"); 
Serial.println("Waiting for 2 seconds stable..."); 
 
 
  // =================================================== 
  // START SIH SCREEN 
  // =================================================== 
 
  currentScreen = 0; 
 
  lastScreenChange = millis(); 
 
  showSIH(); 
 
 
  Serial.println( 
    "======================" 
  ); 
 
  Serial.println( 
    "SYSTEM READY" 
  ); 
 
  Serial.println( 
    "ADXL BASE: NOT SET" 
  ); 
 
  Serial.println( 
    "======================" 
  ); 
} 
 
 
// ===================================================== 
// LOOP 
// ===================================================== 
 
void loop() 
{ 
  unsigned long now = millis(); 
 
  // =================================================== 
  // WI-FI 
  // =================================================== 
  maintainWiFi(); 
  maintainFirebase(); 
  connectionWatchdog();
 
  // =================================================== 
  // BUTTONS FIRST 
  // =================================================== 
  checkOKButton(); 
  checkChangeButton(); 
 
  // =================================================== 
  // FIREBASE REMOTE COMMAND 
  // =================================================== 
  // When a warning or the 196 condition changes, check/write the command immediately
  static bool prevWarning = false;
  static bool prev196 = false;
  bool warningNow = anyWarning();
  bool want196Now = gas196Allowed();
  if (warningNow != prevWarning || want196Now != prev196)
  {
    prevWarning = warningNow;
    prev196 = want196Now;
    lastFirebaseCommandCheck = 0;
  }

  if (now - lastFirebaseCommandCheck >= FIREBASE_COMMAND_INTERVAL)
  {
    checkFirebaseCommand();
  } 
 
  // =================================================== 
  // SENSOR READ 
  // =================================================== 
  if (now - lastSensorRead >= SENSOR_INTERVAL) 
  { 
    lastSensorRead = now; 
 
    readSensors(); 
    checkAutomaticADXLSet(); 
 
    Serial.print("TEMP: "); 
    Serial.print(temperature); 
 
    Serial.print(" C | HUM: "); 
    Serial.print(humidity); 
 
    Serial.print(" % | MQ6: "); 
    Serial.print(gasValue); 
 
    Serial.print(" | X: "); 
    Serial.print(accelX, 2); 
 
    Serial.print(" | Y: "); 
    Serial.print(accelY, 2); 
 
    Serial.print(" | Z: "); 
    Serial.println(accelZ, 2); 
  } 
 
  // =================================================== 
  // FIREBASE UPLOAD 
  // =================================================== 
      // GPIO5: ON normally, OFF while any warning is active.
  // Placed before the Firebase upload so the pin changes immediately,
  // not after the upload finishes.
  digitalWrite(NORMAL_PIN, anyWarning() ? LOW : HIGH);

  unsigned long uploadInterval =
  (firebaseServerOnline && firebaseFailCount == 0)
    ? FIREBASE_UPLOAD_INTERVAL
    : FIREBASE_RETRY_INTERVAL;

  // Upload immediately when a NEW warning starts
    static bool prevGasWarn = false;
  static bool prevAccelWarn = false;
  static bool prevTempWarn = false;
  static bool prevHumWarn = false;

  bool uploadNow = (gasWarning && !prevGasWarn) ||
                   (accelWarning && !prevAccelWarn) ||
                   (tempWarning && !prevTempWarn) ||
                   (humWarning && !prevHumWarn);

  prevGasWarn = gasWarning;
  prevAccelWarn = accelWarning;
  prevTempWarn = tempWarning;
  prevHumWarn = humWarning;

  if (uploadNow || now - lastFirebaseUpload >= uploadInterval)
  {
    lastFirebaseUpload = now;
    uploadToFirebase();
  } 
 
  // =================================================== 
  // SET MESSAGE TIMER 
  // =================================================== 
  if (setMessage && 
      now - setMessageStart >= SET_MESSAGE_TIME) 
  { 
    setMessage = false; 
  } 
 
  // =================================================== 
  // WARNING LED 
  // =================================================== 
  warningOutput(); 
 
  // =================================================== 
  // DISPLAY 
  // =================================================== 
  if (anyWarning()) 
  { 
    showWarningScreen(); 
  } 
  else 
  { 
    // ===================================================
// RETURN TO SIH AFTER 1 MINUTE
// ===================================================

unsigned long currentTime = millis();

if (currentScreen != 0 &&
    currentTime - lastScreenChange >= SCREEN_RETURN_TIME)
{
  currentScreen = 0;
  lastScreenChange = currentTime;

  Serial.println("1 MINUTE TIMEOUT -> SIH");
}
 
    showCurrentScreen(); 
  } 
 
  delay(5); 
}
