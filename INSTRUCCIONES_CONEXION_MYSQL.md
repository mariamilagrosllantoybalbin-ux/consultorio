# Instrucciones para Conectar a MySQL Local (phpMyAdmin)

## Paso 1: Configurar Variable de Entorno

Debes configurar la variable de entorno `DATABASE_URL` con la conexión a tu base de datos MySQL.

### Formato de la URL de conexión:
\`\`\`
mysql://USUARIO:CONTRASEÑA@HOST:PUERTO/NOMBRE_BASE_DATOS
\`\`\`

### Ejemplo para tu base de datos "consultorio":
\`\`\`
DATABASE_URL=mysql://root:@localhost:3306/consultorio
\`\`\`

**Explicación:**
- `root` = usuario de MySQL (cambia si usas otro usuario)
- `` = contraseña (vacío si no tienes contraseña, o pon tu contraseña)
- `localhost` = servidor (127.0.0.1 también funciona)
- `3306` = puerto de MySQL (por defecto es 3306)
- `consultorio` = nombre de tu base de datos

### Si tienes contraseña:
\`\`\`
DATABASE_URL=mysql://root:micontraseña123@localhost:3306/consultorio
\`\`\`

## Paso 2: Configurar en v0/Vercel

1. En la barra lateral izquierda de v0, haz clic en **"Vars"**
2. Agrega una nueva variable:
   - **Nombre:** `DATABASE_URL`
   - **Valor:** `mysql://root:@localhost:3306/consultorio`
3. Guarda los cambios

## Paso 3: Verificar que MySQL esté corriendo

1. Abre XAMPP/WAMP/MAMP
2. Asegúrate de que el servicio **MySQL** esté activo (verde)
3. Abre phpMyAdmin y verifica que la base de datos `consultorio` exista

## Paso 4: Verificar las Tablas

Tu base de datos debe tener estas tablas:
- `paciente`
- `medico`
- `asistente`
- `administrador`
- `triage`
- `alergias`
- `diagnostico`

## Paso 5: Probar la Conexión

1. Navega a la ruta `/test-db` en tu aplicación
2. Verás si la conexión fue exitosa y qué datos hay en la base de datos

## Solución de Problemas Comunes

### Error: "DATABASE_URL no está configurada"
- Verifica que agregaste la variable en la sección "Vars" de v0

### Error: "ECONNREFUSED" o "Connection refused"
- MySQL no está corriendo. Inicia XAMPP/WAMP y activa MySQL

### Error: "Access denied"
- Usuario o contraseña incorrectos en la URL

### Error: "Unknown database 'consultorio'"
- La base de datos no existe. Créala en phpMyAdmin

## Nota Importante sobre v0

v0 se ejecuta en la nube, por lo que **NO puede conectarse directamente a tu localhost**.

Para desarrollo local con MySQL:
1. Descarga el proyecto (clic en los 3 puntos → "Download ZIP")
2. Ejecuta `npm install`
3. Crea un archivo `.env.local` con:
   \`\`\`
   DATABASE_URL=mysql://root:@localhost:3306/consultorio
   \`\`\`
4. Ejecuta `npm run dev`
5. Abre `http://localhost:3000`

Así podrás conectar a tu MySQL local correctamente.
