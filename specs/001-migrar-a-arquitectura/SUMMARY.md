# Implementation Plan Summary: Hexagonal Architecture Migration# Resumen de Especificación - Migración a Arquitectura Hexagonal



**Feature**: 001-migrar-a-arquitectura  ## ✅ Estado: Ready for Planning

**Branch**: `001-migrar-a-arquitectura`  

**Date**: 2025-10-05  **Fecha de creación**: 2025-10-02  

**Status**: ✅ Planning Complete - Ready for /tasks command**Branch**: `001-migrar-a-arquitectura`



------



## Executive Summary## 📋 Resumen Ejecutivo



Successfully completed comprehensive planning for migrating Next.js e-commerce application from monolithic Shopify integration to hexagonal architecture (Ports & Adapters pattern). This migration enables multi-provider support while preserving all existing functionality.Se ha completado la especificación para migrar el proyecto Next.js Commerce a una arquitectura Hexagonal (Ports & Adapters) con un BFF (Backend for Frontend) desacoplado. La especificación está enfocada como **MVP** con alcance claramente definido.



**Key Achievement**: Zero-downtime migration path designed with complete constitutional compliance.### Alcance del MVP

- ✅ Implementar adaptador Shopify (migración de funcionalidad actual)

---- ✅ Crear estructura para futuros adaptadores (Supabase, WhatsApp)

- ✅ BFF con endpoints REST

## Planning Artifacts Generated- ✅ Configuración por variables de entorno

- ✅ Un adaptador por puerto por despliegue

### 1. Implementation Plan (plan.md)

✅ Complete - Master planning document with technical context, structure decisions, phase breakdown---



### 2. Research Document (research.md)## 🎯 Decisiones de Diseño Clave

✅ Complete - 6 critical technical decisions:

1. Testing: Vitest + Playwright### 1. Manejo de Errores

2. DI: Factory pattern with env config- **Decisión**: Mensajes amigables al usuario, sin fallback automático

3. Ports: Async interfaces with domain entities- **Razón**: Simplicidad del MVP, evitar complejidad innecesaria

4. Migration: Strangler fig pattern- **Impacto**: Menor complejidad en código, experiencia de usuario clara

5. Errors: Typed domain errors

6. Config: Zod validation at startup### 2. Estrategia de Despliegue

- **Decisión**: Despliegue directo sin transición gradual

### 3. Data Model (data-model.md)- **Razón**: MVP no requiere migración incremental

✅ Complete - 6 entities + 6 ports + 12 error types- **Impacto**: Deployment más simple, menor overhead operacional



### 4. Contracts (contracts/)### 3. Recarga en Caliente

✅ Complete - 4 contract specifications with test requirements- **Decisión**: NO implementar hot-reload en producción

- **Razón**: MVP, cambio de adaptadores es poco frecuente

### 5. Quickstart Guide (quickstart.md)- **Impacto**: Cambio de adaptador requiere reinicio del BFF

✅ Complete - 8 end-to-end test scenarios

### 4. Consistencia de Datos

### 6. Agent Context- **Decisión**: Adaptadores manejan mapeo interno de datos específicos

✅ Updated - GitHub Copilot instructions with TypeScript 5.8, React 19- **Razón**: Mantener puertos limpios e independientes de implementación

- **Impacto**: Lógica de transformación vive en adaptadores, no en puertos

---

### 5. Validación de Adaptadores

## Architecture Overview- **Decisión**: Tests unitarios e integración pre-despliegue

- **Razón**: Simplicidad, evitar validación en runtime

### Current (Before)- **Impacto**: Adaptadores deben pasar tests antes de merge/deployment

```

lib/shopify/ → Direct Shopify integration ❌ (coupled)---

```

## 📊 Números Clave

### Target (After)

```- **33** Requisitos Funcionales (FR-001 a FR-033)

src/- **6** Entidades Arquitecturales principales

├── domain/ports/        ✅ Interfaces- **4** Escenarios de Aceptación

├── domain/entities/     ✅ Business logic- **4** Edge Cases resueltos

├── adapters/shopify/    ✅ Implementations- **5** Decisiones de diseño documentadas

└── application/         ✅ DI factory- **6** Fases de implementación definidas



UI uses ONLY ports (decoupled) ✅---

```

## 🏗️ Arquitectura Objetivo

---

