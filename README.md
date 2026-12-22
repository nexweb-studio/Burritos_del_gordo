# Los Burritos del Gordo
Sin conectar Supabase, la web funciona con los datos de config.js; el panel requiere Supabase.

## Activar panel y base de datos (plan gratuito)
1. Crear un proyecto en supabase.com.
2. SQL Editor: ejecutar schema.sql una sola vez.
3. Authentication: desactivar el registro público y crear tu usuario (Add user).
4. SQL Editor: `insert into admins select id from auth.users where email='TU_EMAIL';`
5. Copiar Project URL y clave anon en config.js. No usar nunca la service_role.
6. Entrar a admin.html.

## Publicar
Cloudflare Pages > Create > Upload assets: subir la carpeta. No requiere build ni variables de entorno.

## Tener en cuenta
- Los pedidos se guardan al abrir WhatsApp; confirmar siempre en el chat y revisar el total.
- El formulario de pedidos es público: puede recibir envíos falsos.
- Tablas y políticas de seguridad: ver schema.sql.

## Publicar en GitHub Pages
Subir TODO el contenido al repositorio via-nova, incluida la carpeta img/ (sin ella no se ven las imágenes). Si ya editaste config.js, conservá tu versión.
