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
#include <time.h>

#define ENABLE_HISTORY 1


#define FIREBASE_API_KEY     ""
#define FIREBASE_DATABASE_URL ""
#define FIREBASE_USER_EMAIL    ""
#define FIREBASE_USER_PASSWORD ""

FirebaseData fbdo;
FirebaseData fbCommand;
FirebaseData fbHistory;
FirebaseAuth auth;
FirebaseConfig config;

bool firebaseStarted = false;
bool firebaseServerOnline = false;

unsigned long lastFirebaseUpload = 0;
unsigned long lastFirebaseSuccess = 0;
unsigned long dotOnUntil = 0;

const unsigned long FIREBASE_UPLOAD_INTERVAL = 5000;
const unsigned long FIREBASE_RETRY_INTERVAL  = 2000;


const size_t HISTORY_MAX_RECORDS = 60;
const unsigned long HISTORY_FIRST_CLEANUP_DELAY = 300000UL;
bool historySessionActive = false;
bool historyFirstCleanupDone = false;
unsigned long historySessionStartMillis = 0;
size_t historyRecordCount = 0;

int firebaseFailCount = 0;
const int FIREBASE_OFFLINE_AFTER = 3;


int firebaseCommand = 0;

unsigned long lastFirebaseCommandCheck = 0;

const unsigned long FIREBASE_COMMAND_INTERVAL = 5000;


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


#define DHT_PIN       4
#define MQ6_PIN       34
#define LED_PIN       2
#define NORMAL_PIN    5

#define OK_BUTTON     18
#define CHANGE_BUTTON 19

#define SDA_PIN       21
#define SCL_PIN       22


volatile bool changeButtonPressed = false;


#define DHTTYPE DHT11
DHT dht(DHT_PIN, DHTTYPE);


#define SCREEN_WIDTH 128
#define SCREEN_HEIGHT 64
#define OLED_ADDRESS 0x3C

Adafruit_SSD1306 display(
  SCREEN_WIDTH,
  SCREEN_HEIGHT,
  &Wire,
  -1
);


Adafruit_ADXL345_Unified adxl =
  Adafruit_ADXL345_Unified(12345);

bool adxlOK = false;


float temperature = 0;
float humidity = 0;

int gasValue = 0;


int GAS_WARNING = 800;


float accelX = 0;
float accelY = 0;
float accelZ = 0;


float baseX = 0;
float baseY = 0;
float baseZ = 0;


const float ADXL_CHANGE_PERCENT = 0.10;

unsigned long adxlIgnoreUntil = 0;
const unsigned long ADXL_IGNORE_AFTER_BUTTON = 4000;
int adxlChangeCount = 0;
const int ADXL_CONFIRM_READINGS = 2;
bool longPressHandled = false;


#define MODE_PROTOTYPE 1
#define MODE_PRODUCT   2

int currentMode = MODE_PROTOTYPE;
Preferences modePrefs;


const int CMD_STOP_WARNING    = 2;
const int CMD_MODE_PROTOTYPE  = 786;
const int CMD_MODE_PRODUCT    = 404;
const int CMD_PRODUCT_WARNING = 196;


const int   GAS_WARNING_PROTOTYPE = 800;
const float ADXL_LIMIT_PROTOTYPE  = 0.15f;


const int   GAS_WARNING_PRODUCT   = 200;
const float ADXL_LIMIT_PRODUCT    = 0.07f;
const float ADXL_LIMIT_PRODUCT_GAS = 0.12f;
const unsigned long GAS_WARMUP_PRODUCT = 60000;

float adxlLimit = ADXL_LIMIT_PROTOTYPE;


const unsigned long GAS_RETURN_WINDOW = 60000;
unsigned long gasWarningStart = 0;
bool gasWindowOpen = false;
bool gasReturnedInTime = false;


bool adxlBaseSet = false;

bool gasWarning = false;
bool accelWarning = false;


bool gasSafe = true;

bool tempWarning = false;
bool humWarning  = false;
bool tempSafe = true;
bool humSafe  = true;


float TEMP_WARNING = 40.0;
float HUM_WARNING  = 90.0;

const float TEMP_WARNING_PROTOTYPE = 40.0;
const float HUM_WARNING_PROTOTYPE  = 90.0;
const float TEMP_WARNING_PRODUCT   = 35.0;
const float HUM_WARNING_PRODUCT    = 80.0;