```

## Constitutional Compliance┌─────────────────────────────────────────────────────────┐

│                         UI (Next.js)                     │

| Principle | Status |│                     React Components                     │

|-----------|--------|└───────────────────────┬─────────────────────────────────┘

| Hexagonal Architecture | ✅ PASS |                        │ HTTP/REST

| TypeScript Strict Mode | ✅ PASS |                        ▼

| Adapter Independence | ✅ PASS |┌─────────────────────────────────────────────────────────┐

| Test-First Development | ✅ PASS |│                    BFF (Backend for Frontend)            │

| Dependency Preservation | ✅ PASS |│                      REST Endpoints                      │

└───────────────────────┬─────────────────────────────────┘

**Result**: Zero violations                        │

        ┌───────────────┼───────────────┐

---        ▼               ▼               ▼

    ┌────────┐      ┌────────┐     ┌────────┐

## Next Steps    │ Catalog│      │Checkout│ ... │Messaging│  PORTS

    │  Port  │      │  Port  │     │  Port   │ (Interfaces)

**Immediate**: Run `/tasks` to generate ~50 implementation tasks    └────┬───┘      └────┬───┘     └────┬────┘

         │               │              │

**Implementation Phases**:         ▼               ▼              ▼

1. Foundation (setup + entities)    ┌─────────────────────────────────────┐

2. ShopifyAdapter (contract tests + implementation)    │        Shopify Adapter (MVP)        │  ADAPTERS

3. UI Refactoring (use ports)    │      (Implementa todos los puertos) │ (Implementations)

4. Cleanup (delete legacy code)    └──────────────────┬──────────────────┘

                       │

---                       ▼

              ┌──────────────────┐

## Success Criteria              │  Shopify GraphQL │  EXTERNAL

              │       API        │  SERVICES

✅ **Planning Complete**:              └──────────────────┘

- [x] 6 research decisions made

- [x] 6 entities + 6 ports definedFuturos adaptadores (no en MVP):

- [x] 4 contracts documented- SupabaseAdapter (Catalog, Inventory, Pricing, Order)

- [x] 8 test scenarios defined- WhatsAppAdapter (Checkout, Messaging)

- [x] Constitutional compliance verified```



🔜 **Implementation Complete** (Future):---

- [ ] Contract tests pass

- [ ] Integration tests pass## 🎯 Puertos Definidos

- [ ] UI uses only ports

- [ ] Legacy lib/shopify/ deleted1. **CatalogPort**: Productos, colecciones, búsqueda, filtrado

- [ ] Production deployment successful2. **InventoryPort**: Stock disponible, reservas

3. **PricingPort**: Precios, descuentos, monedas

---4. **OrderPort**: Crear, consultar, actualizar órdenes

5. **CheckoutPort**: Iniciar checkout, descuentos, procesamiento de pago

*Generated: 2025-10-05 | Status: ✅ Ready for /tasks*6. **MessagingPort**: Notificaciones y mensajes


---

## 📝 Requisitos Destacados

### Arquitectura
- **FR-001**: Separación UI/Backend mediante BFF
- **FR-003**: Puertos independientes por dominio funcional
- **FR-004**: Adaptadores implementan puertos

### Adaptador Shopify (Inmediato)
- **FR-006**: Migrar funcionalidad actual como adaptador
- **FR-008**: Usar mismas queries/mutations GraphQL actuales
- **FR-009**: Mantener compatibilidad con tipos existentes

### Preparación Futura
- **FR-012**: Estructura lista para Supabase adapter
- **FR-013**: Estructura lista para WhatsApp adapter
- **FR-014**: Documentar contratos de puertos

### Configuración
- **FR-019**: Variables de entorno para selección de adaptador
- **FR-020**: Validación al iniciar BFF
- **FR-021**: Configuración por puerto independiente

### Manejo de Datos
- **FR-031**: Adaptadores manejan características específicas internamente
- **FR-032**: Adaptadores retornan solo info necesaria a puertos
- **FR-033**: Lógica de negocio independiente de adaptadores

---

## ✅ Checklist de Completitud

- [x] Descripción de usuario parseada
- [x] Conceptos clave extraídos
- [x] Ambigüedades resueltas (5 decisiones MVP)
- [x] Escenarios de usuario definidos
- [x] Requisitos generados (33 FRs)
- [x] Entidades identificadas
- [x] Review checklist aprobado
- [x] **Listo para fase de Planning**

---

## 🚀 Próximos Pasos

### Inmediato: Planning Phase
Crear documento de plan detallado (`plan.md`) que incluya:

1. **Estructura de carpetas** para ports y adapters
2. **Tecnologías específicas** para BFF (ej: Next.js API Routes, Express, etc.)
3. **Definición de interfaces** TypeScript para cada puerto
4. **Especificación de endpoints** REST del BFF
5. **Estrategia de testing** (frameworks, herramientas)
6. **Plan de migración** paso a paso
7. **Plan de rollback** en caso de problemas

### Fases de Implementación

1. **Phase 1**: Definir puertos y estructura de carpetas
2. **Phase 2**: Implementar adaptador Shopify
3. **Phase 3**: Crear servicio BFF con endpoints REST
4. **Phase 4**: Actualizar UI para consumir BFF
5. **Phase 5**: Testing y validación
6. **Phase 6**: Documentación para futuros adaptadores

---

## 📚 Dependencias y Restricciones

### Dependencias del Proyecto
- ✅ Mantener todas las dependencias actuales
- ✅ Solo agregar nuevas dependencias necesarias
- ✅ No reemplazar dependencias existentes

### Restricciones MVP
- ⚠️ Un adaptador por puerto por despliegue
- ⚠️ No hot-reload en producción
- ⚠️ No fallback automático entre adaptadores
- ⚠️ Validación solo pre-despliegue (no runtime)

### Requisitos de Compatibilidad
- ✅ Preservar rutas y URLs (SEO)
- ✅ Mantener experiencia de usuario idéntica
- ✅ Funcionalidad 100% equivalente

---

## 📖 Documentación de Referencia

- **Spec completa**: `specs/001-migrar-a-arquitectura/spec.md`
- **Branch**: `001-migrar-a-arquitectura`
- **Próximo documento**: `specs/001-migrar-a-arquitectura/plan.md` (a crear)

---

**Última actualización**: 2025-10-02  
**Estado**: ✅ Aprobado para Planning
