// ─── PANEL DE DOCUMENTOS ─────────────────────────────────────────────────────
// Primera pantalla de un encargo nuevo: un cuadro por cada cosa que el perito
// reúne (encargo, póliza, fecha de visita, fotos, notas, facturas y otros).
// Qué entra en cada cuadro y qué falta lo decide lib/dominio/panelDocumentos.js;
// leer los PDF y subir los archivos, Peritia.jsx. La paleta llega por props.
import { useRef, useState } from "react";
import {
  FileText, Shield, Calendar, Camera, Mic, Receipt, Folder, Plus, X, Check, Sparkles, AlertTriangle, Loader2,
} from "lucide-react";
import {
  CUADROS, anadirArchivos, quitarArchivo, tieneAlgo, faltaPara, progresoObligatorios, fechaDeCalendario, fechaParaCalendario,
} from "../lib/dominio/panelDocumentos.js";

const ICONOS = { encargo: FileText, poliza: Shield, visita: Calendar, fotos: Camera, notas: Mic, facturas: Receipt, otros: Folder };
const ACEPTA = { pdf: ".pdf,application/pdf", imagen: "image/*" };
const MODOS = [["PRESENCIAL", "Visita presencial"], ["VIDEO", "Por vídeo"]];

const estilos = C => `
  .panel-docs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px;margin-bottom:20px;align-items:stretch}
  .panel-docs .cuadro{border:1px solid ${C.border};border-radius:14px;background:${C.white};padding:18px;display:flex;flex-direction:column;gap:12px;min-width:0;box-shadow:0 1px 2px rgba(27,36,48,.06),0 4px 14px rgba(27,36,48,.06)}
  .panel-docs .cuadro.falta{border-color:rgba(192,57,43,.4)}
  .panel-docs .cuadro.encima{border:2px dashed ${C.accent};background:${C.accentLight}}
  .panel-docs .cuadro.lleno{border-color:${C.green}}
  .panel-docs .cab{display:flex;gap:12px;align-items:flex-start}
  .panel-docs .ico{width:46px;height:46px;border-radius:13px;flex-shrink:0;display:flex;align-items:center;justify-content:center;background:${C.accentLight};color:${C.accent}}
  .panel-docs .lleno .ico{background:${C.greenBg};color:${C.green}}
  .panel-docs h2{font-size:18px;font-weight:700;line-height:1.25}
  .panel-docs .marca{display:inline-flex;align-items:center;gap:5px;margin-top:4px;padding:2px 10px;border-radius:20px;font-size:13px;font-weight:700;background:${C.tag};color:${C.muted}}
  .panel-docs .marca.falta{background:${C.redBg};color:${C.red}}
  .panel-docs .marca.listo{background:${C.greenBg};color:${C.green}}
  .panel-prog{margin:0 0 18px;max-width:360px}
  .panel-prog b{font-size:16px}
  .panel-prog .pista{height:10px;border-radius:6px;background:${C.border};margin-top:6px;overflow:hidden}
  .panel-prog .pista i{display:block;height:100%;border-radius:6px;background:${C.accent};transition:width .3s}
  .panel-prog.completo .pista i{background:${C.green}}
  .panel-docs .ayuda-c{font-size:15px;color:${C.muted};line-height:1.4}
  .panel-docs ul{list-style:none;display:flex;flex-direction:column;gap:6px;max-height:230px;overflow-y:auto}
  .panel-docs li{display:flex;align-items:center;gap:8px;background:${C.bg};border:1px solid ${C.border};border-radius:10px;padding:4px 4px 4px 12px;font-size:15px}
  .panel-docs li .nom{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
  .panel-docs li select{font-family:inherit;font-size:14px;font-weight:600;border:1px solid ${C.border};border-radius:7px;background:${C.white};min-height:40px;padding:0 4px;color:${C.ink}}
  .panel-docs li button{width:40px;height:40px;flex-shrink:0;background:none;border:none;cursor:pointer;color:${C.muted};display:flex;align-items:center;justify-content:center;border-radius:8px}
  .panel-docs li button:hover{color:${C.red}}
  .panel-docs .btn-g{margin-top:auto}
  .panel-docs input[type=date]{width:100%;min-height:48px;padding:9px 12px;border:1px solid ${C.border};border-radius:9px;font-family:inherit;font-size:16px;background:${C.white};color:${C.ink}}
  .panel-docs .modos{display:flex;gap:8px}
  .panel-docs .modos button{flex:1;min-height:44px;border-radius:9px;border:2px solid ${C.border};background:${C.white};font-family:inherit;font-size:15px;font-weight:600;color:${C.ink};cursor:pointer}
  .panel-docs .modos button[aria-pressed=true]{border-color:${C.green};background:${C.greenBg};color:${C.green}}
  .panel-pie{position:sticky;bottom:0;background:${C.white};border:1px solid ${C.border};border-radius:12px;padding:14px 18px;display:flex;align-items:center;gap:16px;box-shadow:0 -4px 16px rgba(0,0,0,.07)}
  .panel-pie .estado{flex:1;min-width:0;font-size:16px;line-height:1.45}
  .panel-pie .acciones{display:flex;gap:10px;flex-shrink:0}
  .panel-pie button:disabled{opacity:.5;cursor:default}
  .panel-enlaces{display:flex;flex-wrap:wrap;gap:4px 22px;margin-top:14px}
  .panel-enlaces button{background:none;border:none;cursor:pointer;font-family:inherit;font-size:15px;font-weight:600;color:${C.accent};text-decoration:underline;min-height:44px;padding:0}
  @media(max-width:980px){.panel-docs{grid-template-columns:repeat(2,minmax(0,1fr))}}
  @media(max-width:767px){
    .panel-docs{grid-template-columns:minmax(0,1fr);gap:12px}
    .panel-pie{position:static;flex-direction:column;align-items:stretch;padding:12px 14px;gap:10px}
    .panel-pie .estado{font-size:15px;flex:none}
    .panel-pie .acciones{flex-direction:column}
  }
`;

