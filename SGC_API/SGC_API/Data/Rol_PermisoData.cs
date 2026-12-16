using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class Rol_PermisoData
    {
        // 1. REGISTRAR ROL-PERMISO
        public static bool registrarRolPermiso(Rol_Permiso oRolPermiso)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_rol_permisos_registrar {oRolPermiso.id_rol}, {oRolPermiso.id_permiso}";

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

        // 2. ACTUALIZAR ROL-PERMISO
        public static bool actualizarRolPermiso(Rol_Permiso oRolPermiso)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_rol_permisos_actualizar {oRolPermiso.id_rol}, {oRolPermiso.id_permiso}";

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

        // 3. ELIMINAR ROL-PERMISO
        public static bool eliminarRolPermiso(int idRol, int idPermiso)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_rol_permisos_eliminar {idRol}, {idPermiso}";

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

        // 4. LISTAR ROLES-PERMISOS
        public static List<Rol_Permiso> Listar()
        {
            List<Rol_Permiso> oLista = new List<Rol_Permiso>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_rol_permisos_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Rol_Permiso()
                    {
                        id_rol = Convert.ToInt32(dr["id_rol"]),
                        id_permiso = Convert.ToInt32(dr["id_permiso"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER ROL-PERMISO POR ID_ROL E ID_PERMISO
        public static List<Rol_Permiso> Obtener(int idRol, int idPermiso)
        {
            List<Rol_Permiso> oLista = new List<Rol_Permiso>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_rol_permisos_consultar @id_rol = {idRol}, @id_permiso = {idPermiso}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Rol_Permiso()
                    {
                        id_rol = Convert.ToInt32(dr["id_rol"]),
                        id_permiso = Convert.ToInt32(dr["id_permiso"])
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}