const float TEMP_HYST = 1.0;
const float HUM_HYST  = 3.0;


int currentScreen = 0;

unsigned long lastScreenChange = 0;

const unsigned long SCREEN_RETURN_TIME = 60000;


unsigned long lastSensorRead = 0;

const unsigned long SENSOR_INTERVAL = 5000;


bool ledState = false;
unsigned long lastBlink = 0;

const unsigned long WARNING_BLINK_TIME = 250;


unsigned long okPressStart = 0;
bool okWasPressed = false;

const unsigned long LONG_PRESS = 2000;


bool setMessage = false;
unsigned long setMessageStart = 0;

const unsigned long SET_MESSAGE_TIME = 1000;


bool adxlRecalibrating = true;

float stableX = 0;
float stableY = 0;
float stableZ = 0;

unsigned long stableStartTime = 0;

const unsigned long ADXL_STABLE_TIME = 2000;
const float ADXL_STABLE_PERCENT = 0.10;
const float ADXL_MIN_CHANGE = 0.05;


float getTotalAcceleration() {

  return sqrt(
    accelX * accelX +
    accelY * accelY +
    accelZ * accelZ
  );
}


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


  if (xChange > xLimit ||
      yChange > yLimit ||
      zChange > zLimit) {

    return true;
  }

  return false;
}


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


