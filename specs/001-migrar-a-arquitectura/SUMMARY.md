# Resumen de Especificación - Migración a Arquitectura Hexagonal

## ✅ Estado: Ready for Planning

**Fecha de creación**: 2025-10-02  
**Branch**: `001-migrar-a-arquitectura`

---

## 📋 Resumen Ejecutivo

Se ha completado la especificación para migrar el proyecto Next.js Commerce a una arquitectura Hexagonal (Ports & Adapters) con un BFF (Backend for Frontend) desacoplado. La especificación está enfocada como **MVP** con alcance claramente definido.

### Alcance del MVP
- ✅ Implementar adaptador Shopify (migración de funcionalidad actual)
- ✅ Crear estructura para futuros adaptadores (Supabase, WhatsApp)
- ✅ BFF con endpoints REST
- ✅ Configuración por variables de entorno
- ✅ Un adaptador por puerto por despliegue

---

## 🎯 Decisiones de Diseño Clave

### 1. Manejo de Errores
- **Decisión**: Mensajes amigables al usuario, sin fallback automático
- **Razón**: Simplicidad del MVP, evitar complejidad innecesaria
- **Impacto**: Menor complejidad en código, experiencia de usuario clara

### 2. Estrategia de Despliegue
- **Decisión**: Despliegue directo sin transición gradual
- **Razón**: MVP no requiere migración incremental
- **Impacto**: Deployment más simple, menor overhead operacional

### 3. Recarga en Caliente
- **Decisión**: NO implementar hot-reload en producción
- **Razón**: MVP, cambio de adaptadores es poco frecuente
- **Impacto**: Cambio de adaptador requiere reinicio del BFF

### 4. Consistencia de Datos
- **Decisión**: Adaptadores manejan mapeo interno de datos específicos
- **Razón**: Mantener puertos limpios e independientes de implementación
- **Impacto**: Lógica de transformación vive en adaptadores, no en puertos

### 5. Validación de Adaptadores
- **Decisión**: Tests unitarios e integración pre-despliegue
- **Razón**: Simplicidad, evitar validación en runtime
- **Impacto**: Adaptadores deben pasar tests antes de merge/deployment

---

## 📊 Números Clave

- **33** Requisitos Funcionales (FR-001 a FR-033)
- **6** Entidades Arquitecturales principales
- **4** Escenarios de Aceptación
- **4** Edge Cases resueltos
- **5** Decisiones de diseño documentadas
- **6** Fases de implementación definidas

---

## 🏗️ Arquitectura Objetivo

```
┌─────────────────────────────────────────────────────────┐
│                         UI (Next.js)                     │
│                     React Components                     │
└───────────────────────┬─────────────────────────────────┘
                        │ HTTP/REST
                        ▼
┌─────────────────────────────────────────────────────────┐
│                    BFF (Backend for Frontend)            │
│                      REST Endpoints                      │
└───────────────────────┬─────────────────────────────────┘
                        │
        ┌───────────────┼───────────────┐
        ▼               ▼               ▼
    ┌────────┐      ┌────────┐     ┌────────┐
    │ Catalog│      │Checkout│ ... │Messaging│  PORTS
    │  Port  │      │  Port  │     │  Port   │ (Interfaces)
    └────┬───┘      └────┬───┘     └────┬────┘
         │               │              │
         ▼               ▼              ▼
    ┌─────────────────────────────────────┐
    │        Shopify Adapter (MVP)        │  ADAPTERS
    │      (Implementa todos los puertos) │ (Implementations)
    └──────────────────┬──────────────────┘
                       │
                       ▼
              ┌──────────────────┐
              │  Shopify GraphQL │  EXTERNAL
              │       API        │  SERVICES
              └──────────────────┘

Futuros adaptadores (no en MVP):
- SupabaseAdapter (Catalog, Inventory, Pricing, Order)
- WhatsAppAdapter (Checkout, Messaging)
```

---

## 🎯 Puertos Definidos

1. **CatalogPort**: Productos, colecciones, búsqueda, filtrado
2. **InventoryPort**: Stock disponible, reservas
3. **PricingPort**: Precios, descuentos, monedas
4. **OrderPort**: Crear, consultar, actualizar órdenes
5. **CheckoutPort**: Iniciar checkout, descuentos, procesamiento de pago
6. **MessagingPort**: Notificaciones y mensajes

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
