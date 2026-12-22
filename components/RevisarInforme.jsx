// ─── INFORME COMPLETO Y EDITABLE ─────────────────────────────────────────────
// El informe entero en una pantalla: cada dato, texto, partida, foto y documento
// se cambia aquí mismo, con su origen debajo y su estado por color. Qué líneas
// hay y en qué estado están lo decide lib/dominio/informeEditable.js; guardar,
// pedir a la IA y subir archivos, Peritia.jsx. La paleta llega por props.
import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle, Check, X, Plus, FileText, Camera, Loader2, Sparkles, Undo2, Pencil, Trash2, Receipt, Shield, Mic, Folder, ListChecks, RefreshCw,
} from "lucide-react";
import { fmt, parseCap, getPartidas, sumReal, sumAjustado, calcIndemnizacion } from "../lib/dominio/calculo.js";
import { fechaDeCalendario, fechaParaCalendario } from "../lib/dominio/panelDocumentos.js";
import {
  SECCIONES_INFORME, enLista, cambiosDeLinea, confirmar, anadirExtra, cambiarExtra, quitarExtra, partidaNueva,
} from "../lib/dominio/informeEditable.js";
import { documentosDelInforme } from "../lib/dominio/nuevosDocumentos.js";

const eur = n => `${fmt(n)} €`;
const idDom = id => `linea-${String(id).replace(/[^a-zA-Z0-9_-]/g, "_")}`;