const Cuadro = ({ c, lleno, onArchivos, onQuitar, children }) => {
  const ref = useRef(), [encima, setEncima] = useState(false);
  const Icono = ICONOS[c.id];
  const soltar = c.tipos ? {
    onDragOver: e => { e.preventDefault(); setEncima(true); },
    onDragLeave: e => { if (!e.currentTarget.contains(e.relatedTarget)) setEncima(false); },
    onDrop: e => { e.preventDefault(); setEncima(false); onArchivos(e.dataTransfer.files); },
  } : {};
  return (
    <section className={`cuadro${lleno ? " lleno" : ""}${!lleno && c.obligatorio ? " falta" : ""}${encima ? " encima" : ""}`} aria-label={c.titulo} {...soltar}>
      <div className="cab">
        <span className="ico">{lleno ? <Check size={24} /> : <Icono size={22} />}</span>
        <div style={{ minWidth: 0 }}>
          <h2>{c.titulo}</h2>
          <div className={`marca${lleno ? " listo" : c.obligatorio ? " falta" : ""}`}>{lleno ? <><Check size={13} />Listo</> : c.obligatorio ? <><AlertTriangle size={13} />Falta</> : "Opcional"}</div>
        </div>
      </div>
      <p className="ayuda-c">{c.ayuda}</p>
      {children}
      {c.tipos && <button type="button" className={lleno ? "btn-g n" : "btn-g"} aria-label={`${lleno ? c.varios ? "Añadir más" : "Cambiar" : "Añadir"}: ${c.titulo}`}
        onClick={() => ref.current.click()}>
        {(!lleno || c.varios) && <Plus size={18} />}{lleno ? c.varios ? "Añadir más" : "Cambiar archivo" : "Añadir"}</button>}
      {c.tipos && <input ref={ref} type="file" multiple={!!c.varios} accept={c.tipos.map(t => ACEPTA[t]).join(",")} style={{ display: "none" }}
        onChange={e => { onArchivos(Array.from(e.target.files)); e.target.value = ""; }} />}
    </section>
  );
};

