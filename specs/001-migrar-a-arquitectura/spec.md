# Feature Specification: Migración a Arquitectura Hexagonal con Ports & Adapters y BFF Desacoplado

**Feature Branch**: `001-migrar-a-arquitectura`  
**Created**: 2025-10-02  
**Status**: Ready for Planning  
**Input**: User description: "Migrar a arquitectura Hexagonal con Ports & Adapters y BFF desacoplado - implementar adaptador Shopify y preparar para Supabase y WhatsApp"

## Execution Flow (main)
```
1. Parse user description from Input
   → Description available: architectural migration to hexagonal architecture
2. Extract key concepts from description
   → Actors: UI clients, Ports (interfaces), Adapters (Shopify, future Supabase/WhatsApp)
   → Actions: migrate architecture, decouple services, implement adapters
   → Data: catalog, stock, prices, orders, checkout, messaging
   → Constraints: preserve existing dependencies, configuration-based adapter selection
3. For each unclear aspect:
   → All clarifications resolved (MVP scope defined)
4. Fill User Scenarios & Testing section
   → User flow: UI → Ports → Adapters → External services (Shopify API, BFF, etc.)
5. Generate Functional Requirements
   → Each requirement testable via integration tests
6. Identify Key Entities
   → Ports, Adapters, BFF endpoints, Configuration
7. Run Review Checklist
   → All clarifications resolved - spec ready for planning
8. Return: SUCCESS (spec ready for planning)
```

---

## ⚡ Quick Guidelines
- ✅ Focus on WHAT the system needs and WHY
- ❌ Avoid HOW to implement (specific frameworks left to planning phase)
- 👥 Written for business stakeholders and product owners

---

## User Scenarios & Testing *(mandatory)*

### Primary User Story
Como usuario del e-commerce, quiero que el sistema mantenga toda su funcionalidad actual (catálogo, búsqueda, carrito, checkout) mientras que internamente migra a una arquitectura modular donde:
- La UI **solo conoce y usa puertos** (interfaces/contratos abstractos), nunca adaptadores específicos ni servicios externos
- Los **adaptadores** implementan esos puertos y se encargan de comunicarse con servicios externos (Shopify GraphQL API actualmente, Supabase/WhatsApp en el futuro, o un BFF si fuera necesario)
- Un **factory pattern** o mecanismo de inyección de dependencias elige qué adaptador usar según configuración
- Cambiar de proveedor de servicios solo requiere crear un nuevo adaptador que implemente el puerto e indicarlo en configuración, sin tocar la UI

### Acceptance Scenarios

#### Escenario 1: Navegación y Catálogo
1. **Given** la UI consume el puerto de catálogo (CatalogPort), y el sistema está configurado para usar el adaptador de Shopify, **When** un usuario accede a la página principal, **Then** visualiza productos con imágenes, precios y stock actualizados (la UI no conoce que provienen de Shopify ni cómo el adaptador los obtiene)
2. **Given** la UI usa el puerto de catálogo sin conocer el adaptador subyacente, **When** un usuario busca productos, **Then** obtiene resultados filtrados sin importar si el adaptador consulta Shopify, Supabase, un BFF, u otro servicio

#### Escenario 2: Carrito y Checkout
1. **Given** la UI usa el puerto de checkout (CheckoutPort) y el sistema está configurado con el adaptador de Shopify, **When** el usuario procede al checkout, **Then** la orden se procesa correctamente (la UI no conoce qué adaptador procesa la orden)
2. **Given** la UI interactúa únicamente con puertos, **When** el usuario completa una compra, **Then** el inventario se actualiza en el backend configurado y el usuario recibe confirmación, independientemente del adaptador utilizado

