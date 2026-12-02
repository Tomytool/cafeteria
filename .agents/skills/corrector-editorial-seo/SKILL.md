---
name: corrector-editorial-seo
description: Evalúa borradores de artículos técnicos en formato Markdown, corrige inconsistencias gramaticales, reestructura la legibilidad de oraciones y valida la optimización SEO sin comprometer la precisión conceptual.
---

### Corrector Editorial y Optimizador SEO

#### Cuándo utilizar esta skill

- Al procesar la revisión ortotipográfica y gramatical de un borrador técnico.
- Al optimizar la estructura de encabezados, títulos y metadescripciones para publicación web.
- Al adaptar la complejidad del lenguaje para que sea comprensible por audiencias técnicas generales.

#### Procedimiento de Corrección Sistemática

1. **Fase de Diagnóstico**: El agente debe inspeccionar el archivo Markdown de origen y ejecutar el script local de cálculo de legibilidad.
2. **Revisión de Estilo**:
   - Reemplazar sistemáticamente la voz pasiva por la activa.
   - Asegurar que no existan párrafos continuos de más de 120 palabras.
   - Validar la jerarquía estricta de encabezados Markdown, impidiendo saltos inválidos (v.g., pasar de # H1 a ### H3 sin un ## H2 intermedio).
3. **Alineación de Palabras Clave**: Analizar la presencia de la palabra clave objetivo en los primeros 100 términos del artículo y en los subtítulos, asegurando una densidad de entre el 1.0% y el 2.5%.

```[3, 8].

**4. (Opcional) Añadir recursos y scripts de validación**
Para aprovechar el verdadero potencial de esta skill, puedes agregar archivos auxiliares en subdirectorios para que el agente los ejecute en lugar de depender solo de su razonamiento lingüístico [9-11]:
*   **`scripts/readability_scorer.py`**: Crea esta carpeta y archivo para incluir un script en Python que calcule matemáticamente el índice de legibilidad de Flesch-Szigriszt. El agente lo utilizará de forma transparente para decidir si debe simplificar el texto [11, 12].
*   **`references/manual_estilo.json`**: Puedes crear este archivo para guardar reglas predefinidas de vocabulario, como cambios preferidos de voz pasiva a voz activa [11].

**5. Verificar la instalación**
Una vez guardados los archivos, reinicia o abre una nueva conversación en Google Antigravity asegurándote de tener tu proyecto seleccionado. Puedes verificar que la skill cargó exitosamente preguntándole al chat *"¿Qué skills están disponibles?"* [13]. Para usarla, simplemente indícale al agente un comando como *"revisa el borrador de mi artículo @mi_articulo.md"* y el agente aplicará automáticamente las reglas que acabas de configurar [14].
```