// `Notas` es el cuadro de texto con dictado de Peritia.jsx.
export default function PanelDocumentos({ panel, onPanel, onLeer, onSinPoliza, onSinDocumentos, onAnterior, C, Notas, avisoLectura }) {
  const [aviso, setAviso] = useState("");
  const anadir = id => archivos => { const r = anadirArchivos(panel, id, archivos); setAviso(r.aviso); onPanel(r.panel); };
  const quitar = (id, i) => { setAviso(""); onPanel(quitarArchivo(panel, id, i)); };
  const visita = cambios => onPanel({ ...panel, visita: { ...panel.visita, ...cambios } });
  const obligatorios = faltaPara(panel, true), opcionales = faltaPara(panel, false);
  const nombres = l => l.map(c => c.titulo.toLowerCase()).join(", ");
  const listo = obligatorios.length === 0, prog = progresoObligatorios(panel);

  const contenido = c => {
    if (c.id === "visita") return <>
      <input type="date" aria-label="Fecha de visita" value={fechaParaCalendario(panel.visita.fecha)}
        onChange={e => visita({ fecha: fechaDeCalendario(e.target.value) })} />
      {panel.visita.fecha && <div className="modos" role="group" aria-label="Cómo es la visita">
        {MODOS.map(([v, t]) => <button key={v} type="button" aria-pressed={panel.visita.modo === v}
          onClick={() => visita({ modo: panel.visita.modo === v ? "" : v })}>{t}</button>)}
      </div>}
    </>;
    if (c.id === "notas") return <Notas value={panel.notas} onChange={notas => onPanel({ ...panel, notas })} rows={3} placeholder="Escribe o dicta lo que viste…" />;
    if (!panel[c.id].length) return null;
    return <ul>
      {panel[c.id].map(({ archivo, clase }, i) => (
        <li key={`${archivo.name}-${archivo.size}-${archivo.lastModified}`}>
          <FileText size={16} style={{ flexShrink: 0, color: C.muted }} /><span className="nom" title={archivo.name}>{archivo.name}</span>
          {clase && <select aria-label={`Qué es ${archivo.name}`} value={clase}
            onChange={e => onPanel({ ...panel, facturas: panel.facturas.map((d, k) => k === i ? { ...d, clase: e.target.value } : d) })}>
            <option value="facturas">Factura</option><option value="presupuestos">Presupuesto</option></select>}
          <button type="button" aria-label={`Quitar ${archivo.name}`} onClick={() => quitar(c.id, i)}><X size={18} /></button>
        </li>
      ))}
    </ul>;
  };

  return (
    <>
      <style>{estilos(C)}</style>
      <h1 style={{ fontSize: 30, fontWeight: 600, lineHeight: 1.2 }}>Reúne los documentos</h1>
      <p style={{ color: C.muted, fontSize: 17, margin: "6px 0 22px", lineHeight: 1.5 }}>Añade lo que tengas. Con el encargo y la póliza ya se puede generar el informe; lo demás lo puedes añadir ahora o más tarde.</p>
      <div className={`panel-prog${listo ? " completo" : ""}`} role="status">
        <b>{prog.hechos} de {prog.total} obligatorios</b>
        <div className="pista" aria-hidden="true"><i style={{ width: `${prog.porcentaje}%` }} /></div>
      </div>
      {avisoLectura}
      {aviso && <div className="aviso-caja" role="alert" style={{ background: C.orangeBg, border: "1px solid #FDE68A", color: C.orange }}>
        <AlertTriangle size={20} style={{ flexShrink: 0, marginTop: 2 }} /><div style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>{aviso}</div>
        <button onClick={() => setAviso("")} aria-label="Cerrar aviso" style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 4 }}><X size={18} /></button>
      </div>}
      <div className="panel-docs">
        {CUADROS.map(c => <Cuadro key={c.id} c={c} lleno={tieneAlgo(panel, c.id)} onArchivos={anadir(c.id)}>{contenido(c)}</Cuadro>)}
      </div>
      <div className="panel-pie">
        <div className="estado" role="status">
          <b style={{ color: listo ? C.green : C.red }}>{listo ? "Listo para generar el informe" : `Falta: ${nombres(obligatorios)}`}</b>
          {listo && opcionales.length > 0 && <div style={{ color: C.muted }}>Sin añadir: {nombres(opcionales)}.</div>}
        </div>
        <div className="acciones">
          {!listo && panel.encargo.length > 0 && <button type="button" className="btn-g n" onClick={onSinPoliza}>Seguir sin póliza</button>}
          <button type="button" className="btn-g p" style={{ minHeight: 56, fontSize: 18 }} disabled={!listo} onClick={onLeer}><Sparkles size={20} />Generar informe</button>
        </div>
      </div>
      <div className="panel-enlaces">
        <button type="button" onClick={onSinDocumentos}>Rellenar sin encargo ni póliza</button>
        <button type="button" onClick={onAnterior}>Usar la pantalla anterior</button>
      </div>
    </>
  );
}