const estilos = C => `
  .rev{display:grid;grid-template-columns:minmax(0,1fr) 310px;gap:20px;align-items:start}
  .rev .hoja,.rev .tarjeta{background:${C.white};border:1px solid ${C.border};border-radius:14px}
  .rev .hoja{padding:26px 30px}
  .rev .hoja h2{font-size:21px;font-weight:600;margin:30px 0 12px;padding-bottom:7px;border-bottom:2px solid ${C.accent};color:${C.ink}}
  .rev .hoja section:first-of-type h2{margin-top:0}
  .rev .lateral{display:flex;flex-direction:column;gap:16px;position:sticky;top:0}
  .rev .tarjeta{padding:16px}
  .rev .tarjeta h3{font-size:18px;font-weight:700;margin-bottom:10px}
  .rev .linea{display:grid;grid-template-columns:180px minmax(0,1fr);gap:4px 14px;padding:8px 10px;margin:2px -10px;border-radius:10px;border-left:5px solid transparent;scroll-margin:16px}
  .rev .linea.larga{grid-template-columns:minmax(0,1fr)}
  .rev .linea>.nom{font-size:15px;font-weight:700;color:${C.muted};padding-top:10px}
  .rev .linea.larga>.nom{padding-top:2px}
  .rev .revisar{background:${C.orangeBg};border-left-color:${C.orange}}
  .rev .falta{background:${C.redBg};border-left-color:${C.red}}
  .rev .campo{width:100%;min-height:44px;padding:8px 10px;border:1px solid transparent;border-radius:8px;background:transparent;font-family:inherit;font-size:16px;line-height:1.5;color:${C.ink}}
  .rev .campo:hover{border-color:${C.border};background:${C.white}}
  .rev .campo:focus{border-color:${C.accent};background:${C.white};outline:2px solid ${C.accentLight}}
  .rev .revisar .campo,.rev .falta .campo{border-color:${C.border};background:${C.white}}
  .rev select.campo{cursor:pointer}
  .rev .pie-l{display:flex;flex-wrap:wrap;align-items:center;gap:2px 12px;padding-left:10px;font-size:14px;color:${C.muted}}
  .rev .aviso-l{font-weight:700;color:${C.orange}}
  .rev .falta .aviso-l{color:${C.red}}
  .rev .editado-l{color:${C.plano};font-weight:600;display:inline-flex;gap:4px;align-items:center}
  .rev .enl{background:none;border:none;cursor:pointer;font-family:inherit;font-size:15px;font-weight:700;color:${C.accent};text-decoration:underline;min-height:40px;padding:0;text-align:left}
  .rev .mas{display:flex;flex-wrap:wrap;gap:10px;margin-top:12px}
  .rev .mas .btn-g{min-height:44px;padding:8px 16px}
  .rev .partida{border:1px solid ${C.border};border-left-width:5px;border-radius:10px;padding:10px 12px;margin-bottom:10px;scroll-margin:16px}
  .rev .partida .fila{display:grid;grid-template-columns:minmax(0,1fr) 90px 120px 120px;gap:10px;align-items:end}
  .rev .partida label{font-size:13px;color:${C.muted};font-weight:600;display:block}
  .rev .partida .num{text-align:right}
  .rev .partida .imp{font-size:17px;font-weight:700;text-align:right;padding:9px 0;white-space:nowrap}
  .rev .partida .ops{display:flex;flex-wrap:wrap;gap:4px 16px;align-items:center;font-size:14px;color:${C.muted};margin-top:4px}
  .rev .partida .ops select{font-family:inherit;font-size:14px;min-height:40px;border:1px solid ${C.border};border-radius:8px;background:${C.white};color:${C.ink};padding:0 6px}
  .rev .totales{border-top:2px solid ${C.ink};padding-top:10px;margin-top:6px}
  .rev .totales div{display:flex;justify-content:space-between;gap:12px;font-size:16px;padding:3px 0}
  .rev .totales .fin{font-size:20px;font-weight:700}
  .rev .fotos{display:grid;grid-template-columns:repeat(auto-fill,minmax(170px,1fr));gap:14px;scroll-margin:16px}
  .rev .fotos figure{border:1px solid ${C.border};border-radius:10px;overflow:hidden;background:${C.white}}
  .rev .fotos img{width:100%;height:130px;object-fit:cover;display:block;background:${C.tag}}
  .rev .fotos figcaption{padding:4px 6px}
  .rev .cuenta{display:flex;gap:8px;margin-bottom:12px}
  .rev .cuenta div{flex:1;border-radius:10px;padding:8px 4px;text-align:center;font-size:14px;font-weight:700}
  .rev .cuenta b{display:block;font-size:26px;line-height:1.1}
  .rev .pendientes{list-style:none;display:flex;flex-direction:column;gap:6px;max-height:46vh;overflow-y:auto}
  .rev .pendientes button{width:100%;min-height:44px;text-align:left;border:none;border-radius:8px;padding:8px 12px;font-family:inherit;font-size:15px;font-weight:700;cursor:pointer;display:flex;gap:9px;align-items:center;overflow-wrap:anywhere}
  .rev .pendientes button:hover{filter:brightness(.96)}
  .rev .doc{border-top:1px solid ${C.border};padding:6px 0;font-size:15px}
  .rev .doc .cab{display:flex;justify-content:space-between;align-items:center;gap:8px;font-weight:700}
  .rev .doc .cab span{display:flex;gap:8px;align-items:center}
  .rev .doc .arch{display:flex;justify-content:space-between;align-items:center;gap:8px;color:${C.muted}}
  .rev .doc .arch span{min-width:0;overflow-wrap:anywhere}
  .rev-barra{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-bottom:16px}
  .rev-barra h1{font-size:28px;font-weight:600;flex:1 1 240px;line-height:1.2}
  .rev-caja{border-radius:12px;padding:14px 16px;margin-bottom:16px;font-size:16px;line-height:1.5}
  .rev-pasos{list-style:none;margin-top:10px;display:flex;flex-direction:column;gap:8px}
  .rev-pasos li{display:flex;gap:10px;align-items:center}
  @media(max-width:980px){
    .rev{grid-template-columns:minmax(0,1fr)}
    .rev .lateral{position:static;display:contents}
    .rev .t-estado{order:-1}
    .rev .pendientes{max-height:260px}
  }
  @media(max-width:600px){
    .rev .hoja{padding:16px}
    .rev .linea{grid-template-columns:minmax(0,1fr)}
    .rev .linea>.nom{padding:2px 0 0 10px}
    .rev .partida .fila{grid-template-columns:1fr 1fr 1.2fr}
    .rev .partida .fila>:first-child{grid-column:1/-1}
    .rev-barra .btn-g{flex:1 1 auto}
    .rev-barra h1{font-size:24px;flex-basis:100%}
  }
`;

