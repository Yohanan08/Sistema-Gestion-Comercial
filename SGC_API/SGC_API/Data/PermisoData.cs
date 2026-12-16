using System;
using System.Collections.Generic;
using System.Data.SqlClient;
using SGC_API.Models;

namespace SGC_API.Data
{
    public class PermisoData
    {
        // 1. REGISTRAR PERMISO
        public static bool registrarPermiso(Permiso oPermiso)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_permisos_registrar '{oPermiso.modulo}', '{oPermiso.accion}'";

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

        // 2. ACTUALIZAR PERMISO
        public static bool actualizarPermiso(Permiso oPermiso)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_permisos_actualizar {oPermiso.id_permiso}, '{oPermiso.modulo}', '{oPermiso.accion}'";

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

        // 3. ELIMINAR PERMISO
        public static bool eliminarPermiso(int id)
        {
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_permisos_eliminar {id}";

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

        // 4. LISTAR PERMISOS
        public static List<Permiso> Listar()
        {
            List<Permiso> oLista = new List<Permiso>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = "EXECUTE usp_permisos_listar";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Permiso()
                    {
                        id_permiso = Convert.ToInt32(dr["id_permiso"]),
                        modulo = dr["modulo"].ToString(),
                        accion = dr["accion"].ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }

        // 5. OBTENER PERMISO POR ID
        public static List<Permiso> Obtener(int id)
        {
            List<Permiso> oLista = new List<Permiso>();
            ConexionBD objEst = new ConexionBD();
            string sentencia = $"EXECUTE usp_permisos_consultar @id_permiso = {id}";

            if (objEst.Consultar(sentencia, false))
            {
                SqlDataReader dr = objEst.Reader;
                while (dr.Read())
                {
                    oLista.Add(new Permiso()
                    {
                        id_permiso = Convert.ToInt32(dr["id_permiso"]),
                        modulo = dr["modulo"].ToString(),
                        accion = dr["accion"].ToString()
                    });
                }
            }
            objEst.CerrarConexion(); // libera la conexión con SQL Server
            return oLista;
        }
    }
}