// Dentro del editor: qué pasa con los archivos del panel que aún se están subiendo.
export const AvisoSubidas = ({ cola, onVer, onReintentar, C }) => {
  const mal = cola.filter(f => f.estado === "error").length, van = cola.length - mal;
  if (!cola.length) return null;
  return (
    <div role="status" style={{ background: mal ? C.orangeBg : C.blueBg, color: mal ? C.orange : C.blue, padding: "8px 16px", display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", fontSize: 15, flexShrink: 0 }}>
      {van > 0 ? <Loader2 size={17} style={{ animation: "spin 1s linear infinite", flexShrink: 0 }} /> : <AlertTriangle size={17} style={{ flexShrink: 0 }} />}
      <span style={{ flex: "1 1 200px" }}>
        {van > 0 && `Subiendo ${van} ${van === 1 ? "archivo" : "archivos"}. Puedes seguir trabajando, pero no cierres la página. `}
        {mal > 0 && <b>{mal === 1 ? "Un archivo no está todavía en el informe." : `${mal} archivos no están todavía en el informe.`} No cierres la página.</b>}
      </span>
      {mal > 0 && <button className="btn-g p" style={{ minHeight: 44, padding: "6px 14px" }} onClick={onReintentar}>Reintentar</button>}
      {mal > 0 && <button className="btn-g n" style={{ minHeight: 44, padding: "6px 14px" }} onClick={onVer}>Ver cuáles</button>}
    </div>
  );
};

// Notas de la visita, a mano en Causas y en Daños. No van solas al informe: el
// perito decide qué pasa a la descripción.
export const NotasVisita = ({ notas, texto, onUsar, C }) => {
  if (!notas) return null;
  const usadas = String(texto || "").includes(notas);
  return (
    <div style={{ background: C.planoLight, borderRadius: 9, padding: "12px 14px", marginBottom: 12, fontSize: 15, lineHeight: 1.5 }}>
      <b style={{ color: C.plano }}>Tus notas de la visita</b> <span style={{ color: C.muted }}>(no salen en el informe)</span>
      <div style={{ whiteSpace: "pre-wrap", overflowWrap: "anywhere", maxHeight: 200, overflowY: "auto", margin: "4px 0" }}>{notas}</div>
      {usadas ? <span style={{ color: C.green, fontWeight: 600 }}>Ya están en la descripción</span>
        : <button type="button" className="btn-g n" style={{ minHeight: 44, padding: "6px 14px" }} onClick={() => onUsar(texto ? `${texto}\n\n${notas}` : notas)}>Copiar a la descripción</button>}
    </div>
  );
};