// Número con coma. Mientras se escribe se respeta lo tecleado.
const Numero = ({ valor, onCambio, vacioEs = 0, sufijo = "", mostrar, className = "", ...resto }) => {
  const [t, setT] = useState(null);
  const quieto = mostrar ? mostrar(valor) : String(valor ?? "").replace(".", ",");
  return <input {...resto} className={`campo ${className}`} inputMode="decimal" value={t ?? (quieto && quieto + sufijo)}
    onFocus={e => { setT(quieto); const el = e.target; setTimeout(() => el.select?.()); resto.onFocus?.(e); }}
    onChange={e => { setT(e.target.value); onCambio(e.target.value.trim() ? parseCap(e.target.value) : vacioEs); }}
    onBlur={() => setT(null)} />;
};

const Campo = ({ l, valor, onCambio, onFoco, AutoTextarea }) => {
  const comun = { "aria-label": l.etiqueta, onFocus: onFoco };
  if (l.tipo === "largo") return <AutoTextarea {...comun} className="campo" style={{ background: null, border: null, borderRadius: null, padding: null, fontSize: null }} value={valor} onChange={onCambio} minRows={2} placeholder="Escribe aquí…" />;
  if (l.tipo === "opcion") return <select {...comun} className="campo" value={valor} onChange={e => onCambio(e.target.value)}>
    <option value="">Elegir…</option>
    {valor && !l.opciones.some(([v]) => v === valor) && <option value={valor}>{valor}</option>}
    {agrupar(l.opciones).map(([g, os]) => g ? <optgroup key={g} label={g}>{os.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</optgroup> : os.map(([v, t]) => <option key={v} value={v}>{t}</option>))}
  </select>;
  if (l.tipo === "importe") return <Numero {...comun} valor={valor} vacioEs="" sufijo=" €" mostrar={v => v === "" || v == null ? "" : fmt(parseCap(v))} onCambio={v => onCambio(v === "" ? "" : String(v))} placeholder="Escribe el importe" />;
  if (l.tipo === "numero") return <Numero {...comun} valor={valor} vacioEs="" onCambio={v => onCambio(v === "" ? "" : String(v))} placeholder="Escribe el dato" />;
  // Una fecha que no se entiende («diciembre») se deja como texto, para no perderla.
  if (l.tipo === "fecha" && (!valor || fechaParaCalendario(valor))) return <input {...comun} type="date" className="campo" value={fechaParaCalendario(valor)} onChange={e => onCambio(fechaDeCalendario(e.target.value))} />;
  return <input {...comun} className="campo" value={valor} onChange={e => onCambio(e.target.value)} placeholder="Escribe el dato" />;
};
const agrupar = ops => [...ops.reduce((m, o) => m.set(o[2] || "", [...(m.get(o[2] || "") || []), o]), new Map())];

const ICONO_DOC = { encargo: FileText, poliza: Shield, fotos: Camera, notas: Mic, facturas: Receipt, otros: Folder };
const DOCS = [["encargo", "Encargo", ".pdf,application/pdf"], ["poliza", "Póliza", ".pdf,application/pdf"], ["fotos", "Fotos", "image/*"], ["notas", "Notas de la visita"],
  ["facturas", "Facturas y presupuestos", ".pdf,application/pdf,image/*"], ["otros", "Otros documentos", ".pdf,application/pdf,image/*"]];
const COLOR = C => ({ falta: { background: C.redBg, color: C.red }, revisar: { background: C.orangeBg, color: C.orange }, ok: { background: C.greenBg, color: C.green } });

export default function RevisarInforme({
  cData, lineas, partidas, estado, aplicar, onDeshacer, deshacerQue, onIr,
  generando, resultados, porGenerar, onGenerar, onRehacer, trabajo, mensaje, onCerrarMensaje,
  onAnadirArchivos, onQuitarDocumento, onAnadirNotas, onPropuesta, urlDe, C, AutoTextarea, Notas, Origen,
}) {
  const sesion = useRef(0), entrada = useRef(null), [cuadro, setCuadro] = useState(null);
  const [notas, setNotas] = useState(null);
  const nuevaSesion = () => { sesion.current += 1; };
  const { encargo: enc = {}, s3 = {}, anexos = {} } = cData, fotos = anexos.fotos || [];
  const ocupado = !!generando || !!trabajo;
  const cambiar = (l, v) => aplicar(cambiosDeLinea(cData, l, v), { sesion: `${l.id}/${sesion.current}`, que: l.etiqueta });
  const valeAsi = ls => aplicar(confirmar(cData, ls), { que: "dar por bueno" });
  const documentos = documentosDelInforme(cData), colores = COLOR(C);

  const irALinea = p => {
    if (p.irA) { onIr(p.irA); return; }
    const el = document.getElementById(idDom(p.id));
    if (!el) return;
    el.scrollIntoView({ behavior: "smooth", block: "center" });
    el.querySelector("input,textarea,select,button")?.focus({ preventScroll: true });
  };
  const elegir = id => { setCuadro(id); setTimeout(() => entrada.current?.click()); };
  // Lo recién añadido queda a la vista y listo para escribir.
  const [enfocar, setEnfocar] = useState(null);
  useEffect(() => { if (enfocar) { document.getElementById(idDom(enfocar))?.querySelector("input,textarea")?.focus(); setEnfocar(null); } }, [enfocar]);
  const anadir = (sec, tipo) => { const id = String(Date.now()); aplicar(anadirExtra(enc, sec, tipo, id), { que: "añadir" }); setEnfocar(`extra.${id}`); };
  const anadirPartida = () => { const id = Date.now() + Math.random(); aplicar({ "s3.partidas": [...(s3.partidas || []), partidaNueva(id)] }, { que: "añadir partida" }); setEnfocar(`partida.${id}`); };

  const pieLinea = l => {
    const n = l.nuevo !== undefined && l.estado === "revisar";
    return <div className="pie-l">
      {(l.estado === "falta" || l.estado === "revisar") && <span className="aviso-l">{l.estado === "falta" ? "Falta. " : "Revisar. "}{l.motivo}</span>}
      {l.estado === "editado" && <span className="editado-l"><Pencil size={14} />{l.extra ? "Añadido por ti" : "Editado por ti"}</span>}
      {l.origen?.campo ? <Origen enc={enc} campo={l.origen.campo} /> : l.origen && l.estado !== "falta" && l.estado !== "editado" && l.estado !== "opcional" && <span>{l.origen.texto}</span>}
      {n ? <><button type="button" className="enl" onClick={() => cambiar(l, l.nuevo)}>Usar el nuevo</button>
        <button type="button" className="enl" onClick={() => { const { [l.id.split(".")[1]]: _, ...resto } = enc.discrepancias; aplicar({ "encargo.discrepancias": resto }, { que: l.etiqueta }); }}>Dejar el mío</button></>
        : l.estado === "revisar" && <button type="button" className="enl" onClick={() => valeAsi([l])}>Está bien</button>}
      {l.quitarIVA && <button type="button" className="enl" onClick={() => aplicar({ "s3.partidas": s3.partidas.map(p => ({ ...p, ivaOn: false, iva: 0 })) }, { que: "quitar el IVA" })}>Quitar el IVA</button>}
      {l.rehacer && (enc.notasVisita || enc.descripcionSiniestro) && <button type="button" className="enl" disabled={ocupado} onClick={() => onRehacer(l.rehacer)}>{l.valor ? "Volver a redactar" : "Redactar con la IA"}</button>}
      {l.id === "s4.textoIndemn" && !l.automatico && <button type="button" className="enl" onClick={() => aplicar({ "s4.textoIndemnEdited": false, "s4.textoIndemn": undefined }, { que: l.etiqueta })}>Volver al texto automático</button>}
      {l.irA && <button type="button" className="enl" onClick={() => onIr(l.irA)}>Abrirlo paso a paso</button>}
      {l.extra && <button type="button" className="enl" onClick={() => aplicar(quitarExtra(enc, l.extra), { que: `quitar ${l.etiqueta}` })}>Quitar</button>}
    </div>;
  };
  const Linea = l => (
    <div key={l.id} id={idDom(l.id)} className={`linea ${l.estado}${l.tipo === "largo" ? " larga" : ""}`}>
      <div className="nom">{l.esDato
        ? <input className="campo" aria-label="Nombre del dato" placeholder="Nombre del dato" value={l.nombre} onFocus={nuevaSesion} onChange={e => aplicar(cambiarExtra(enc, l.extra, { nombre: e.target.value }), { sesion: `${l.id}/n${sesion.current}`, que: "nombre del dato" })} />
        : l.etiqueta}</div>
      <div style={{ minWidth: 0 }}>
        {l.tipo === "calculo" ? <div style={{ padding: "9px 10px", fontSize: 16 }}>{l.valor}</div> : l.tipo !== "accion" && <Campo l={l} valor={l.valor} onCambio={v => cambiar(l, v)} onFoco={nuevaSesion} AutoTextarea={AutoTextarea} />}
        {pieLinea(l)}
      </div>
    </div>
  );
  const deSeccion = n => lineas.filter(l => l.sec === n && l.tipo !== "fotos");
  const masDe = (n, extra) => <div className="mas">{extra}
    <button type="button" className="btn-g n" onClick={() => anadir(n, "dato")}><Plus size={18} />Añadir dato</button>
    <button type="button" className="btn-g n" onClick={() => anadir(n, "texto")}><Plus size={18} />Añadir texto</button></div>;

  const activas = getPartidas(s3), total = sumReal(activas), ajustado = sumAjustado(enc, cData.s1, s3), indemn = calcIndemnizacion(enc, cData.s1, s3);
  const Partida = x => {
    const p = x.partida, cambia = (campo, v) => aplicar({ [enLista("s3.partidas", p.id, campo)]: v }, { sesion: `${x.id}/${campo}/${sesion.current}`, que: p.desc || "partida" });
    return <div key={x.id} id={idDom(x.id)} className={`partida ${x.estado}`}>
      <div className="fila">
        <div><label>Partida</label><input className="campo" aria-label="Partida" value={p.desc || ""} placeholder="Qué se repara" onFocus={nuevaSesion} onChange={e => cambia("desc", e.target.value)} /></div>
        {p.indirecto ? <div style={{ gridColumn: "span 2", fontSize: 14, color: C.muted, padding: "10px 0" }}>Lo calcula la aplicación</div> : <>
          <div><label>Cantidad{p.u ? ` (${p.u})` : ""}</label><Numero className="num" aria-label="Cantidad" valor={p.uds} vacioEs={1} onFocus={nuevaSesion} onCambio={v => cambia("uds", v)} /></div>
          <div><label>Precio</label><Numero className="num" aria-label="Precio" valor={p.p} mostrar={v => fmt(v)} sufijo=" €" onFocus={nuevaSesion} onCambio={v => cambia("p", v)} /></div></>}
        <div className="imp" aria-label="Importe">{p.cobertura === false ? "No cubierta" : eur(x.importe)}</div>
      </div>
      <div className="ops">
        {(x.estado === "falta" || x.estado === "revisar") && <span className="aviso-l">{x.motivo}</span>}
        {x.estado === "editado" ? <span className="editado-l"><Pencil size={14} />Editada por ti</span> : <span>{x.origen}</span>}
        {!p.indirecto && <select aria-label="IVA" value={p.ivaOn ? p.iva : 0} onChange={e => aplicar({ "s3.partidas": s3.partidas.map(y => y.id === p.id ? { ...y, iva: +e.target.value, ivaOn: +e.target.value > 0 } : y) }, { que: "IVA" })}>
          {[...new Set([0, 10, 21, p.ivaOn ? p.iva : 0])].map(v => <option key={v} value={v}>{v ? `IVA ${v} %` : "Sin IVA"}</option>)}</select>}
        <select aria-label="Continente o contenido" value={p.garantia === "contenido" ? "contenido" : "continente"} onChange={e => cambia("garantia", e.target.value)}>
          <option value="continente">Continente</option><option value="contenido">Contenido</option></select>
        {p.depr && <span>Depreciación {fmt(p.pctDepr || 0)} %</span>}
        {x.estado === "revisar" && <button type="button" className="enl" onClick={() => valeAsi([x])}>Está bien</button>}
        <button type="button" className="enl" onClick={() => aplicar({ "s3.partidas": s3.partidas.filter(y => y.id !== p.id) }, { que: `quitar ${p.desc || "la partida"}` })}>Quitar</button>
      </div>
    </div>;
  };
  const porConfirmar = partidas.filter(x => x.estado === "revisar"), prop = s3.propuestaTabla, sinFotos = lineas.find(l => l.tipo === "fotos");

  const conProblema = resultados.filter(r => r.estado === "error" || r.estado === "vacio");
  return (
    <>
      <style>{estilos(C)}</style>
      <input ref={entrada} type="file" multiple={!["encargo", "poliza"].includes(cuadro)} accept={DOCS.find(d => d[0] === cuadro)?.[2]} style={{ display: "none" }} data-cuadro={cuadro || ""}
        onChange={e => { const fs = Array.from(e.target.files); e.target.value = ""; if (fs.length) onAnadirArchivos(cuadro, fs); }} />
      <div className="rev-barra">
        <h1>Revisa el informe</h1>
        <button type="button" className="btn-g n" disabled={!deshacerQue || ocupado} style={{ opacity: deshacerQue ? 1 : .5 }} title={deshacerQue ? `Deshacer: ${deshacerQue}` : "Nada que deshacer"} onClick={onDeshacer}><Undo2 size={18} />Deshacer</button>
      </div>

      {generando && <div className="rev-caja" role="status" style={{ background: C.white, border: `2px solid ${C.accent}` }}>
        <b style={{ fontSize: 20 }}>Preparando el informe…</b>
        <div style={{ color: C.muted }}>No salgas de esta pantalla. Cuando termine, solo tendrás que revisarlo.</div>
        <ul className="rev-pasos">{generando.map(p => <li key={p.id} style={{ fontWeight: p.estado === "haciendo" ? 700 : 400, color: p.estado ? C.ink : C.muted }}>
          {p.estado === "haciendo" ? <Loader2 size={20} style={{ animation: "spin 1s linear infinite", color: C.accent }} /> : p.estado === "hecho" ? <Check size={20} style={{ color: C.green }} />
            : p.estado ? <AlertTriangle size={20} style={{ color: C.orange }} /> : <span style={{ width: 20 }} />}{p.texto}</li>)}</ul>
      </div>}
      {trabajo && <div className="rev-caja" role="status" style={{ background: C.blueBg, color: C.blue, display: "flex", gap: 10, alignItems: "center" }}><Loader2 size={20} style={{ animation: "spin 1s linear infinite", flexShrink: 0 }} />{trabajo}</div>}
      {mensaje && <div className="rev-caja" role="alert" style={{ background: mensaje.mal ? C.orangeBg : C.greenBg, color: mensaje.mal ? C.orange : C.green, display: "flex", gap: 10, alignItems: "flex-start" }}>
        <span style={{ flex: 1, minWidth: 0, overflowWrap: "anywhere" }}>{mensaje.texto}</span>
        <button type="button" onClick={onCerrarMensaje} aria-label="Cerrar aviso" style={{ background: "none", border: "none", cursor: "pointer", color: "inherit", padding: 4 }}><X size={20} /></button></div>}
      {!generando && porGenerar && <div className="rev-caja" style={{ background: C.orangeBg, border: `1px solid ${C.orange}` }}>
        <b style={{ display: "block" }}>{conProblema.length ? "Esto no se ha podido completar:" : "Hay partes del informe que la IA puede preparar."}</b>
        {conProblema.length > 0 && <ul style={{ margin: "6px 0 0 20px" }}>{conProblema.map(r => <li key={r.id}><b>{r.texto}.</b> {r.mensaje}</li>)}</ul>}
        <button type="button" className="btn-g" style={{ marginTop: 10 }} disabled={ocupado} onClick={onGenerar}>{conProblema.length ? <RefreshCw size={18} /> : <Sparkles size={18} />}{conProblema.length ? "Volver a intentarlo" : "Completar lo que falta"}</button>
      </div>}

      <div className="rev">
        <div className="hoja" aria-busy={!!generando}>
          {[0, 1, 2].map(n => <section key={n} aria-label={SECCIONES_INFORME[n]}><h2>{n > 0 && `${n}. `}{SECCIONES_INFORME[n]}</h2>{deSeccion(n).map(Linea)}{masDe(n)}</section>)}

          <section aria-label={SECCIONES_INFORME[3]}><h2>3. {SECCIONES_INFORME[3]}</h2>
            {deSeccion(3).map(Linea)}
            {prop && <div id={idDom("propuesta")} className="linea larga revisar"><div className="nom" style={{ color: C.orange }}>{prop.nombre} trae {prop.partidas.length === 1 ? "1 partida" : `${prop.partidas.length} partidas`} por {eur(sumReal(prop.partidas))}</div>
              <div><div style={{ padding: "4px 0" }}>Tu tabla no se ha tocado porque ya habías trabajado en ella. ¿Qué hago con lo nuevo?</div>
                <ul style={{ margin: "0 0 6px 20px" }}>{prop.partidas.map(p => <li key={p.id}>{p.desc}: {eur(sumReal([p]))}</li>)}</ul>
                <div className="mas"><button type="button" className="btn-g" onClick={() => onPropuesta("sustituir")}>Cambiar mi tabla por esta</button>
                  <button type="button" className="btn-g n" onClick={() => onPropuesta("sumar")}>Añadirlas a la mía</button>
                  <button type="button" className="btn-g n" onClick={() => onPropuesta("descartar")}>No usarlas</button></div></div></div>}
            <div id={idDom("partidas")} style={{ marginTop: 14, scrollMargin: 16 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
                <b style={{ fontSize: 17 }}>Partidas</b>
                {porConfirmar.length > 1 && <button type="button" className="enl" onClick={() => valeAsi(porConfirmar)}>Están todas bien ({porConfirmar.length})</button>}</div>
              {!partidas.length && <div className="linea larga falta"><span className="aviso-l">Falta. No hay ninguna partida: añade una factura o escríbelas tú.</span></div>}
              {partidas.map(Partida)}
              <div className="mas"><button type="button" className="btn-g n" onClick={anadirPartida}><Plus size={18} />Añadir partida</button>
                <button type="button" className="enl" onClick={() => onIr("s3")}>Depreciación, perceptor y más opciones</button></div>
              {partidas.length > 0 && <div className="totales">
                <div><span>Total de daños</span><span>{eur(total)}</span></div>
                {ajustado < total - .005 && <div><span>Con la regla proporcional</span><span>{eur(ajustado)}</span></div>}
                <div><span>Franquicia</span><span>−{eur(parseCap(s3.franquiciaVal || enc.franquicia))}</span></div>
                <div className="fin"><span>Indemnización</span><span>{eur(indemn)}</span></div>
                <p style={{ fontSize: 14, color: C.muted }}>Los importes los calcula la aplicación, no la IA.</p></div>}
            </div>
            <div id={idDom("fotos")} style={{ marginTop: 20 }}><b style={{ fontSize: 17 }}>Fotos</b>
              {sinFotos && <div className="linea larga falta" style={{ marginTop: 8 }}><span className="aviso-l">Falta. {sinFotos.motivo}</span></div>}
              <div className="fotos" style={{ marginTop: 10 }}>{fotos.map((f, i) => <figure key={f.id}>
                <img src={urlDe(f)} alt={f.caption || `Foto ${i + 1}`} loading="lazy" />
                <figcaption><input className="campo" aria-label={`Pie de la foto ${i + 1}`} value={f.caption || ""} placeholder="Escribe un pie" onFocus={nuevaSesion}
                  onChange={e => aplicar({ [enLista("anexos.fotos", f.id, "caption")]: e.target.value }, { sesion: `foto/${f.id}/${sesion.current}`, que: "pie de foto" })} />
                  <button type="button" className="enl" style={{ paddingLeft: 10 }} onClick={() => onQuitarDocumento({ id: f.id, nombre: `la foto ${i + 1}`, donde: "fotos" })}>Quitar</button></figcaption></figure>)}</div>
              <div className="mas"><button type="button" className="btn-g n" onClick={() => elegir("fotos")}><Camera size={18} />Añadir fotos</button></div></div>
            {masDe(3)}
          </section>
          <section aria-label={SECCIONES_INFORME[4]}><h2>4. {SECCIONES_INFORME[4]}</h2>{deSeccion(4).map(Linea)}{masDe(4)}</section>
        </div>

        <div className="lateral">
          <div className="tarjeta t-estado"><h3>Estado del informe</h3>
            <div className="cuenta">
              <div style={colores.falta}><b>{estado.falta}</b>{estado.falta === 1 ? "falta" : "faltan"}</div>
              <div style={colores.revisar}><b>{estado.revisar}</b>revisar</div>
              <div style={colores.ok}><b>{estado.correctos}</b>correctos</div></div>
            {estado.pendientes.length ? <ul className="pendientes">{estado.pendientes.map((p, i) => <li key={`${p.id}-${i}`}>
              <button type="button" style={colores[p.estado]} title={p.detalle} onClick={() => irALinea(p)}>
                {p.estado === "falta" ? <X size={18} style={{ flexShrink: 0 }} aria-label="Falta" /> : <AlertTriangle size={18} style={{ flexShrink: 0 }} aria-label="Revisar" />}
                <span>{p.etiqueta}{p.detalle && <span style={{ display: "block", fontSize: 14, fontWeight: 400 }}>{p.detalle}</span>}</span></button>
              {p.aviso && <button type="button" style={{ background: "none", color: C.muted, minHeight: 40 }} onClick={() => valeAsi([{ id: p.id, valor: p.detalle }])}>Está bien así</button>}</li>)}</ul>
              : <p style={{ color: C.green, fontWeight: 700, fontSize: 16, display: "flex", gap: 8 }}><Check size={20} />Todo revisado. Ya puedes descargarlo.</p>}
          </div>
          <div className="tarjeta"><h3>Documentos</h3>
            <p style={{ fontSize: 15, color: C.muted, marginBottom: 8, lineHeight: 1.45 }}>Añade lo que llegue cuando quieras. Lo que hayas corregido no se toca.</p>
            {DOCS.map(([id, titulo]) => { const Icono = ICONO_DOC[id], lista = documentos[id] || [], uno = id === "encargo" || id === "poliza";
              return <div className="doc" key={id}>
                <div className="cab"><span><Icono size={18} style={{ color: C.accent }} />{titulo}</span>
                  <button type="button" className="enl" disabled={ocupado} aria-label={`${uno && lista.length ? "Cambiar" : "Añadir"}: ${titulo}`} onClick={() => id === "notas" ? setNotas(notas == null ? "" : null) : elegir(id)}>{uno && lista.length ? "Cambiar" : "Añadir"}</button></div>
                {id === "fotos" ? lista.length > 0 && <div className="arch"><span>{lista.length === 1 ? "1 foto" : `${lista.length} fotos`}</span></div>
                  : id === "notas" ? <>
                    {enc.notasVisita && <div className="arch"><span style={{ whiteSpace: "pre-wrap", maxHeight: 120, overflowY: "auto" }}>{enc.notasVisita}</span></div>}
                    {notas != null && <div style={{ marginTop: 6 }}><Notas value={notas} onChange={setNotas} rows={3} placeholder="Escribe o dicta la nota…" />
                      <button type="button" className="btn-g" style={{ marginTop: 8, width: "100%" }} disabled={!notas.trim() || ocupado} onClick={() => { onAnadirNotas(notas.trim()); setNotas(null); }}>Guardar la nota</button></div>}</>
                    : lista.map(d => <div className="arch" key={d.id || d.nombre}><span>{d.nombre}{d.clase === "presupuestos" ? " (presupuesto)" : ""}</span>
                      {!uno && <button type="button" className="enl" aria-label={`Quitar ${d.nombre}`} onClick={() => onQuitarDocumento(d)}><Trash2 size={18} /></button>}</div>)}
              </div>; })}
          </div>
          <div className="tarjeta"><button type="button" className="btn-g n" style={{ width: "100%" }} onClick={() => onIr("encargo")}><ListChecks size={18} />Abrir paso a paso</button>
            <p style={{ fontSize: 14, color: C.muted, marginTop: 8 }}>El modo detallado de siempre, sección a sección.</p></div>
        </div>
      </div>
    </>
  );
}
