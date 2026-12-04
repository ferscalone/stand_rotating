import { useId, useState, type FormEvent } from "react";
import { INSTALLATION, LIMITS } from "../config";
import type { Telemetry } from "../types";
import { fmtNum } from "../programLogic";

interface Props {
  telemetry: Telemetry | null;
}

const LASER_THRESHOLD_KEY = `rotate.${INSTALLATION}.laser_threshold_ma`;
const MAX_THRESHOLD_MA = Math.round(LIMITS.currentLimitMax * 1000);

function readLaserThreshold(): number | null {
  try {
    const value = Number(localStorage.getItem(LASER_THRESHOLD_KEY));
    if (Number.isInteger(value) && value >= 1 && value <= MAX_THRESHOLD_MA) return value;
  } catch {
    // Панель работает и при недоступном хранилище браузера.
  }
  return null;
}

/** Измерения INA219 и индикация питания лазера по току. */
export function PowerCard({ telemetry: t }: Props) {
  const [threshold, setThreshold] = useState(readLaserThreshold);
  const [thresholdInput, setThresholdInput] = useState(threshold?.toString() ?? "");
  const thresholdId = useId();
  const ok = t?.ina_ok === 1;
  const limit = t?.cfg_current_limit_a ?? 0;
  const amps = ok && Number.isFinite(t.current_a) ? Math.abs(t.current_a) : null;
  const load = amps !== null && limit > 0 ? Math.min(100, (amps / limit) * 100) : 0;
  const laserOn = threshold !== null && amps !== null && Math.round(amps * 1000) >= threshold;
  const laserStatus =
    amps === null ? "Нет данных" : threshold === null ? "Порог не задан" : laserOn ? "Включён" : "Выключен";

  const saveThreshold = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const next = thresholdInput === "" ? null : Number(thresholdInput);
    if (next !== null && (!Number.isInteger(next) || next < 1 || next > MAX_THRESHOLD_MA)) return;
    setThreshold(next);
    try {
      if (next === null) localStorage.removeItem(LASER_THRESHOLD_KEY);
      else localStorage.setItem(LASER_THRESHOLD_KEY, String(next));
    } catch {
      // При недоступном хранилище порог действует до перезагрузки страницы.
    }
  };

  return (
    <section className="card col-4 stretch">
      <div className="title">
        <h2>Ток (INA219)</h2>
        {t && <span className={`tag ${ok ? "ok" : "fault"}`}>{ok ? "Датчик в норме" : "Нет датчика"}</span>}
      </div>

      <div className="force">
        <span className="group">
          {amps !== null ? (
            <>
              <span className="val num">{fmtNum(amps, 3)}</span>
              <span className="unit">А</span>
            </>
          ) : (
            <span className="val empty">–</span>
          )}
        </span>
      </div>

      {limit > 0 && (
        <div className="progress-track" title={`Загрузка относительно порога ${limit} А`}>
          <div className={`progress-fill ${load > 85 ? "hot" : ""}`} style={{ width: `${load}%` }} />
        </div>
      )}

      <div className="meta-list">
        <div className="row">
          <span>Лазер по току</span>
          <span role="status" className={`tag${laserOn ? " ok" : ""}`}>{laserStatus}</span>
        </div>
        <div className="row">
          <span>Напряжение</span>
          {ok ? <span className="val num">{fmtNum(t!.voltage_v, 2)} В</span> : <span className="val empty">–</span>}
        </div>
        <div className="row">
          <span>Мощность</span>
          {ok ? <span className="val num">{fmtNum(Math.abs(t!.power_w), 1)} Вт</span> : <span className="val empty">–</span>}
        </div>
        <div className="row">
          <span>Порог аварии</span>
          {t ? (
            <span className="val num">{limit > 0 ? `${fmtNum(limit, 2)} А` : "выключен"}</span>
          ) : (
            <span className="val empty">–</span>
          )}
        </div>
      </div>

      <details className="laser-threshold">
        <summary className="hint">Порог лазера{threshold === null ? "" : ` · ${threshold} мА`}</summary>
        <form className="laser-threshold-form" onSubmit={saveThreshold}>
          <label htmlFor={thresholdId} className="hint">Ток включения, мА</label>
          <div className="stepper">
            <input
              id={thresholdId}
              type="number"
              min={1}
              max={MAX_THRESHOLD_MA}
              step={1}
              className="num"
              value={thresholdInput}
              onChange={(event) => setThresholdInput(event.target.value)}
            />
          </div>
          <button type="submit" className="chip small">Сохранить</button>
        </form>
        <p className="hint">
          Задайте порог между током выключенного и включённого лазера. Пустое поле при сохранении сбрасывает порог.
        </p>
      </details>
    </section>
  );
}
