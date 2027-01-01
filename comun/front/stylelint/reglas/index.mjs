// Las reglas propias de la arquitectura de estilos (agents_wiki/comun/front/estilos/).
import { bemElementosAgrupados } from './bem-elementos-agrupados.mjs';
import { estadoConValorPorDefecto } from './estado-con-valor-por-defecto.mjs';
import { modificadorNombraPropiedad } from './modificador-nombra-propiedad.mjs';
import { overrideMaterialSoloConEstado } from './override-material-solo-con-estado.mjs';
import { sinEstilosEnLinea, sinPlantillaEnLinea } from './sin-codigo-en-linea.mjs';
import { sinValoresAMano } from './sin-valores-a-mano.mjs';
import { modificadorSoloEstado, pseudoclaseSoloEstado } from './solo-estado.mjs';
import { tokenSistemaSoloEnTokenDiseno } from './token-sistema-solo-en-token-diseno.mjs';

export default [
  bemElementosAgrupados,
  estadoConValorPorDefecto,
  modificadorNombraPropiedad,
  modificadorSoloEstado,
  overrideMaterialSoloConEstado,
  pseudoclaseSoloEstado,
  sinEstilosEnLinea,
  sinPlantillaEnLinea,
  sinValoresAMano,
  tokenSistemaSoloEnTokenDiseno,
];
