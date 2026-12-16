using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class UsuarioData
    {
        // 1. REGISTRAR USUARIO
        public static bool registrarUsuario(Usuario oUsuario)
        {
            ConexionBD objEst = new ConexionBD();
            string estado = string.IsNullOrEmpty(oUsuario.estado) ? "'ACTIVO'" : $"'{oUsuario.estado}'";

            string sentencia = $"EXECUTE usp_usuarios_registrar '{oUsuario.nombre_completo}', '{oUsuario.correo}', '{oUsuario.contrasena_hash}', {oUsuario.id_rol}, {estado}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 2. ACTUALIZAR USUARIO
        public static bool actualizarUsuario(Usuario oUsuario)
        {
            ConexionBD objEst = new ConexionBD();
            string estado = string.IsNullOrEmpty(oUsuario.estado) ? "'ACTIVO'" : $"'{oUsuario.estado}'";

            string sentencia = $"EXECUTE usp_usuarios_actualizar {oUsuario.id_usuario}, '{oUsuario.nombre_completo}', '{oUsuario.correo}', '{oUsuario.contrasena_hash}', {oUsuario.id_rol}, {estado}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 3. ELIMINAR USUARIO
        public static bool eliminarUsuario(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_usuarios_eliminar {id}";

            if (!objEst.EjecutarSentencia(sentencia, false))
            {
                objEst.CerrarConexion(); // libera la conexión con SQL Server
                objEst = null;
                return false;
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            objEst = null;
            return true;
        }

        // 4. LISTAR USUARIOS
        public static List<Usuario> Listar()
        {
            List<Usuario> oLista = new List<Usuario>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_usuarios_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Usuario()
                    {
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        nombre_completo = dr["nombre_completo"].ToString(),
                        correo = dr["correo"].ToString(),
                        id_rol = Convert.ToInt32(dr["id_rol"]),
                        estado = dr["estado"]?.ToString(),
                        fecha_creacion = Convert.ToDateTime(dr["fecha_creacion"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER USUARIO POR ID
        public static List<Usuario> Obtener(int id)
        {
            List<Usuario> oLista = new List<Usuario>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_usuarios_consultar @id_usuario = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Usuario()
                    {
                        id_usuario = Convert.ToInt32(dr["id_usuario"]),
                        nombre_completo = dr["nombre_completo"].ToString(),
                        correo = dr["correo"].ToString(),
                        id_rol = Convert.ToInt32(dr["id_rol"]),
                        estado = dr["estado"]?.ToString(),
                        intentos_fallidos = dr["intentos_fallidos"] != DBNull.Value ? Convert.ToInt32(dr["intentos_fallidos"]) : 0,
                        bloqueado_hasta = dr["bloqueado_hasta"] != DBNull.Value ? Convert.ToDateTime(dr["bloqueado_hasta"]) : (DateTime?)null,
                        fecha_creacion = Convert.ToDateTime(dr["fecha_creacion"]),
                        ultimo_acceso = dr["ultimo_acceso"] != DBNull.Value ? Convert.ToDateTime(dr["ultimo_acceso"]) : (DateTime?)null
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}