#### Escenario 3: Configuración de Adaptadores (Al Despliegue)
1. **Given** se requiere cambiar el proveedor de checkout/pagos (ej: de Shopify Payments a WhatsApp), **When** se configura el nuevo adaptador mediante variables de entorno y se re-despliega la aplicación, **Then** el sistema usa el nuevo adaptador sin modificar código de la UI (la UI sigue usando CheckoutPort)
2. **Given** múltiples adaptadores implementan el mismo puerto (ej: CheckoutPort implementado por ShopifyAdapter y WhatsAppAdapter), **When** el factory selecciona el adaptador según configuración al iniciar, **Then** el puerto delega las operaciones al adaptador configurado de forma transparente para la UI

**Nota**: Los adaptadores de catálogo, inventario, usuarios, y órdenes se configuran una vez al despliegue inicial y no se espera que cambien en producción. El cambio de adaptadores aplica principalmente a checkout/pagos según necesidades del cliente.

#### Escenario 4: Primer Despliegue de la Nueva Arquitectura
1. **Given** el sistema actual en producción usa Shopify directamente, **When** se despliega la nueva arquitectura hexagonal con ShopifyAdapter configurado, **Then** los usuarios no perciben cambios y el servicio funciona igual que antes
2. **Given** el despliegue completado de la nueva arquitectura, **When** se comparan funcionalidades antes y después, **Then** todas las capacidades del sistema original están preservadas (100% paridad funcional)

**Nota**: Esta es una re-arquitectura interna. Los adaptadores (Shopify para catálogo/inventario/órdenes) se configuran al momento del despliegue mediante variables de entorno, no se cambian en runtime.

### Edge Cases
- **¿Qué pasa cuando** un adaptador configurado no está disponible o falla?
  - El sistema detecta el error y presenta un mensaje amigable al usuario indicando que el servicio no está disponible temporalmente, sin opción de fallback a adaptadores alternativos
- **¿Cómo maneja el sistema** el cambio de adaptadores (ej: cambiar proveedor de checkout/pagos)?
  - El cambio de adaptadores requiere re-despliegue de la aplicación con nuevas variables de entorno. No hay cambio de adaptadores en runtime. Los adaptadores se configuran al iniciar la aplicación y permanecen fijos durante su ejecución (enfoque MVP sin hot-reload)
- **¿Qué sucede cuando** diferentes adaptadores retornan datos en formatos inconsistentes?
  - Los adaptadores deben mapear y transformar sus datos específicos al formato del puerto, manejando internamente lógicas particulares (ej: redirecciones externas vs internas) y retornando solo la información necesaria para el flujo de la aplicación
- **¿Cómo se valida** que un adaptador nuevo (Supabase/WhatsApp) cumple el contrato del puerto antes de activarlo?
  - Los adaptadores nuevos deben pasar pruebas unitarias y de integración que validen el cumplimiento del contrato del puerto antes de ser activados en producción (sin validación en tiempo de ejecución)

---

## Requirements *(mandatory)*

> **⚠️ PRINCIPIO FUNDAMENTAL**: La UI debe estar **completamente desacoplada** de los adaptadores. La UI solo conoce y usa **puertos** (interfaces). Shopify es mencionado en esta spec porque es la implementación actual, pero la UI nunca debe saber que está usando Shopify. El objetivo de esta arquitectura es que crear un nuevo adaptador (Supabase, WhatsApp, etc.) y cambiar a él solo requiera: (1) implementar el puerto, (2) cambiar configuración. **Cero cambios en la UI**.

### Functional Requirements

#### Arquitectura y Estructura
- **FR-001**: El sistema DEBE separar la UI de los servicios externos mediante **puertos** (interfaces/contratos) que la UI consume directamente
- **FR-002**: Los **adaptadores** implementan estos puertos y se encargan de comunicarse con servicios externos (Shopify GraphQL, futuros BFFs, Supabase, WhatsApp, etc.)
- **FR-003**: El sistema DEBE definir puertos (interfaces) independientes de implementación para cada dominio funcional: catálogo, inventario, precios, órdenes, checkout, y mensajería
- **FR-004**: Los adaptadores DEBEN implementar los puertos definidos y manejar la comunicación con servicios externos (Shopify, Supabase, WhatsApp)
- **FR-005**: El sistema DEBE mantener todas las dependencias actuales del proyecto sin reemplazarlas, permitiendo solo agregar nuevas dependencias necesarias