void checkAutomaticADXLSet()
{
  if (!adxlOK)
    return;

  if (adxlBaseSet && !adxlRecalibrating)
    return;


  if (stableStartTime == 0)
  {
    stableX = accelX;
    stableY = accelY;
    stableZ = accelZ;

    stableStartTime = millis();

    Serial.println("ADXL: Waiting for stable values...");
    return;
  }


  if (!adxlValuesStable())
  {
    stableX = accelX;
    stableY = accelY;
    stableZ = accelZ;

    stableStartTime = millis();

    Serial.println("ADXL: Movement detected");
    return;
  }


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
      ESP32 setup Powered by TEAM LEADER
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


struct __attribute__((packed)) OfflineSensorRecord {
  uint64_t timestamp;
  float temperature;
  float humidity;
  int32_t gas;
  float accelX, accelY, accelZ;
  uint64_t lastUpdate;
};


static const size_t OFFLINE_SENSOR_CAPACITY = 300;
OfflineSensorRecord offlineSensors[OFFLINE_SENSOR_CAPACITY];
size_t offlineSensorHead = 0;
size_t offlineSensorCount = 0;

struct __attribute__((packed)) OfflineWarningEvent {
  uint32_t sequence;
  uint64_t timestamp;
  uint32_t uptimeMs;
  uint8_t warningType;
  uint8_t active;
};
static const size_t OFFLINE_WARNING_CAPACITY = 80;
OfflineWarningEvent offlineWarnings[OFFLINE_WARNING_CAPACITY];
size_t offlineWarningCount = 0;
uint32_t offlineWarningSequence = 0;
Preferences offlinePrefs;

uint64_t clockBaseEpochMs = 0;
uint32_t clockBaseMillis = 0;
bool clockValid = false;
bool previousOnlineForBuffer = false;
bool previousGasWarning = false, previousAccelWarning = false;
bool previousTempWarning = false, previousHumWarning = false;
bool offlineSyncInProgress = false;
bool firebaseEverOnline = false;

uint64_t offlineNowEpochMs() {
  if (!clockValid) return 0;
  return clockBaseEpochMs + (uint32_t)(millis() - clockBaseMillis);
}

void setOfflineClockFromFirebase(uint64_t epochMs) {
  if (epochMs > 1000000000000ULL) {
    clockBaseEpochMs = epochMs;
    clockBaseMillis = millis();
    clockValid = true;
  }
}

void saveWarningQueueToNVS() {
  offlinePrefs.putUInt("wseq", offlineWarningSequence);
  offlinePrefs.putUChar("wcnt", (uint8_t)offlineWarningCount);
  if (offlineWarningCount > 0)
    offlinePrefs.putBytes("wevents", offlineWarnings,
                          offlineWarningCount * sizeof(OfflineWarningEvent));
  else
    offlinePrefs.remove("wevents");
}

void loadWarningQueueFromNVS() {
  offlineWarningSequence = offlinePrefs.getUInt("wseq", 0);
  size_t stored = offlinePrefs.getUChar("wcnt", 0);
  if (stored > OFFLINE_WARNING_CAPACITY) stored = OFFLINE_WARNING_CAPACITY;
  size_t bytes = stored * sizeof(OfflineWarningEvent);
  if (stored && offlinePrefs.getBytesLength("wevents") >= bytes) {
    offlinePrefs.getBytes("wevents", offlineWarnings, bytes);
    offlineWarningCount = stored;
  } else {
    offlineWarningCount = 0;
  }
}

void queueWarningEvent(uint8_t type, bool active) {

  if (firebaseServerOnline) return;

  OfflineWarningEvent event;
  event.sequence = ++offlineWarningSequence;
  event.timestamp = offlineNowEpochMs();
  event.uptimeMs = millis();
  event.warningType = type;
  event.active = active ? 1 : 0;

  if (offlineWarningCount >= OFFLINE_WARNING_CAPACITY) {
    memmove(&offlineWarnings[0], &offlineWarnings[1],
            (OFFLINE_WARNING_CAPACITY - 1) * sizeof(OfflineWarningEvent));
    offlineWarningCount = OFFLINE_WARNING_CAPACITY - 1;
    Serial.println("Offline warning queue full: oldest event discarded (FIFO)");
  }
  offlineWarnings[offlineWarningCount++] = event;
  saveWarningQueueToNVS();
  Serial.printf("Saved offline warning event type=%u active=%u\n", type, active);
}

void detectWarningEvents() {
  if (gasWarning != previousGasWarning) { queueWarningEvent(1, gasWarning); previousGasWarning = gasWarning; }
  if (accelWarning != previousAccelWarning) { queueWarningEvent(2, accelWarning); previousAccelWarning = accelWarning; }
  if (tempWarning != previousTempWarning) { queueWarningEvent(3, tempWarning); previousTempWarning = tempWarning; }
  if (humWarning != previousHumWarning) { queueWarningEvent(4, humWarning); previousHumWarning = humWarning; }
}

void queueOfflineSensorSample() {

  if (firebaseServerOnline) return;
  OfflineSensorRecord r;
  r.timestamp = offlineNowEpochMs();
  r.lastUpdate = r.timestamp ? r.timestamp : (uint64_t)millis();
  r.temperature = temperature;
  r.humidity = humidity;
  r.gas = gasValue;
  r.accelX = accelX; r.accelY = accelY; r.accelZ = accelZ;

  size_t index;
  if (offlineSensorCount < OFFLINE_SENSOR_CAPACITY) {
    index = (offlineSensorHead + offlineSensorCount) % OFFLINE_SENSOR_CAPACITY;
    offlineSensorCount++;
  } else {
    index = offlineSensorHead;
    offlineSensorHead = (offlineSensorHead + 1) % OFFLINE_SENSOR_CAPACITY;
    Serial.println("Offline RAM queue full: oldest sensor sample discarded (FIFO)");
  }
  offlineSensors[index] = r;
}

bool uploadOneOfflineSensor(const OfflineSensorRecord &r) {
  FirebaseJson j;
  j.set("timestamp", (double)r.timestamp);
  j.set("temperature", r.temperature);
  j.set("humidity", r.humidity);
  j.set("gas", r.gas);
  j.set("accelX", r.accelX);
  j.set("accelY", r.accelY);
  j.set("accelZ", r.accelZ);
  j.set("lastUpdate", (double)r.lastUpdate);
  return Firebase.RTDB.pushJSON(&fbHistory, "/history", &j);
}

bool uploadOneOfflineWarning(const OfflineWarningEvent &e) {
  FirebaseJson j;
  j.set("sequence", (int)e.sequence);
  j.set("timestamp", (double)e.timestamp);
  j.set("uptimeMs", (double)e.uptimeMs);
  j.set("warningType", (int)e.warningType);
  j.set("warning", e.warningType == 1 ? "gas" : e.warningType == 2 ? "movement" : e.warningType == 3 ? "temperature" : "humidity");
  j.set("event", e.active ? "started" : "cleared");
  j.set("active", e.active == 1);
  return Firebase.RTDB.pushJSON(&fbHistory, "/warningHistory", &j);
}

void syncOfflineBuffers() {
  if (offlineSyncInProgress || WiFi.status() != WL_CONNECTED || !firebaseStarted || !Firebase.ready()) return;
  offlineSyncInProgress = true;
  Serial.printf("Offline sync started: %u sensor samples, %u warning events\n",
                (unsigned)offlineSensorCount, (unsigned)offlineWarningCount);


  while (offlineSensorCount > 0 && Firebase.ready()) {
    OfflineSensorRecord &r = offlineSensors[offlineSensorHead];
    if (!uploadOneOfflineSensor(r)) {
      Serial.println(String("Offline sensor upload failed: ") + fbHistory.errorReason());
      break;
    }
    offlineSensorHead = (offlineSensorHead + 1) % OFFLINE_SENSOR_CAPACITY;
    offlineSensorCount--;
    yield();
  }


  while (offlineWarningCount > 0 && Firebase.ready()) {
    if (!uploadOneOfflineWarning(offlineWarnings[0])) {
      Serial.println(String("Offline warning upload failed: ") + fbHistory.errorReason());
      break;
    }
    if (offlineWarningCount > 1)
      memmove(&offlineWarnings[0], &offlineWarnings[1],
              (offlineWarningCount - 1) * sizeof(OfflineWarningEvent));
    offlineWarningCount--;
    saveWarningQueueToNVS();
    yield();
  }

  Serial.printf("Offline sync remaining: %u sensor samples, %u warning events\n",
                (unsigned)offlineSensorCount, (unsigned)offlineWarningCount);
  offlineSyncInProgress = false;
}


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
  firebaseServerOnline = false;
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
    if (!firebaseEverOnline) {

      offlineSensorHead = 0;
      offlineSensorCount = 0;
      firebaseEverOnline = true;
    }
    dotOnUntil = millis() + 400;

    #if ENABLE_HISTORY
        if (Firebase.RTDB.getDouble(&fbHistory, "/sensors/lastUpdate"))
    {
      uint64_t serverTimestamp = (uint64_t)fbHistory.doubleData();
      if (serverTimestamp > 0) {
        setOfflineClockFromFirebase(serverTimestamp);

      }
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


    currentScreen = 0;
    lastScreenChange = millis();
  }

  Serial.print("MODE = ");
  Serial.println(currentMode == MODE_PRODUCT ? "PRODUCT" : "PROTOTYPE");
}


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


  if (firebaseCommand == CMD_STOP_WARNING)
  {
    Serial.println("Firebase command 2 received");

            if (gasWarning)
    {
      if (currentMode == MODE_PRODUCT)
      {

        if (gasValue < GAS_WARNING)
        {
          gasWarning = false;
          gasSafe = true;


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


  if (gas196Allowed())
  {
    if (firebaseCommand == 0) writeCommand(CMD_PRODUCT_WARNING);
  }
  else if (firebaseCommand == CMD_PRODUCT_WARNING)
  {
    writeCommand(0);
  }
}


void readSensors() {


  float t = dht.readTemperature();
  float h = dht.readHumidity();

  if (!isnan(t)) {
    temperature = t;
  }

  if (!isnan(h)) {
    humidity = h;
  }


  if (temperature < TEMP_WARNING - TEMP_HYST)
  {
    tempSafe = true;
  }
  else if (temperature >= TEMP_WARNING && tempSafe)
  {
    tempWarning = true;
    tempSafe = false;
    Serial.println("!!! TEMPERATURE WARNING !!!");
  }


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


  gasValue = analogRead(MQ6_PIN);


  if (adxlOK) {

    sensors_event_t event;

    adxl.getEvent(&event);

    accelX =
      event.acceleration.x / 9.80665;

    accelY =
      event.acceleration.y / 9.80665;

    accelZ =
      event.acceleration.z / 9.80665;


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


     if (currentMode == MODE_PRODUCT)
  {


    if (millis() >= GAS_WARMUP_PRODUCT && gasValue >= GAS_WARNING)
    {
      if (!gasWarning)
      {
        gasWarning = true;
        gasSafe = false;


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

          gasReturnedInTime = true;
          gasWindowOpen = false;
          Serial.println("GAS RETURNED TO SAFE WITHIN 1 MINUTE");
        }
        else if (millis() - gasWarningStart >= GAS_RETURN_WINDOW)
        {

          gasWindowOpen = false;
          Serial.println("GAS DID NOT RETURN WITHIN 1 MINUTE - COMMAND STAYS 0");
        }
      }
    }
    else
    {

      gasWindowOpen = false;
      gasReturnedInTime = false;
    }
  }
    else
  {

    if (gasValue < GAS_WARNING)
    {
      gasSafe = true;
    }
    else if (gasSafe)
    {
      if (!gasWarning) Serial.println("!!! MQ6 GAS WARNING !!!");

      gasWarning = true;
      gasSafe = false;
    }
  }
}


bool anyWarning() {

    return gasWarning || accelWarning || tempWarning || humWarning;
}


bool gas196Allowed()
{
  return currentMode == MODE_PRODUCT && gasWarning && gasReturnedInTime;
}


bool statusDotOn()
{

  if (!setupAPMode &&
      WiFi.status() == WL_CONNECTED &&
      !firebaseServerOnline)
  {
    return (millis() / 500) % 2 == 0;
  }


  if (millis() < dotOnUntil) return true;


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


  const char *modeName = (currentMode == MODE_PRODUCT) ? "PRODUCT MODE" : "PROTOTYPE MODE";
  int textWidth = strlen(modeName) * 6;

  display.drawLine(0, 44, 127, 44, SSD1306_WHITE);
  display.setCursor((SCREEN_WIDTH - textWidth) / 2, 52);
  display.println(modeName);


  if (statusDotOn()) display.fillCircle(123, 4, 2, SSD1306_WHITE);

  display.display();
}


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


void showADXLWarning()
{
  display.clearDisplay();

  display.setTextColor(SSD1306_WHITE);


  display.setTextSize(2);
  display.setCursor(15, 0);
  display.println("WARNING!");


  display.drawLine(
    0, 18,
    127, 18,
    SSD1306_WHITE
  );


  display.setTextSize(1);
  display.setCursor(15, 24);
  display.println("LANDSLIDE");

  display.setCursor(35, 36);
  display.println("DETECTED!");


  display.setCursor(0, 52);
  display.print("X:");
  display.print(accelX, 1);

  display.print(" Y:");
  display.print(accelY, 1);

  display.print(" Z:");
  display.print(accelZ, 1);

  display.display();
}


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


void showWiFiStatus()
{
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);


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


  display.setTextSize(1);

  display.setCursor(0, 0);
  display.println("DEVICE STATUS");

  display.drawLine(
    0, 11,
    127, 11,
    SSD1306_WHITE
  );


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


  setMessage = true;
  setMessageStart = millis();


  digitalWrite(LED_PIN, HIGH);

  delay(1000);

  digitalWrite(LED_PIN, LOW);
}


void checkOKButton()
{
    bool pressed = digitalRead(OK_BUTTON) == LOW;

  if (pressed) adxlIgnoreUntil = millis() + ADXL_IGNORE_AFTER_BUTTON;


  if (pressed && !okWasPressed)
  {
    okPressStart = millis();
    okWasPressed = true;
  }


    if (pressed && okWasPressed && !longPressHandled)
  {
    if (millis() - okPressStart >= LONG_PRESS)
    {

            longPressHandled = true;


            if (gasWarning)
      {
        if (currentMode == MODE_PRODUCT)
        {

          if (gasValue < GAS_WARNING)
          {
            gasWarning = false;
            gasSafe = true;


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

          gasWarning = false;
          gasSafe = (gasValue < GAS_WARNING);

          Serial.println("MQ6 WARNING STOPPED BY OK BUTTON");
        }
      }


      else if (accelWarning)
      {
        accelWarning = false;


        adxlBaseSet = false;
        adxlRecalibrating = true;

        stableStartTime = 0;

        Serial.println("LANDSLIDE WARNING STOPPED");
        Serial.println("ADXL WAITING FOR STABLE VALUE");
      }


      else if (tempWarning || humWarning)
      {
        tempWarning = false;
        humWarning  = false;

        tempSafe = (temperature < TEMP_WARNING - TEMP_HYST);
        humSafe  = (humidity < HUM_WARNING - HUM_HYST);

        Serial.println("TEMP/HUMIDITY WARNING STOPPED");
      }


      else if (currentScreen == 4)
      {
        resetWiFiSettings();
      }


      else if (currentScreen == 3)
      {
        setADXLBase();
      }
    }
  }


  if (!pressed)
  {
    okWasPressed = false;
    longPressHandled = false;
  }
}


void IRAM_ATTR changeButtonISR()
{
  changeButtonPressed = true;
}


void checkChangeButton()
{
  static unsigned long lastPressTime = 0;


  if (!changeButtonPressed)
  {
    return;
  }


  changeButtonPressed = false;


  if (millis() - lastPressTime < 250)
  {
    return;
  }

  lastPressTime = millis();
  adxlIgnoreUntil = millis() + ADXL_IGNORE_AFTER_BUTTON;

  Serial.println("CHANGE BUTTON PRESSED");


  if (anyWarning())
  {
    Serial.println("WARNING ACTIVE - SCREEN CHANGE BLOCKED");
    return;
  }


  currentScreen++;

  if (currentScreen > 4)
  {
    currentScreen = 0;
  }


  lastScreenChange = millis();

  Serial.print("SCREEN = ");
  Serial.println(currentScreen);


  showCurrentScreen();
}


const unsigned long RESTART_IF_SERVER_DOWN = 30000;
const unsigned long RESTART_IF_WIFI_DOWN   = 600000;

void connectionWatchdog()
{
  static bool wasConnected = false;
  static unsigned long connectedSince = 0;
  static unsigned long disconnectedSince = 0;


  if (setupAPMode || !wifiConfigured) return;

  unsigned long now = millis();
  bool connected = (WiFi.status() == WL_CONNECTED);

  if (connected && !wasConnected)  connectedSince = now;
  if (!connected && wasConnected)  disconnectedSince = now;
  wasConnected = connected;


  if (anyWarning()) return;

  bool mustRestart = false;

  if (connected)
  {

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


void setup() {

  Serial.begin(115200);
  offlinePrefs.begin("offbackup", false);
  loadWarningQueueFromNVS();
  Serial.printf("Restored %u pending warning events from internal flash\n", (unsigned)offlineWarningCount);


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

attachInterrupt(
  digitalPinToInterrupt(CHANGE_BUTTON),
  changeButtonISR,
  FALLING
);


  digitalWrite(
    LED_PIN,
    LOW
  );


  pinMode(NORMAL_PIN, OUTPUT);
  digitalWrite(NORMAL_PIN, HIGH);

  analogReadResolution(12);


  Wire.begin(
    SDA_PIN,
    SCL_PIN
  );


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


  dht.begin();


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


  modePrefs.begin("mode", true);
  int savedMode = modePrefs.getInt("m", MODE_PROTOTYPE);
  modePrefs.end();
  applyMode(savedMode, false);

  loadWiFiCredentials();


  readSensors();


adxlBaseSet = false;
adxlRecalibrating = true;

stableStartTime = 0;

Serial.println("ADXL AUTO SET STARTED");
Serial.println("Waiting for 2 seconds stable...");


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


void loop()
{
  unsigned long now = millis();


  maintainWiFi();
  maintainFirebase();
  connectionWatchdog();


  checkOKButton();
  checkChangeButton();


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


  if (now - lastSensorRead >= SENSOR_INTERVAL)
  {
    lastSensorRead = now;

    readSensors();
    checkAutomaticADXLSet();
    queueOfflineSensorSample();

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


  detectWarningEvents();


  if (firebaseEverOnline && WiFi.status() == WL_CONNECTED && firebaseStarted && Firebase.ready()) {
    syncOfflineBuffers();
  }


  digitalWrite(NORMAL_PIN, anyWarning() ? LOW : HIGH);

  unsigned long uploadInterval =
  (firebaseServerOnline && firebaseFailCount == 0)
    ? FIREBASE_UPLOAD_INTERVAL
    : FIREBASE_RETRY_INTERVAL;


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


  if (setMessage &&
      now - setMessageStart >= SET_MESSAGE_TIME)
  {
    setMessage = false;
  }


  warningOutput();


  if (anyWarning())
  {
    showWarningScreen();
  }
  else
  {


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
