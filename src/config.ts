export const INSTALLATION = location.pathname.split("/")[1] || "rotate";

export const FIRMWARE = {
  rpmDefault: 30,
  accelRpmS: 20, // ACCEL_RPM_S_DEFAULT
  currentLimitA: 0, // CURRENT_LIMIT_A_DEFAULT (0 - защита выключена)
  holdIdle: true, // HOLD_IDLE_DEFAULT
  hallMask: 3, // HALL_MASK_DEFAULT: оба датчика Холла в контроле
  hallTol: 1, // HALL_TOL_DEFAULT
  currentMinA: 0, // CURRENT_MIN_A_DEFAULT (0 - проверка выключена)
} as const;

export const LIMITS = {
  rpmMin: 0.1,
  rpmMax: 200, // об/мин реального вала (1/16 шага, см. units.ts)
  accelMin: 1,
  accelMax: 250, // прошивка: 1000 своих об/мин/с = 250 реальных при 1/16
  currentLimitMax: 3.2,
  modulesMax: 64,
  cyclesMin: 1,
  cyclesMax: 1_000_000,
  revsMin: 0.01,
  revsMax: 250_000, // прошивка: 1 000 000 своих оборотов = 250 000 реальных
  pauseMsMax: 3_600_000,
  nameMax: 40,
  hallTolMax: 20, // HALL_TOL_MAX
} as const;

export const httpBase = () => "/" + INSTALLATION + "/device";
export const wsUrl = () => {
  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  return protocol + "//" + location.host + httpBase() + "/ws";
};