#### Adaptador Shopify (Implementación Inmediata)
- **FR-006**: El sistema DEBE implementar un adaptador de Shopify que migre toda la funcionalidad actual del proyecto hacia la nueva arquitectura
- **FR-007**: El adaptador de Shopify DEBE proveer implementaciones para los puertos de: catálogo, inventario, precios, órdenes, y checkout
- **FR-008**: El adaptador de Shopify DEBE utilizar las mismas consultas y mutaciones GraphQL que el sistema actual utiliza
- **FR-009**: El adaptador de Shopify DEBE mantener la compatibilidad con los tipos de datos existentes (Product, Cart, Collection, etc.)

#### Preparación para Adaptadores Futuros
- **FR-010**: El sistema DEBE permitir la configuración de múltiples adaptadores para un mismo puerto (ej: catálogo desde Shopify O Supabase)
- **FR-011**: El sistema DEBE utilizar variables de entorno para seleccionar qué adaptador usar para cada puerto
- **FR-012**: La arquitectura DEBE estar preparada (estructura de carpetas, interfaces definidas) para agregar adaptadores de Supabase (catálogo, stock, precios, órdenes) sin modificar código existente
- **FR-013**: La arquitectura DEBE estar preparada para agregar adaptadores de WhatsApp (checkout, mensajería) sin modificar código existente
- **FR-014**: El sistema DEBE documentar los contratos (interfaces) que los nuevos adaptadores deben cumplir

#### Puertos y Adaptadores
- **FR-015**: Cada puerto DEBE definir operaciones claras para su dominio (catálogo, inventario, checkout, etc.) que la UI pueda consumir
- **FR-016**: Los adaptadores DEBEN implementar completamente los contratos definidos por sus puertos
- **FR-017**: Los adaptadores DEBEN normalizar las respuestas de servicios externos al formato esperado por el puerto
- **FR-018**: Los adaptadores DEBEN manejar errores de servicios externos y lanzar excepciones controladas que la UI pueda manejar con mensajes amigables, sin implementar fallback automático

#### Configuración y Flexibilidad
- **FR-019**: El sistema DEBE leer la configuración de adaptadores desde variables de entorno al iniciar la aplicación. Los adaptadores quedan fijos durante toda la ejecución (un adaptador por puerto por despliegue, configuración inmutable en runtime)
- **FR-020**: El sistema DEBE validar que los adaptadores configurados están disponibles al iniciar la aplicación, fallando el arranque si la configuración es inválida
- **FR-021**: El sistema DEBE permitir configuración por puerto (ej: `CATALOG_ADAPTER=shopify`, `CHECKOUT_ADAPTER=shopify`)
- **FR-022**: La configuración DEBE permitir especificar adaptadores diferentes para cada puerto de manera independiente

#### Compatibilidad y Migración
- **FR-023**: El sistema DEBE mantener toda la funcionalidad actual del proyecto después de la migración
- **FR-024**: El sistema DEBE preservar las rutas y URLs existentes para evitar romper enlaces o SEO
- **FR-025**: El sistema DEBE mantener la misma experiencia de usuario en la UI durante y después de la migración
- **FR-026**: El sistema se desplegará directamente en la nueva arquitectura sin transición gradual (despliegue completo del MVP), la estrategia de downtime mínimo dependerá de la plataforma de hosting

