# Wiki del Banco

Banco Mislata guarda el dinero de particulares y empresas en cuentas, les da tarjetas para pagar y mueve el dinero con transferencias. Se hace con Angular (front) y Spring Boot (back), y se comunica con VISA, con otros bancos y con las empresas. Es la única aplicación que no vende nada físico: vende cuentas, y su «tienda» es la banca online. No emite facturas ni cobra comisiones: no lleva facturas emitidas ni recibidas, ni IVA.

Mientras no haya código, lo que cuentan estas páginas sale de la especificación.

[Especificación del banco](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:banco)

## Dominio

- [Glosario](dominio/glosario.md) — Las palabras del banco y qué significan
- [Usuarios](dominio/usuarios.md) — Roles del banco, cliente y trabajador, y qué puede hacer cada uno
- [Cliente](dominio/cliente.md) — Qué es un cliente, particular o empresa, y cómo se registra, entra y se bloquea
- [Cuenta](dominio/cuenta.md) — Qué es una cuenta, su IBAN, su saldo y su disponible, su estado y cómo se abre y se cierra
- [Movimiento](dominio/movimiento.md) — Qué es un movimiento, de dónde sale y qué datos guarda cada clase
- [Retención](dominio/retencion.md) — Qué es una retención, cuándo se crea y cuándo se convierte en cargo
- [Transferencia](dominio/transferencia.md) — Qué es una transferencia, cuándo se acepta, cómo va a otro banco y cómo se devuelve
- [Tarjeta](dominio/tarjeta.md) — Qué es una tarjeta, sus estados y su límite diario
- [Comercio](dominio/comercio.md) — Qué es un comercio, su FUC, sus terminales y su estado
- [Banco](dominio/banco.md) — La lista de bancos, el banco propio y los códigos de banco
- [Cobro con tarjeta](dominio/cobro-con-tarjeta.md) — El proceso de un cobro con tarjeta: comprobación del comercio, retención, cargo y abono
- [Pantallas](dominio/pantallas/TEMA.md) — Qué pantallas tiene la aplicación, qué hay en cada una, a dónde lleva cada botón y sus wireframes

## Común

- [Decisiones comunes](comun/ADR.md) — Decisiones que afectan a front y back
- [Arquitectura](comun/arquitectura.md) — Qué partes hay y cómo se comunican
- [API](comun/api.md) — Contrato entre front y back: REST, errores y autenticación
- [Integraciones](comun/integraciones/TEMA.md) — Contrato con VISA, otros bancos y empresas: API HTTP, colas de RabbitMQ, mensajes y escenarios
- [Compilar y arrancar](comun/compilar-y-arrancar.md) — Cómo se compila, se configura y se arranca la aplicación
- [Despliegue](comun/despliegue.md) — Cómo se despliega la aplicación
- [Tests e2e](comun/e2e.md) — Cómo se escriben y se ejecutan los tests de extremo a extremo
- [Git](comun/git.md) — Commits, ramas e issues

## Front

- [Decisiones del front](front/ADR.md) — Decisiones que afectan solo al front
- [Arquitectura del front](front/arquitectura.md) — Organización del código del front y reglas de dependencia
- [Diseño gráfico](front/diseno-grafico.md) — Colores, tipografía, disposición y estilo de las pantallas
- [Glosario del front](front/glosario.md) — Las palabras propias del front y qué significan
- [Componentes](front/componente/TEMA.md) — Cómo se crea un componente y sus plantillas
- [Diálogos](front/dialogo/TEMA.md) — Cómo se crea un diálogo y sus ejemplos

## Back

- [Decisiones del back](back/ADR.md) — Decisiones que afectan solo al back
- [Arquitectura del back](back/arquitectura.md) — Paquetes del back y reglas de dependencia
- [Modelo de datos](back/modelo-de-datos.md) — Tablas de la base de datos, sus campos como se llaman en Java y sus relaciones
- [Glosario del back](back/glosario.md) — Las palabras propias del back y qué significan
- [Seguridad](back/seguridad.md) — Autenticación, permisos y API key
- [Repositorios](back/repository/TEMA.md) — Cómo se crea un repositorio y sus plantillas
- [Servicios](back/servicio/TEMA.md) — Cómo se crea un servicio y sus ejemplos
