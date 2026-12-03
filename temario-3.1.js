const EXAMEN_31 = (() => {
  const apuntes = { title: "3.1.pdf" };
  const ejercicio = { title: "Ej3.1.pdf" };
  const question = (type, page, prompt, details, source = apuntes) => ({
    type, page, prompt, source, ...details,
  });
  const test = (type, page, prompt, correct, options, source) =>
    question(type, page, prompt, {
      options: options.map(([text, reason], index) => ({
        text, reason, correct: correct.includes(index),
      })),
    }, source);
  const written = (type, page, prompt, answer, partial) =>
    question(type, page, prompt, { answer, partial });

  const single = [
    test("single", 4, "Un SOC recoge alertas de cuatro sensores, pero cada fuente describe las acciones y los objetivos de forma distinta. ¿Qué paso permite empezar a reconstruir un incidente entre fuentes?", [2], [
      ["Priorizar las alertas por la severidad que asigna cada sensor.", "La prioridad orienta el orden de revisión, pero no resuelve las diferencias entre los campos y las categorías de las fuentes."],
      ["Centralizar los mensajes originales y agruparlos por sensor.", "La centralización facilita el acceso. Agrupar por sensor mantiene separadas las representaciones del mismo hecho."],
      ["Homogenizar los eventos para correlacionar acciones y objetivos comparables.", "Un esquema compartido hace comparables los eventos y permite correlacionarlos antes de interpretar el incidente."],
      ["Diagnosticar cada alerta usando la categoría que trae de origen.", "Un diagnóstico por alerta usa evidencia aislada y puede perder la relación entre varios eventos."],
    ]),
    test("single", 5, "Todos los activos relevantes emiten registros y el colector los guarda completos. Aun así, el SOC no consigue seguir una misma sesión entre el proveedor de identidad y la aplicación. ¿Qué propiedad falla?", [0], [
      ["La trazabilidad, porque los eventos no se enlazan entre sistemas.", "Reconstruir una secuencia entre fuentes y seguir una sesión de extremo a extremo es precisamente la función de la trazabilidad."],
      ["La fidelidad, porque no se reconstruye la secuencia completa.", "La fidelidad se refiere a que el registro represente el hecho sin pérdidas ni truncamientos silenciosos. El supuesto indica que se guarda íntegro."],
      ["La cobertura, porque parte de la sesión queda sin identificar.", "La cobertura mide si los activos relevantes emiten evidencia. Aquí hay registros de ambos sistemas."],
      ["La conservación, porque los eventos aparecen en registros separados.", "Los eventos se han conservado. Que se almacenen por separado no explica por sí solo si pueden vincularse."],
    ]),
    test("single", 6, "Un SOC necesita registrar procesos y filtrar eventos antes de enviarlos. No puede inspeccionar el tráfico de ese segmento, pero sí desplegar software en los servidores. ¿Qué enfoque encaja mejor?", [3], [
      ["Consultar la API de auditoría de la nube para recoger cambios de cuenta.", "Esa API recoge las operaciones que audita el proveedor. En el caso se necesita contexto local de los procesos de cada servidor."],
      ["Usar Windows Event Forwarding como mecanismo central de recolección.", "WEF puede reenviar eventos de Windows. El enunciado requiere también un componente local con contexto y capacidad de filtrado en origen."],
      ["Recoger metadatos de flujo con NetFlow en el segmento monitorizado.", "Los flujos describen comunicaciones y requieren una fuente que las observe. No ofrecen por sí solos trazas de procesos locales."],
      ["Instalar un agente en cada servidor con filtrado en el origen.", "Un agente recoge contexto local y filtra en el activo, incluso si el SOC carece de visibilidad del tráfico del segmento."],
    ]),
    test("single", 7, "Tras convertir todos los registros a JSON, una regla compara el campo `ip`. En una fuente identifica al cliente y en la otra al dispositivo que registra el evento. ¿Cuál es la corrección adecuada?", [1], [
      ["Cambiar el formato de transporte y conservar el mismo campo de destino.", "Cambiar el formato puede afectar a la sintaxis. El problema persiste si ambos valores se siguen tratando como equivalentes."],
      ["Mapear los dos valores a campos distintos según su función real.", "El nombre coincide, pero la semántica es distinta. El cliente y el dispositivo observador deben representarse por separado."],
      ["Validar que ambos valores tengan el mismo tipo y estructura de IP.", "Dos direcciones pueden ser válidas desde el punto de vista del tipo y tener funciones totalmente diferentes."],
      ["Renombrar ambos valores como `source.ip` para unificar las consultas.", "Unificar el nombre oculta la diferencia y puede hacer que la correlación compare al cliente con el observador."],
    ]),
    test("single", 8, "Un parser extrae todos los campos, pero el dato que debería llenar un campo obligatorio llega con un tipo inválido. ¿Qué debe hacer el pipeline con ese registro?", [2], [
      ["Sustituir el valor por un valor plausible y seguir procesándolo.", "Inventar un sustituto puede producir un evento que parece válido y distorsiona la evidencia."],
      ["Indexar el registro con el tipo recibido para conservar el dato.", "Conservar el mensaje original es esencial, pero un evento inválido no debe tratarse como si cumpliera el esquema normalizado."],
      ["Enviar el registro a la cola de errores y conservar el original.", "La validación comprueba tipos, rangos y campos obligatorios. La cola hace visible el problema y el original permite reprocesarlo."],
      ["Descartar el registro e incrementar un contador global de errores.", "Un contador revela el volumen de errores, pero descartar el registro impide examinar el dato particular y reprocesarlo."],
    ]),
    test("single", 9, "El evento A ocurrió a las 10:00 y se ingirió a las 10:04. El B ocurrió a las 10:02 y se ingirió a las 10:03. Ambos relojes están sincronizados. ¿Cómo aplicarías una regla que busca A seguido de B en tres minutos?", [0], [
      ["Ordenar por hora del evento y admitir la llegada tardía de A.", "Por hora del hecho, A precede a B por dos minutos. Una ventana de gracia puede admitir el retraso de llegada de A."],
      ["Ordenar por hora de ingesta y admitir la entrada tardía de A.", "La ingesta coloca B antes que A. La gracia permite esperar registros, pero no convierte la hora de llegada en hora del hecho."],
      ["Ordenar por hora de indexación y aplicar la ventana entre los dos.", "La indexación indica cuándo puede consultarse el dato. Un retraso de procesamiento podría invertir el orden observado."],
      ["Ordenar A por hora del evento y B por hora de ingesta.", "Mezclar momentos distintos confunde la secuencia de la actividad con la latencia de transporte."],
    ]),
    test("single", 10, "Dos fallos de autenticación son equivalentes tras normalizarse. Uno afecta a un portátil de pruebas y otro al controlador de dominio. ¿Qué dato permite justificar mejor una prioridad distinta?", [3], [
      ["La frecuencia con la que cada fuente genera registros por segundo.", "Los EPS ayudan a estimar volumen y coste. No indican el impacto de que ese activo se vea afectado."],
      ["El formato original que usa cada sensor para enviar el registro.", "El formato afecta al procesamiento. La criticidad de un fallo no viene determinada por JSON, CEF u otra codificación."],
      ["La hora a la que cada registro queda disponible para consulta.", "La hora de indexación informa sobre el pipeline. Para comparar impacto en este caso se requiere contexto del activo."],
      ["La función y criticidad de ambos activos según el inventario.", "El inventario o CMDB permite valorar el impacto de un evento idéntico sobre activos con funciones distintas."],
    ]),
    test("single", 11, "Llegan muchas copias idénticas de un evento. El analista necesita saber cuántas hubo y cuándo aparecieron la primera y la última. ¿Qué técnica conserva justo esa información?", [1], [
      ["Muestrear las copias a intervalos y extrapolar el número total.", "La extrapolación estima un total, pero no garantiza el recuento ni los extremos reales de la observación."],
      ["Deduplicar y guardar el contador y las marcas de primer y último visto.", "La deduplicación colapsa copias idénticas y conserva los datos de repetición que pide el caso."],
      ["Filtrar en origen las repeticiones a partir de la primera copia.", "El filtrado sin contadores asociados elimina la evidencia necesaria para saber cuántas copias hubo y cuándo terminó la repetición."],
      ["Agrupar eventos por fuente y guardar un promedio de llegada.", "Un promedio por fuente describe un conjunto más amplio y no conserva necesariamente los extremos y el recuento del evento idéntico."],
    ]),
    test("single", 11, "Un investigador debe poder detectar registros ausentes y comprobar que el historial conservado no se ha alterado. ¿Qué combinación responde directamente a ambas necesidades?", [3], [
      ["Separar permisos de lectura y escritura y acortar la retención.", "Separar permisos protege el acceso. Acortar la retención limita la verificación retrospectiva y no permite identificar qué eventos faltan."],
      ["Reducir duplicados y conservar estadísticas del volumen de eventos.", "Las estadísticas ayudan a detectar cambios de volumen. No acreditan la integridad de cada registro conservado ni ubican todos los huecos."],
      ["Replicar el índice y revisar periódicamente las consultas de los analistas.", "La réplica mejora disponibilidad y auditar consultas aporta control de acceso. Ninguna medida verifica por sí sola el contenido histórico."],
      ["Detectar huecos y proteger los registros con encadenamiento hash e inmutabilidad.", "La detección de huecos comprueba completitud, y el encadenamiento hash y el almacenamiento inmutable ayudan a proteger y verificar la integridad."],
    ]),
    test("single", 12, "Una aplicación genera eventos en texto libre y de alto volumen. ¿Qué diseño aprovecha un LLM y mantiene una latencia predecible y resultados reproducibles?", [2], [
      ["Pedir al LLM que transforme cada mensaje y validar después el resultado.", "Validar ayuda a detectar errores, pero el LLM seguiría en el camino de cada evento y condicionaría el coste y la latencia."],
      ["Enviar al LLM los registros en lotes y guardar la estructura que devuelve.", "Los lotes reducen llamadas, pero dejan al modelo como responsable del parseo de producción y no garantizan la reproducibilidad."],
      ["Usar el LLM para proponer el parser y ejecutar un parser determinista validado.", "El modelo ayuda durante el diseño. La producción utiliza reglas comprobables, reproducibles y con coste y latencia más predecibles."],
      ["Aplicar un parser básico y consultar al LLM ante cada registro inválido.", "Si el modelo decide ante cada error en producción, los casos de error siguen dependiendo de su coste, latencia y fiabilidad."],
    ]),
  ];

  const multiple = [
    test("multi", 5, "Una investigación necesita unir eventos de red, host e identidad sin ocultar fallos de la recolección. ¿Qué comprobaciones validan directamente las tres propiedades del rastreo?", [0, 2, 3], [
      ["Comprobar que todos los activos relevantes emiten evidencia.", "Esto verifica la cobertura de las fuentes necesarias para investigar."],
      ["Comprobar que todas las fuentes producen volúmenes de eventos parecidos.", "Los activos pueden emitir volúmenes muy diferentes sin que eso implique una carencia de cobertura, fidelidad o trazabilidad."],
      ["Comprobar que el transporte no trunca mensajes ni pierde eventos silenciosamente.", "Esto verifica la fidelidad del dato recolectado respecto a lo que se emitió."],
      ["Comprobar que se puede seguir una actividad a través de varios sistemas.", "Esto verifica la trazabilidad extremo a extremo de la actividad."],
    ]),
    test("multi", 6, "Un SOC combina telemetría de red con registros centralizados. ¿Qué afirmaciones respaldan una elección de fuentes y una arquitectura correctas?", [1, 3], [
      ["Un exportador NetFlow conserva el contenido completo de cada conexión.", "NetFlow e IPFIX aportan metadatos de flujo. Para conservar paquetes completos se necesita una captura como PCAP."],
      ["Zeek aporta registros de protocolo y PCAP conserva paquetes capturados.", "Son niveles de observación distintos. Uno estructura actividad de protocolos y el otro conserva los paquetes que captura."],
      ["La recolección sin agente aporta más contexto local al depender de la red.", "La dependencia de red es una limitación. El contexto local rico es una ventaja habitual de los agentes."],
      ["Un bus de eventos puede situarse entre los colectores y el procesamiento.", "Es el patrón de los apuntes. Los colectores alimentan el bus, después se procesan los datos y finalmente se almacenan e indexan."],
    ]),
    test("multi", 7, "Una regla debe reconocer fallos de autenticación en XML, texto libre y JSON usando un mismo criterio. ¿Qué decisiones resuelven diferencias relevantes para lograrlo?", [0, 1, 2], [
      ["Aplicar un parser adecuado al formato que emite cada fuente.", "Cada parser extrae los datos de su representación. Esto resuelve el nivel sintáctico."],
      ["Mapear al mismo campo las direcciones que representan al cliente.", "El mapeo se basa en el significado compartido, aunque los campos de origen tengan nombres diferentes."],
      ["Traducir los resultados equivalentes a una categoría y un resultado comunes.", "Una categoría de autenticación y un resultado de fallo comunes permiten expresar una regla sobre varias fuentes."],
      ["Usar como criterio común el nombre original del resultado en cada fuente.", "Si la condición depende de los nombres originales, sigue ligada a las convenciones de cada fuente."],
    ]),
    test("multi", 8, "Un equipo va a normalizar registros en un esquema común. ¿Qué decisiones distinguen correctamente el esquema, los pasos del pipeline y el mensaje original?", [0, 2], [
      ["Usar OCSF o ECS para mantener campos con significado compartido.", "Los dos se citan como esquemas de referencia para representar datos de varias fuentes."],
      ["Tomar JSON Lines como taxonomía común para las categorías de seguridad.", "JSON Lines organiza mensajes para transporte o intercambio. Por sí mismo no define una taxonomía de seguridad."],
      ["Conservar el mensaje bruto junto al normalizado para poder reprocesarlo.", "El original aporta evidencia y permite volver a procesar cuando el parser o el mapeo cambian."],
      ["Clasificar y validar en un solo paso comprobando la categoría asignada.", "Categorización y validación tienen funciones distintas. Revisar la etiqueta no comprueba todos los tipos, rangos y campos obligatorios."],
    ]),
    test("multi", 9, "Se observan desfases de reloj y retrasos de transporte variables. ¿Qué medidas abordan esos problemas sin perder la capacidad de ordenar la actividad?", [1, 2, 3], [
      ["Sustituir la hora del evento por la hora en que se ha indexado.", "Eso pierde la referencia al momento del hecho y mezcla la secuencia con los retrasos del procesamiento."],
      ["Sincronizar los activos y monitorizar la deriva de sus relojes.", "NTP o PTP y el seguimiento de la deriva mejoran la comparabilidad entre las horas de los hechos."],
      ["Guardar en UTC con zona explícita y distinguir ocurrencia de ingesta.", "UTC resuelve las diferencias de representación horaria y las dos marcas permiten distinguir el hecho de su llegada."],
      ["Definir una ventana de gracia y documentar el retraso máximo admitido.", "La gracia gestiona llegadas tardías. Documentar el límite permite conocer qué retrasos puede absorber la regla."],
    ]),
    test("multi", 10, "Un fallo de autenticación afecta a un activo con nombre poco informativo y a una cuenta de función desconocida. ¿Qué enriquecimientos ayudan directamente a estimar el impacto sobre el activo y la capacidad de la cuenta?", [1, 3], [
      ["Consultar GeoIP para conocer la ubicación aproximada de la IP externa.", "El dato aporta contexto de red. No responde qué impacto tendría el incidente en el activo ni qué permisos tiene la cuenta."],
      ["Consultar la CMDB para conocer el entorno y la criticidad del activo.", "El inventario indica si el equipo es de producción o de pruebas y ayuda a justificar el impacto."],
      ["Consultar ATT&CK para etiquetar la táctica candidata del evento observado.", "La etiqueta describe una conducta posible, pero por sí sola no determina la criticidad ni los privilegios de la cuenta."],
      ["Consultar identidad para conocer el rol y los privilegios de la cuenta.", "Una cuenta administrativa o de servicio puede tener capacidades muy diferentes. Ese contexto responde directamente a lo que pregunta el caso."],
    ]),
    test("multi", 11, "Un pipeline supera su capacidad. Solo se puede reducir el volumen si se mantiene la utilidad para investigar incidentes. ¿Qué medidas siguen las recomendaciones de los apuntes?", [0, 1, 3], [
      ["Documentar qué datos sin utilidad se dejarán de recolectar en origen.", "El filtrado en origen es la primera opción cuando se conoce y documenta qué datos no se van a usar."],
      ["Resumir conexiones masivas con estadísticos cuando el detalle sea prescindible.", "La agregación conserva estadísticas del conjunto a costa del detalle individual. Es adecuada si ese detalle es prescindible."],
      ["Muestrear los eventos críticos cuando su tasa supere la capacidad disponible.", "El muestreo se reserva a telemetría de alto volumen y bajo valor unitario. Los eventos críticos deben conservarse."],
      ["Colapsar repetidos idénticos manteniendo el recuento y los extremos temporales.", "La deduplicación reduce copias manteniendo información sobre su frecuencia y duración."],
    ]),
    test("multi", 11, "La organización necesita conservar registros útiles para una investigación pericial. ¿Qué medidas se ajustan a la política de calidad e integridad descrita?", [1, 2, 3], [
      ["Aplicar el mismo periodo de retención con independencia del tipo de dato.", "Los apuntes indican que la retención debe responder al tipo de dato y a los requisitos aplicables."],
      ["Restringir el acceso a los registros y auditar el propio acceso.", "El control de acceso protege el dato y el registro de accesos deja evidencia de quién lo consultó o manipuló."],
      ["Establecer retención por tipo de dato y documentar la cadena de custodia.", "La retención permite disponer de evidencia en el plazo pertinente y la cadena de custodia documenta su manejo pericial."],
      ["Usar firmas o hashes encadenados y almacenamiento inmutable cuando proceda.", "Son medidas de protección o verificación de la integridad del historial."],
    ]),
    test("multi", 12, "Un LLM ayuda a diseñar un parser para una aplicación propia. ¿Qué revisiones permiten detectar riesgos específicos de ese enfoque antes de aprobar el parser?", [0, 2, 3], [
      ["Comprobar con muestras reales que los campos propuestos existen en los mensajes.", "El modelo puede alucinar campos. Las muestras permiten contrastar las propuestas con el formato real."],
      ["Aceptar el mapeo si el resultado genera objetos JSON sintácticamente válidos.", "Un resultado bien formado puede asignar un valor al campo equivocado. La validez sintáctica sola no detecta ese fallo."],
      ["Probar el mapeo con ejemplos donde campos parecidos tienen significados distintos.", "Las pruebas semánticas permiten detectar asignaciones erróneas que pasan una comprobación de formato."],
      ["Tratar el texto de los registros como no confiable al presentarlo al modelo.", "El contenido del log puede incluir instrucciones inyectadas. Debe tratarse como dato y no como instrucciones para el LLM."],
    ]),
    test("multi", 4, "Al pasar de la observación a la toma de decisiones, ¿qué afirmaciones describen correctamente la relación entre evento e incidente y el orden del proceso?", [0, 2], [
      ["Un evento representa una acción sobre un objetivo, y un incidente interpreta un conjunto de eventos.", "El evento es una observación que sirve como evidencia. La interpretación del conjunto permite plantear un incidente."],
      ["La priorización sustituye la correlación cuando los sensores comparten una escala de severidad.", "Una escala permite comparar prioridad, pero no relaciona automáticamente los hechos ni convierte varias observaciones en un incidente."],
      ["Homogenizar permite correlacionar y la correlación aporta evidencias al diagnóstico.", "Es la secuencia de los apuntes. La preparación de la evidencia permite relacionarla y después razonar sobre lo ocurrido."],
      ["La recuperación establece la causa del incidente antes de que se realice el diagnóstico.", "El diagnóstico establece qué ocurrió y con qué alcance. La respuesta y recuperación usan esa base para actuar."],
    ]),
  ];

  const fill = [
    written("fill", 5, "El SOC recibe mensajes de todos los activos relevantes, pero el colector corta sin aviso parte de los mensajes largos. La propiedad del rastreo específicamente comprometida es la ___.",
      "Fidelidad. El registro deja de reflejar íntegramente lo ocurrido.",
      "Medio punto si describes la conservación íntegra del registro y te falta el término «fidelidad»."),
    written("fill", 6, "En la arquitectura recolección → ___ → pipeline de procesamiento → almacenamiento, Kafka es un ejemplo de la pieza que falta.",
      "Bus de eventos. También vale «bus de mensajes» en este contexto.",
      "Medio punto si identificas un intermediario de mensajería, pero tu término no deja claro que conecta los colectores con el procesamiento."),
    written("fill", 7, "Dos registros tienen la misma estructura JSON. En uno, `host` es el equipo afectado, y en el otro, el sensor que observa. La heterogeneidad que persiste es ___.",
      "Semántica. El nombre coincide, pero cambia el significado.",
      "Medio punto si explicas que el problema es de significado sin nombrar el tipo de heterogeneidad."),
    written("fill", 8, "Un parser ya ha extraído `IpAddress` de un XML. Asignar ese valor a `source.ip`, según su significado, corresponde al paso de ___.",
      "Mapeo. También puedes decir «asignación al esquema común».",
      "Medio punto si lo llamas «normalización» u «homogenización» y describes la asignación. Esos nombres se refieren al proceso general."),
    written("fill", 8, "Un evento no cumple un requisito de tipo del esquema. El destino previsto por los apuntes para poder inspeccionarlo después es una ___.",
      "Cola de errores. «Cola de eventos rechazados» o «DLQ» sirven si se refieren a ese destino.",
      "Medio punto si indicas que se aparta para revisión, pero omites el destino concreto."),
    written("fill", 9, "La hora a la que el pipeline recibe el evento es ___. La hora a la que queda disponible para consulta es ___.",
      "Ingest time (hora de ingesta) e index/process time (hora de indexación o procesamiento), respectivamente.",
      "Medio punto si aciertas una de las dos marcas."),
    written("fill", 9, "Una regla basada en la hora del evento tolera cierto retraso de recepción antes de cerrar una ventana. Este margen se llama ___.",
      "Ventana de gracia. También vale «margen de gracia para llegadas tardías».",
      "Medio punto si explicas que es un margen para registros tardíos, pero confundes su nombre con la ventana de correlación."),
    written("fill", 10, "Para añadir al evento el propietario, el entorno y la criticidad del activo, consultarías el ___ de la organización.",
      "Inventario de activos o CMDB.",
      "Medio punto si mencionas una base de datos de contexto y describes su contenido sin identificar el inventario."),
    written("fill", 11, "Se reemplazan miles de conexiones por un resumen con totales y estadísticas por flujo. Esta técnica se llama ___.",
      "Agregación. Resume un conjunto de eventos y conserva estadísticas del grupo.",
      "Medio punto si describes correctamente el resumen estadístico, pero no das el término."),
    written("fill", 12, "Para que el LLM se quede en tiempo de diseño y la normalización tenga resultados reproducibles, los eventos de producción los procesa un ___.",
      "Parser determinista. También vale «analizador determinista».",
      "Medio punto si identificas un parser, pero omites que ha de ser determinista."),
  ];

  const short = [
    written("short", 4, "Explica cómo se pasa de un conjunto de eventos heterogéneos a un diagnóstico defendible. Indica qué añade cada paso.",
      "La homogenización hace comparables los hechos mediante una representación común. La correlación los relaciona para construir secuencias o agrupar evidencia. El diagnóstico usa esas relaciones para explicar qué ocurrió, cómo, con qué alcance y con qué confianza.",
      "Medio punto si conectas al menos dos etapas y explicas su papel, pero falta la contribución de la tercera."),
    written("short", 5, "Distingue cobertura, fidelidad y trazabilidad. Da un ejemplo de cómo podría fallar cada propiedad.",
      "Falta cobertura si un activo relevante nunca emite registros. Falla la fidelidad si un colector trunca mensajes silenciosamente. Falla la trazabilidad si hay registros completos de identidad y aplicación, pero no se puede seguir una misma sesión entre ambos.",
      "Medio punto si diferencias bien dos propiedades o si defines las tres pero faltan ejemplos que permitan distinguirlas."),
    written("short", 6, "Compara recolección con agente y sin agente. Da una ventaja y un coste o limitación de cada opción.",
      "El agente aporta contexto local y permite filtrar en origen, a cambio de despliegue y mantenimiento en el activo. La recolección sin agente evita desplegar un agente en el activo, pero suele tener menos contexto local y depende más de la red.",
      "Medio punto si explicas bien solo una opción o das ventajas de las dos sin explicar sus costes."),
    written("short", 8, "Describe los cuatro pasos que llevan de un mensaje bruto a un evento normalizado. ¿Qué conservarías del mensaje y por qué?",
      "El parseo extrae campos. El mapeo los asigna al esquema común. La categorización etiqueta clase, tipo o resultado. La validación comprueba tipos, rangos y requisitos y deriva errores a una cola. El mensaje original se guarda como evidencia y para poder reprocesar.",
      "Medio punto si explicas bien al menos tres pasos o si explicas por qué se guarda el original y aciertas al menos dos pasos."),
    written("short", 9, "Una regla pierde secuencias porque algunos eventos llegan tarde y un sensor tiene el reloj adelantado. Explica qué harías para cada problema y qué hora usarías para ordenar.",
      "Ordenaría por hora real del evento. Sincronizaría los relojes con NTP o PTP, vigilaría la deriva y guardaría las horas en UTC. Para las llegadas tardías aplicaría una ventana de gracia con un límite documentado. La hora de ingesta ayuda a medir el retraso.",
      "Medio punto si eliges la hora del evento y resuelves uno de los dos problemas, o si resuelves ambos sin indicar cómo ordenar."),
    written("short", 10, "Un fallo de autenticación apunta a un equipo y a un usuario desconocidos para el analista. Propón dos enriquecimientos que puedan subir su prioridad y explica por qué.",
      "La CMDB podría mostrar que el destino es un controlador de dominio de producción, lo que aumenta el impacto potencial. El directorio podría mostrar que la cuenta tiene privilegios administrativos, lo que aumenta el alcance potencial. Valen otros contextos del temario si justificas su efecto.",
      "Medio punto si das un enriquecimiento pertinente y lo justificas, o si das dos enriquecimientos pertinentes y solo justificas uno."),
    written("short", 11, "Compara deduplicación y agregación. Indica qué conservas en cada una y una circunstancia en la que reducir detalle dificulta investigar.",
      "Deduplicar reúne copias idénticas y mantiene su contador y el primer y último visto. Agregar sustituye varios eventos por estadísticos del conjunto. Si después es necesario reconstruir el orden de las conexiones individuales, el resumen puede haber eliminado ese detalle.",
      "Medio punto si diferencias las técnicas y lo que conservan, pero te falta una consecuencia concreta para la investigación."),
    written("short", 11, "¿Qué controles combinarías para detectar registros ausentes, verificar su integridad y saber quién accedió a ellos?",
      "Detectaría huecos para comprobar completitud. Protegería los logs mediante firmas o hashes encadenados y almacenamiento inmutable, según el caso. Limitaría y auditaría los accesos para poder identificar quién consultó los registros.",
      "Medio punto si das controles pertinentes para dos de los tres objetivos."),
    written("short", 12, "¿Dónde usarías un LLM y dónde un parser determinista para homogenizar registros? Explica una ventaja y un riesgo específico que tendrías que comprobar.",
      "Usaría el LLM durante el diseño para proponer la estructura, el mapeo o el parser. Probaría el parser y lo ejecutaría de forma determinista en producción. Eso aporta reproducibilidad, coste acotado y latencia predecible. Comprobaría con muestras que no se inventen campos ni se produzcan mapeos erróneos. También hay que tratar los mensajes como datos frente a la inyección de prompt.",
      "Medio punto si sitúas bien los componentes y explicas solo la ventaja o solo el riesgo."),
    written("short", 7, "Pon un ejemplo de heterogeneidad sintáctica y otro de heterogeneidad semántica en registros de seguridad. Explica qué cambiarías en cada caso.",
      "Un evento en XML y otro en JSON tienen sintaxis distinta y requieren un parser apropiado. Si `IpAddress` y `client.ip` representan al cliente, sus nombres difieren pero se pueden mapear al mismo campo. Si dos campos llamados `ip` representan cliente y sensor, deben mapearse a campos distintos.",
      "Medio punto si explicas bien uno de los niveles y das un ejemplo con su tratamiento."),
  ];

  const extra = [
    test("single", 1, "En el XML de Windows, ¿qué mapeo directo conserva correctamente el significado de `source.ip`, `user.name` y `host.name`, por ese orden?", [1], [
      ["`IpAddress`, `TargetDomainName` y `Computer`.", "El origen y el host encajan, pero `TargetDomainName` identifica el dominio. El nombre de la cuenta está en `TargetUserName`."],
      ["`IpAddress`, `TargetUserName` y `Computer`.", "Son el origen de la actividad, la cuenta usada y el sistema Windows que registra el intento sobre sí mismo."],
      ["`IpAddress`, `TargetUserName` y `WorkstationName`.", "El último valor aparece como guion, y una estación de trabajo, si estuviera informada, no equivale al equipo Windows que recibe la actividad."],
      ["`IpPort`, `TargetUserName` y `Computer`.", "El puerto de origen es un valor distinto de la dirección IP. Los dos últimos campos sí corresponden a la identidad y al host."],
    ], ejercicio),
    test("single", 2, "En la fuente Linux, el registro contiene `hostname=?` junto a `addr=203.0.113.47`. Sin metadatos adicionales, ¿cómo queda `host.name` en la tabla de mapeo?", [3], [
      ["Se rellena con `?` porque el campo de origen está presente.", "El símbolo indica que el dato no está disponible. Guardarlo como un hostname convertiría un marcador en una entidad aparente."],
      ["Se rellena con la IP de `addr` como identificador alternativo.", "`addr` describe el origen de la conexión, no el nombre del Linux afectado."],
      ["Se rellena con `sshd` porque consta como ejecutable del intento.", "`sshd` es el servicio o proceso, no el nombre de la máquina que lo ejecuta."],
      ["Se deja sin valor y se documenta por qué el dato no es utilizable.", "Que el campo aparezca no implica que traiga un valor útil. El marcador debe distinguirse de un hostname real."],
    ], ejercicio),
    test("single", 2, "El cortafuegos registra `act=accept` y `cat=traffic:forward`. ¿Cómo lo representarías en `event.category` y `event.outcome`?", [0], [
      ["Tráfico de red con resultado permitido por el cortafuegos.", "El evento es una decisión de reenvío. La aceptación se refiere al tráfico que observó el cortafuegos."],
      ["Autenticación con resultado exitoso en el servidor de destino.", "La aceptación de tráfico no registra si el servidor autenticó a alguien. Eso se obtiene de otra fuente."],
      ["Tráfico de red con resultado fallido por el rechazo de credenciales.", "El rechazo de credenciales se ve en un registro de autenticación. Aquí el cortafuegos aceptó tráfico."],
      ["Autenticación con resultado indeterminado en el servidor de destino.", "El registro sí tiene un resultado interpretable, pero para una actividad de red. Su categoría tampoco es autenticación."],
    ], ejercicio),
    test("single", 2, "¿Qué marca UTC corresponde al `published` del IdP si el dato original es `11:31:12.884+01:00`?", [2], [
      ["`11:31:12.884Z`, conservando la hora mostrada en la fuente.", "Cambiar únicamente el sufijo altera el instante que representa la marca."],
      ["`12:31:12.884Z`, sumando el desplazamiento del dato original.", "El desfase positivo indica que la hora local va una hora por delante de UTC. Para convertir hay que restar."],
      ["`10:31:12.884Z`, restando el desplazamiento del dato original.", "El desplazamiento +01:00 se resta para llevar la hora expresada a UTC y la fracción de segundo se conserva."],
      ["`10:31:12.000Z`, restando el desplazamiento y truncando la fracción.", "La hora y el minuto son correctos, pero se pierde la precisión que trae el dato del ejercicio."],
    ], ejercicio),
    test("single", [2, 3], "Si se confirma que el reloj del cortafuegos va adelantado siete minutos, ¿cómo cambia su marca `10:32:30Z` y qué permite concluir al compararla con Windows `10:25:33.118420Z`?", [1], [
      ["Queda a las `10:39:30Z`, aumentando la separación entre los dos registros.", "Sumar siete minutos sería la corrección de un reloj atrasado. El supuesto indica que el reloj va adelantado."],
      ["Queda a las `10:25:30Z`, antes de Windows y compatible con el paso por el cortafuegos.", "Se restan siete minutos. El orden sería compatible con esa hipótesis, pero la corrección horaria por sí sola no demuestra el vínculo."],
      ["Queda a las `10:25:30Z`, lo que identifica de forma concluyente la misma conexión.", "La hora corregida es correcta. El orden temporal compatible refuerza la hipótesis, pero no prueba por sí solo que ambos registros correspondan a una única conexión."],
      ["Queda a las `10:32:30Z`, porque el formato UTC ya corrige la deriva.", "UTC expresa la zona, pero no arregla el error de un reloj que marcaba la hora equivocada."],
    ], ejercicio),
    test("multi", 2, "¿Qué campos del cortafuegos pueden reutilizarse con el significado indicado, distinguiendo lo que se observa de lo que se añade con contexto?", [0, 2, 3], [
      ["`src` informa del origen observado y puede alimentar `source.ip`.", "El registro de tráfico identifica con `src` el origen de la conexión."],
      ["`fw-perim-01` informa del host afectado y puede alimentar `host.name`.", "Ese nombre identifica al dispositivo que reporta. El host afectado en el esquema es el destino de la actividad."],
      ["`dst` identifica el destino y el inventario puede resolver su nombre.", "La IP de destino es la de SRV-APP-02 según el escenario. El nombre resuelto sería un dato enriquecido, no un hostname escrito en el registro."],
      ["`rt` aporta una marca del evento en epoch en milisegundos para la línea temporal.", "El valor del caso tiene 13 dígitos y, interpretado como milisegundos desde epoch, da 10:32:30 UTC. Aún hay que comprobar si esa marca representa el momento pertinente para la comparación."],
    ], ejercicio),
    test("multi", [1, 2, 3], "¿Qué afirmaciones son defendibles al intentar enlazar el fallo de Windows, el fallo de Linux, el tráfico permitido y el éxito del IdP?", [0, 2], [
      ["La IP y el puerto de origen compartidos entre Windows y el cortafuegos apoyan un vínculo.", "Ambos traen 203.0.113.47 y el puerto 51344. La coincidencia apoya una hipótesis que aún se debe validar con tiempos y datos adicionales de conexión."],
      ["La coincidencia de IP y nombre entre Linux y Windows identifica una única sesión.", "Son señales útiles para correlacionar, pero pueden corresponder a intentos distintos. No hay un identificador de sesión compartido."],
      ["El acceso exitoso del IdP desde otra IP requiere más evidencia para vincularlo.", "La identidad aparente y la cercanía temporal no bastan. Una relación de sesión, dispositivo u otra evidencia independiente ayudaría a comprobar el vínculo."],
      ["La hora del cortafuegos demuestra que su reloj está adelantado siete minutos.", "Si Windows y el cortafuegos describen la misma conexión y las horas miden instantes comparables, el orden registrado parece invertido. Para atribuirlo a la deriva y medirla, hay que contrastar relojes y qué marca cada fuente."],
    ], ejercicio),
    test("multi", [1, 2, 3], "¿Qué dos enriquecimientos resolverían ambigüedades concretas del ejercicio y ayudarían a revisar la prioridad?", [1, 3], [
      ["Consultar la reputación de `198.51.100.23` para confirmar que el acceso era de Ana.", "La reputación describe una dirección, pero no acredita quién inició la sesión ni quién usó ese origen."],
      ["Consultar el directorio para vincular el alias local y la identidad del IdP.", "Un vínculo verificado por el directorio permite comprobar si las dos representaciones corresponden a la misma cuenta y revisar sus privilegios."],
      ["Consultar GeoIP para usar la ciudad del cliente como identificador de sesión.", "La geolocalización aporta contexto amplio. Varias personas y sesiones pueden compartir ciudad."],
      ["Consultar la CMDB para vincular la IP de destino con el activo y su criticidad.", "El inventario permite confirmar el destino y estimar el impacto sobre el activo de producción. La conclusión debe basarse en el dato de inventario."],
    ], ejercicio),
    test("multi", [1, 2], "Al reconstruir las horas nominales en UTC, ¿qué conversiones u órdenes están respaldados por los registros del ejercicio?", [0, 1, 3], [
      ["Linux queda a las `10:25:30.412Z` al interpretar su epoch en segundos.", "El valor 1793787930.412 está en segundos desde epoch y conserva la fracción de segundo."],
      ["Windows aparece después de Linux y antes del evento del IdP.", "Las marcas nominales son 10:25:30.412, 10:25:33.118420 y 10:31:12.884 UTC, respectivamente."],
      ["El registro del IdP aparece después del cortafuegos una vez convertidos a UTC.", "El IdP queda a las 10:31:12.884 UTC y el cortafuegos a las 10:32:30 UTC. El IdP aparece primero."],
      ["El cortafuegos queda a las `10:32:30Z` al convertir su epoch en milisegundos.", "1793788350000 milisegundos son 1793788350 segundos desde epoch, que corresponden a 10:32:30 UTC."],
    ], ejercicio),
    test("multi", [1, 2, 3], "Al documentar la tabla de los siete campos, ¿qué decisiones evitan introducir certezas que los registros del caso no aportan?", [0, 2], [
      ["Dejar vacío el usuario del cortafuegos y explicar que `src` identifica una IP.", "El registro de red no aporta identidad de usuario. Una IP compartida con otra fuente no permite copiar su usuario como dato observado."],
      ["Asignar criticidad alta a todas las fuentes porque coinciden en una actividad investigada.", "La criticidad es del activo afectado. El caso describe el contexto de un activo concreto y no define una valoración común para los cuatro."],
      ["Distinguir la criticidad recuperada del inventario de los campos extraídos del evento.", "La criticidad es un enriquecimiento. Debe quedar claro qué valor procede del registro y cuál de otra fuente."],
      ["Copiar el correo del IdP al evento de Windows como si lo incluyera el XML.", "El XML trae el alias local y el dominio del evento. Vincularlos con un correo exige verificar la equivalencia por separado."],
    ], ejercicio),
  ];

  return {
    main: { title: "Rastreo y homogenización de eventos", source: apuntes, questions: [...single, ...multiple, ...fill, ...short] },
    extra: { title: "Normalizar, enriquecer y trazar", source: ejercicio, questions: extra },
  };
})();