#### Testing y Validación
- **FR-027**: Cada puerto DEBE tener tests de contrato que validen que sus implementaciones cumplen la interfaz (validación pre-despliegue, sin validación en tiempo de ejecución)
- **FR-028**: El adaptador de Shopify DEBE tener tests de integración que validen funcionamiento contra el API real o mock
- **FR-029**: El BFF DEBE tener tests end-to-end que validen los flujos completos UI → BFF → Adapter → External Service
- **FR-030**: El sistema DEBE incluir documentación de cómo agregar y probar nuevos adaptadores, incluyendo requisitos de tests unitarios y de integración obligatorios

#### Manejo de Datos Específicos de Adaptadores
- **FR-031**: Los adaptadores DEBEN manejar internamente sus características específicas (ej: redirecciones externas, URLs de pago, callbacks) mediante mapeo y transformación de datos
- **FR-032**: Los adaptadores DEBEN retornar a los puertos únicamente la información necesaria para continuar el flujo de la aplicación, abstrayendo detalles de implementación específicos
- **FR-033**: La lógica de negocio en los puertos DEBE permanecer independiente de los detalles específicos de cada adaptador

#### Independencia de la UI  
- **FR-034**: La UI DEBE interactuar ÚNICAMENTE con puertos (interfaces), sin conocimiento directo de qué adaptador está implementando la funcionalidad ni cómo se comunica con servicios externos
- **FR-035**: El cambio de un adaptador a otro (ej: de ShopifyAdapter a WhatsAppAdapter para checkout) NO DEBE requerir modificaciones en el código de la UI, solo cambio de variables de entorno y re-despliegue
- **FR-036**: El sistema DEBE utilizar un patrón Factory o mecanismo de inyección de dependencias para seleccionar el adaptador correcto según configuración al iniciar, manteniendo la UI desacoplada
- **FR-037**: Los adaptadores de catálogo, inventario, usuarios y órdenes se configuran al despliegue inicial y no se espera que cambien en producción. La flexibilidad de cambio de adaptadores aplica principalmente a checkout/pagos según necesidades del cliente

### Key Entities *(architectural components)*

#### Puertos (Interfaces)
- **CatalogPort**: Define operaciones para obtener productos, colecciones, búsqueda, y filtrado. Atributos clave: ID de producto, consultas de búsqueda, filtros de colección
- **InventoryPort**: Define operaciones para consultar stock disponible y reservas. Atributos clave: SKU, cantidad disponible, ubicación
- **PricingPort**: Define operaciones para obtener precios, descuentos, y monedas. Atributos clave: ID de producto, moneda, precio base, precio con descuento
- **OrderPort**: Define operaciones para crear, consultar, y actualizar órdenes. Atributos clave: ID de orden, items, estado, totales
- **CheckoutPort**: Define operaciones para iniciar checkout, aplicar descuentos, procesar pago. Atributos clave: carrito, método de pago, dirección de envío
- **MessagingPort**: Define operaciones para enviar notificaciones y mensajes. Atributos clave: destinatario, contenido, canal

#### Adaptadores (Implementaciones)
- **ShopifyAdapter**: Implementa todos los puertos usando el API de Shopify. Relaciones: implementa CatalogPort, InventoryPort, PricingPort, OrderPort, CheckoutPort
- **SupabaseAdapter (futuro)**: Implementará puertos de catálogo, inventario, precios, órdenes usando Supabase como backend
- **WhatsAppAdapter (futuro)**: Implementará puertos de checkout y mensajería usando WhatsApp Business API

#### Sistema de Inyección de Dependencias
- **Adapter Factory/Registry**: Mecanismo que selecciona e instancia el adaptador correcto para cada puerto según configuración al iniciar la aplicación. Atributos: mapa de puerto → adaptador activo, lógica de selección basada en variables de entorno

#### BFF (Opcional - Detalle de Implementación de Adaptadores)
- **BFF Service (futuro)**: Servicio REST que ALGUNOS adaptadores podrían usar internamente para comunicarse con servicios externos. La UI NO conoce ni consume el BFF directamente, solo los puertos. Un adaptador podría consultar Shopify GraphQL directamente, otro podría usar un BFF, otro Supabase, etc.

