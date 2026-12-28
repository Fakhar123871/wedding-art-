/**
 * Generated / maintained defaults index for the schema-driven editor.
 * Each value is that template's own window.INVITATION data.
 */
import type { JsonObject } from "@/data/html-schemas/common-v1";
import aasmani from "./aasmani.json";
import alamgiri from "./alamgiri.json";
import anguthi from "./anguthi.json";
import dholki from "./dholki.json";
import faakhta from "./faakhta.json";
import genda from "./genda.json";
import gulnar from "./gulnar.json";
import hina from "./hina.json";
import jashn from "./jashn.json";
import jharokha from "./jharokha.json";
import mayun from "./mayun.json";
import mor_mahal from "./mor-mahal.json";
import mehtab from "./mehtab.json";
import mehtab_mahal from "./mehtab-mahal.json";
import palace_garden from "./palace-garden.json";
import shalimar from "./shalimar.json";
import wazir_khan from "./wazir-khan.json";
import wisteria from "./wisteria.json";

/** JSON inference keeps optional keys as `undefined`; the data itself is plain JSON. */
const asDefaults = (value: unknown): JsonObject => value as JsonObject;

export const templateDefaults: Record<string, JsonObject> = {
  aasmani: asDefaults(aasmani),
  alamgiri: asDefaults(alamgiri),
  anguthi: asDefaults(anguthi),
  dholki: asDefaults(dholki),
  faakhta: asDefaults(faakhta),
  genda: asDefaults(genda),
  gulnar: asDefaults(gulnar),
  hina: asDefaults(hina),
  jashn: asDefaults(jashn),
  jharokha: asDefaults(jharokha),
  mayun: asDefaults(mayun),
  mehtab: asDefaults(mehtab),
  "mehtab-mahal": asDefaults(mehtab_mahal),
  "mor-mahal": asDefaults(mor_mahal),
  "palace-garden": asDefaults(palace_garden),
  shalimar: asDefaults(shalimar),
  "wazir-khan": asDefaults(wazir_khan),
  wisteria: asDefaults(wisteria),
};
