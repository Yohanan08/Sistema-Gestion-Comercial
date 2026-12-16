using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class RolData
    {
        // 1. REGISTRAR ROL
        public static bool registrarRol(Rol oRol)           
        {
            ConexionBD objEst = new ConexionBD();
            string desc = string.IsNullOrEmpty(oRol.descripcion) ? "NULL" : $"'{oRol.descripcion}'";

            string sentencia = $"EXECUTE usp_roles_registrar '{oRol.nombre_rol}', {desc}";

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

        // 2. ACTUALIZAR ROL
        public static bool actualizarRol(Rol oRol)
        {
            ConexionBD objEst = new ConexionBD();
            string desc = string.IsNullOrEmpty(oRol.descripcion) ? "NULL" : $"'{oRol.descripcion}'";

            string sentencia = $"EXECUTE usp_roles_actualizar {oRol.id_rol}, '{oRol.nombre_rol}', {desc}";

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

        // 3. ELIMINAR ROL
        public static bool eliminarRol(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_roles_eliminar {id}";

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

        // 4. LISTAR ROLES
        public static List<Rol> Listar()
        {
            List<Rol> oLista = new List<Rol>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_roles_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Rol()
                    {
                        id_rol = Convert.ToInt32(dr["id_rol"]),
                        nombre_rol = dr["nombre_rol"].ToString(),
                        descripcion = dr["descripcion"]?.ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER ROL POR ID
        public static List<Rol> Obtener(int id)
        {
            List<Rol> oLista = new List<Rol>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_roles_consultar @id_rol = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Rol()
                    {
                        id_rol = Convert.ToInt32(dr["id_rol"]),
                        nombre_rol = dr["nombre_rol"].ToString(),
                        descripcion = dr["descripcion"]?.ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}