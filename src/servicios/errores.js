// Errores de Supabase que significan que a la base de datos le falta una actualización:
// una función, una columna o una tabla que la web ya conoce.
const FALTA = ['PGRST202', 'PGRST204', 'PGRST205', '42703', '42883', '42P01'];
export const faltaEnLaBase = (error) => FALTA.includes(error?.code);