#### Configuración
- **AdapterConfiguration**: Gestiona qué adaptador usar para cada puerto. Atributos: variables de entorno, validación de disponibilidad al iniciar. No incluye estrategias de fallback automático (enfoque MVP simplificado)

---

## Review & Acceptance Checklist

### Content Quality
- [x] No implementation details (specific frameworks/libraries deferred to planning)
- [x] Focused on architectural value and business continuity
- [x] Written for product owners and stakeholders
- [x] All mandatory sections completed

### Requirement Completeness
- [x] No [NEEDS CLARIFICATION] markers remain (all resolved with MVP scope)
- [x] Requirements are testable via integration and contract tests
- [x] Success criteria measurable (feature parity with current system, adapter swapping works)
- [x] Scope clearly bounded (Shopify adapter now, others prepared but not implemented)
- [x] Dependencies identified (current project dependencies must be preserved)
- [x] Assumptions documented: MVP approach, single adapter per deployment, no hot-reload, pre-deployment validation only

### Decisiones de Diseño (MVP Scope)
1. **Estrategia de Manejo de Errores**: El sistema presenta mensajes amigables al usuario cuando un adaptador falla, sin implementar fallback automático a adaptadores alternativos (simplicidad MVP)
2. **Estrategia de Despliegue**: Despliegue directo de la nueva arquitectura sin transición gradual, minimizando downtime según capacidades de la plataforma de hosting
3. **Recarga en Caliente**: No se implementa hot-reload en producción. Los adaptadores se configuran al despliegue mediante variables de entorno y son inmutables durante la ejecución. Cambiar un adaptador requiere re-despliegue de la aplicación. Un adaptador por puerto por despliegue
4. **Consistencia de Datos**: Los adaptadores mapean y transforman internamente datos específicos al formato del puerto, manejando casos especiales (redirecciones, callbacks) y retornando solo información necesaria para el flujo
5. **Validación de Adaptadores**: Validación mediante tests unitarios y de integración pre-despliegue. Sin validación en tiempo de ejecución para mantener simplicidad del MVP

---

## Execution Status

- [x] User description parsed
- [x] Key concepts extracted (hexagonal architecture, ports, adapters, factory pattern, UI desacoplada)
- [x] Ambiguities resolved (5 design decisions documented for MVP)
- [x] User scenarios defined (4 acceptance scenarios clarificados para enfatizar abstracción)
- [x] Requirements generated (37 functional requirements: UI desacoplada, adaptadores configurados al despliegue)
- [x] Entities identified (6 key architectural components + Factory pattern)
- [x] Review checklist passed (UI abstraction principle clarified, ready for planning)

---

## Next Steps

1. **✅ COMPLETADO - Decisiones de Diseño**: Las 5 decisiones clave han sido documentadas con enfoque MVP
2. **Planning Phase** (SIGUIENTE): Crear plan detallado de implementación incluyendo:
   - Estructura de carpetas para ports y adapters
   - Definición de interfaces TypeScript para cada puerto
   - Implementación del Factory/Registry de adaptadores
   - Estrategia de migración y plan de rollback
   - Estrategia de testing y herramientas
   - Decisión sobre cómo adaptadores se comunican con servicios externos (directo, BFF futuro, etc.)
3. **Implementation**: Ejecutar migración en fases:
   - Phase 1: Definir puertos (interfaces) y crear estructura de carpetas
   - Phase 2: Implementar Factory/Registry de adaptadores
   - Phase 3: Implementar ShopifyAdapter que usa Shopify GraphQL API directamente
   - Phase 4: Actualizar UI para usar puertos en lugar de Shopify directamente
   - Phase 5: Testing y validación (unitarios, integración, e2e, contract tests)
   - Phase 6: Documentación para futuros adaptadores

---
   - Phase 6: Documentación para futuros adaptadores

---
