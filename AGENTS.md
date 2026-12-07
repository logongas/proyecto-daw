# AGENTS.md

En este repositorio se van a ir haciendo las aplicaciones del proyecto de 2º de DAW, un negocio formado por una cadena de empresas del mueble.

## Especificación

Las aplicaciones están especificadas en:

<https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:start>

Esa web es la fuente de verdad. Antes de diseñar o programar algo, lee la página de la aplicación y las páginas comunes. Añadiendo `&do=export_raw` a la URL se obtiene el texto original de cada página.

## Aplicaciones

| Aplicación  | Qué hace                                                | Especificación                                                                                 |
|-------------|---------------------------------------------------------|------------------------------------------------------------------------------------------------|
| Tienda      | Vende muebles a particulares y los pide a la fábrica    | [tienda](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:tienda)           |
| Fábrica     | Fabrica muebles bajo pedido y los vende a las tiendas   | [fabrica](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:fabrica)         |
| Proveedores | Venden materiales a las fábricas                        | [proveedores](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:proveedores) |
| Banco       | Cuentas, tarjetas y transferencias                      | [banco](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:banco)             |
| Transporte  | Lleva la mercancía entre empresas                       | [transporte](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:transporte)   |
| VISA        | Pasarela de cobro con tarjeta (la hacen los profesores) | [visa](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:visa)               |

## Páginas comunes

- [Requisitos no funcionales](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:requisitos-no-funcionales): contenedores, tecnologías, tests y despliegue.
- [RabbitMQ](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:rabbitmq): cómo se envían y se leen los mensajes entre aplicaciones.
- [Comunidades, provincias y municipios](https://logongas.es/doku.php?id=clase:daw:daw-proyecto:aplicaciones:provincias-municipios): tablas y datos para las direcciones.

## Resumen técnico

- Cada aplicación es independiente y se hace con **Angular** y **Spring Boot**.
- Las aplicaciones se comunican entre sí de forma **asíncrona** mediante **RabbitMQ**.
