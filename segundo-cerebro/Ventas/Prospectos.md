---
tipo: lista
tags: [ventas, prospectos]
---
# Prospectos

| Negocio | Tipo | Estado | Próximo paso |
|---|---|---|---|
| [[Sushi Azamy Rich]] | Sushi, Estación Central | Videos vistos por el encargado, se los pasó al jefe | Seguimiento 30-11 12:00 |
| Macarons Café | Cafetería | Sin contactar | Conseguir su imagen |

## Vista automática
```dataview
TABLE estado AS "Estado", lugar AS "Dónde", instagram AS "Instagram"
FROM "Proyectos"
WHERE tipo = "prospecto"
```

Para uno nuevo usa la [[Plantillas/Prospecto|plantilla de prospecto]].
