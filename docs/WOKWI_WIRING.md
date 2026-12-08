# Wokwi / ESP32 қосылу схемасы

| HC-SR04 | ESP32 |
|---|---|
| VCC | 5V (Wokwi: VIN) |
| GND | GND |
| TRIG | GPIO 5 |
| ECHO | GPIO 18 (нақты құрылғыда кернеу бөлгіш арқылы: 5 В -> 3.3 В) |

Wokwi: wokwi.com -> New Project -> ESP32 -> сенсор қосу (HC-SR04) -> `smart_parking_sensor.ino` кодын қою.
Сенсордың алдындағы қашықтықты (Distance) 20 см қылсаңыз -> орын "occupied", 100 см қылсаңыз -> "free".

## API-ді қолмен тексеру (curl, құрылғысыз)
curl -X POST https://smart-parking-nine-eta.vercel.app/api/sensor \
  -H "Content-Type: application/json" -H "x-api-key: СІЗДІҢ_КІЛТ" \
  -d '{"lot_id":"station","label":"A2","distance_cm":20}'
