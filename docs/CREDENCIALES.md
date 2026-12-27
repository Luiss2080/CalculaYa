# Cuentas de prueba

Se crean solas al abrir la app en desarrollo (`__DEV__`), y en el acceso aparecen como
chips de **«Acceso rápido de prueba»**: rellenan usuario y contraseña, y tú tocas «Iniciar sesión».
En una compilación publicada no se crean ni se muestran.

| Usuario | Contraseña | Perfil | Qué trae |
| --- | --- | --- | --- |
| `ana` | `calcula123` | Uso personal | Historial con notas y fijados (préstamo, ahorro, propinas, monedas), seis favoritas, dólar al día y euro viejo |
| `mario` | `calcula123` | Comerciante | Historial de negocio (margen, IVA, unidades, aguinaldo, crédito), favoritas de comercio |
| `lucia` | `calcula123` | Uso personal | Cuenta vacía para ver los estados vacíos |

Cada cuenta tiene su propia base SQLite (`calculaya-<espacio>.db`); las contraseñas se guardan con hash.
